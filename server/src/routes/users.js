import { Router } from 'express'
import db from '../db.js'
import { optionalAuth, requireAuth, publicUser } from '../lib/auth.js'
import { clean, isHttpUrl, MAX_BIO_LENGTH, handle } from '../lib/validate.js'

const router = Router()

function profileFor(username, viewerId) {
  const row = db.prepare('SELECT * FROM users WHERE username = ?').get(username)
  if (!row) return null
  const counts = db
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM posts   WHERE user_id = @id) AS posts,
         (SELECT COUNT(*) FROM follows WHERE following_id = @id) AS followers,
         (SELECT COUNT(*) FROM follows WHERE follower_id = @id) AS following`
    )
    .get({ id: row.id })

  const isFollowing = viewerId
    ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(viewerId, row.id)
    : false

  return {
    ...publicUser(row),
    counts,
    isFollowing,
    isMe: viewerId === row.id,
  }
}

function cardList(rows, viewerId) {
  return rows.map((row) => ({
    ...publicUser(row),
    isFollowing: viewerId
      ? !!db.prepare('SELECT 1 FROM follows WHERE follower_id = ? AND following_id = ?').get(viewerId, row.id)
      : false,
  }))
}

// People search + suggestions
router.get('/suggestions', optionalAuth, handle((req, res) => {
  const limit = Math.min(Number(req.query.limit) || 3, 10)
  const viewerId = req.user?.id ?? 0
  const rows = db
    .prepare(
      `SELECT u.*,
              (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) AS follower_count
         FROM users u
        WHERE u.id <> @viewerId
          AND u.id NOT IN (SELECT following_id FROM follows WHERE follower_id = @viewerId)
        ORDER BY follower_count DESC, u.created_at ASC
        LIMIT @limit`
    )
    .all({ viewerId, limit })
  res.json({ users: cardList(rows, viewerId) })
}))

router.get('/', optionalAuth, handle((req, res) => {
  const q = clean(req.query.q, 60).toLowerCase()
  const viewerId = req.user?.id ?? 0
  const rows = q
    ? db
        .prepare(
          `SELECT u.*,
                  (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) AS follower_count
             FROM users u
            WHERE lower(u.username) LIKE @like OR lower(u.name) LIKE @like OR lower(u.bio) LIKE @like
            ORDER BY follower_count DESC, u.name ASC
            LIMIT 30`
        )
        .all({ like: `%${q}%` })
    : db
        .prepare(
          `SELECT u.*,
                  (SELECT COUNT(*) FROM follows f WHERE f.following_id = u.id) AS follower_count
             FROM users u
            ORDER BY follower_count DESC, u.name ASC
            LIMIT 30`
        )
        .all()
  res.json({ users: cardList(rows, viewerId) })
}))

router.patch('/me', requireAuth, handle((req, res) => {
  const name = clean(req.body.name ?? req.user.name, 60)
  const bio = clean(req.body.bio, MAX_BIO_LENGTH)
  const location = clean(req.body.location, 60)
  const website = clean(req.body.website, 120)
  const avatarUrl = clean(req.body.avatarUrl, 400)

  if (name.length < 2) return res.status(400).json({ error: 'Your name needs at least 2 characters.' })
  if (!isHttpUrl(avatarUrl)) return res.status(400).json({ error: 'Avatar link must start with http:// or https://.' })
  if (!isHttpUrl(website)) return res.status(400).json({ error: 'Website link must start with http:// or https://.' })

  db.prepare(
    'UPDATE users SET name = ?, bio = ?, location = ?, website = ?, avatar_url = ? WHERE id = ?'
  ).run(name, bio, location, website, avatarUrl, req.user.id)

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(req.user.id)
  res.json({ user: publicUser(updated) })
}))

router.get('/:username', optionalAuth, handle((req, res) => {
  const profile = profileFor(req.params.username, req.user?.id ?? 0)
  if (!profile) return res.status(404).json({ error: 'No such user.' })
  res.json({ user: profile })
}))

router.get('/:username/followers', optionalAuth, handle((req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username)
  if (!target) return res.status(404).json({ error: 'No such user.' })
  const rows = db
    .prepare(
      `SELECT u.* FROM follows f JOIN users u ON u.id = f.follower_id
        WHERE f.following_id = ? ORDER BY f.created_at DESC`
    )
    .all(target.id)
  res.json({ users: cardList(rows, req.user?.id ?? 0) })
}))

router.get('/:username/following', optionalAuth, handle((req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username)
  if (!target) return res.status(404).json({ error: 'No such user.' })
  const rows = db
    .prepare(
      `SELECT u.* FROM follows f JOIN users u ON u.id = f.following_id
        WHERE f.follower_id = ? ORDER BY f.created_at DESC`
    )
    .all(target.id)
  res.json({ users: cardList(rows, req.user?.id ?? 0) })
}))

router.post('/:username/follow', requireAuth, handle((req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username)
  if (!target) return res.status(404).json({ error: 'No such user.' })
  if (target.id === req.user.id) return res.status(400).json({ error: 'You cannot follow yourself.' })

  db.prepare('INSERT OR IGNORE INTO follows (follower_id, following_id, created_at) VALUES (?, ?, ?)').run(
    req.user.id,
    target.id,
    new Date().toISOString()
  )
  res.json({ isFollowing: true, followers: db.prepare('SELECT COUNT(*) AS n FROM follows WHERE following_id = ?').get(target.id).n })
}))

router.delete('/:username/follow', requireAuth, handle((req, res) => {
  const target = db.prepare('SELECT id FROM users WHERE username = ?').get(req.params.username)
  if (!target) return res.status(404).json({ error: 'No such user.' })

  db.prepare('DELETE FROM follows WHERE follower_id = ? AND following_id = ?').run(req.user.id, target.id)
  res.json({ isFollowing: false, followers: db.prepare('SELECT COUNT(*) AS n FROM follows WHERE following_id = ?').get(target.id).n })
}))

export default router
