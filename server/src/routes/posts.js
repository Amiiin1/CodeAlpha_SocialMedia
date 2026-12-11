import { Router } from 'express'
import db from '../db.js'
import { optionalAuth, requireAuth } from '../lib/auth.js'
import { clean, isHttpUrl, MAX_COMMENT_LENGTH, MAX_POST_LENGTH, handle } from '../lib/validate.js'

const router = Router()

const POST_FIELDS = `
  p.id, p.content, p.image_url, p.created_at,
  u.id AS author_id, u.username AS author_username, u.name AS author_name, u.avatar_url AS author_avatar,
  (SELECT COUNT(*) FROM likes l WHERE l.post_id = p.id) AS like_count,
  (SELECT COUNT(*) FROM comments c WHERE c.post_id = p.id) AS comment_count,
  EXISTS(SELECT 1 FROM likes l WHERE l.post_id = p.id AND l.user_id = @viewerId) AS liked_by_me
`

function serializePost(row) {
  return {
    id: row.id,
    content: row.content,
    imageUrl: row.image_url,
    createdAt: row.created_at,
    likeCount: row.like_count,
    commentCount: row.comment_count,
    likedByMe: !!row.liked_by_me,
    author: {
      id: row.author_id,
      username: row.author_username,
      name: row.author_name,
      avatarUrl: row.author_avatar,
    },
  }
}

function serializeComment(row) {
  return {
    id: row.id,
    postId: row.post_id,
    content: row.content,
    createdAt: row.created_at,
    author: {
      id: row.author_id,
      username: row.author_username,
      name: row.author_name,
      avatarUrl: row.author_avatar,
    },
  }
}

function getPostRow(id, viewerId) {
  return db.prepare(`SELECT ${POST_FIELDS} FROM posts p JOIN users u ON u.id = p.user_id WHERE p.id = @id`).get({
    id,
    viewerId,
  })
}

// Feed: ?scope=following|all, ?username=someone, paginated with ?limit & ?offset
router.get('/', optionalAuth, handle((req, res) => {
  const viewerId = req.user?.id ?? 0
  const scope = req.query.scope === 'following' ? 'following' : 'all'
  const username = clean(req.query.username, 20).toLowerCase()
  const q = clean(req.query.q, 60)
  const limit = Math.min(Math.max(Number(req.query.limit) || 10, 1), 50)
  const offset = Math.max(Number(req.query.offset) || 0, 0)

  let where = '1 = 1'
  const params = { viewerId, limit, offset }

  if (username) {
    where = 'u.username = @username'
    params.username = username
  } else if (q) {
    where = 'p.content LIKE @like'
    params.like = `%${q}%`
  } else if (scope === 'following' && viewerId) {
    where = `(p.user_id = @viewerId OR p.user_id IN (SELECT following_id FROM follows WHERE follower_id = @viewerId))`
  }

  const rows = db
    .prepare(
      `SELECT ${POST_FIELDS}
         FROM posts p JOIN users u ON u.id = p.user_id
        WHERE ${where}
        ORDER BY p.created_at DESC, p.id DESC
        LIMIT @limit OFFSET @offset`
    )
    .all(params)

  const total = db
    .prepare(`SELECT COUNT(*) AS n FROM posts p JOIN users u ON u.id = p.user_id WHERE ${where}`)
    .get(params).n

  res.json({ posts: rows.map(serializePost), total, hasMore: offset + rows.length < total })
}))

router.get('/:id', optionalAuth, handle((req, res) => {
  const viewerId = req.user?.id ?? 0
  const row = getPostRow(Number(req.params.id), viewerId)
  if (!row) return res.status(404).json({ error: 'That post does not exist.' })

  const comments = db
    .prepare(
      `SELECT c.*, u.id AS author_id, u.username AS author_username, u.name AS author_name, u.avatar_url AS author_avatar
         FROM comments c JOIN users u ON u.id = c.user_id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC`
    )
    .all(row.id)

  res.json({ post: serializePost(row), comments: comments.map(serializeComment) })
}))

router.post('/', requireAuth, handle((req, res) => {
  const content = clean(req.body.content, MAX_POST_LENGTH)
  const imageUrl = clean(req.body.imageUrl, 400)

  if (!content && !imageUrl) return res.status(400).json({ error: 'Write something first.' })
  if (content.length > MAX_POST_LENGTH) return res.status(400).json({ error: `Posts are limited to ${MAX_POST_LENGTH} characters.` })
  if (!isHttpUrl(imageUrl)) return res.status(400).json({ error: 'Image link must start with http:// or https://.' })

  const info = db
    .prepare('INSERT INTO posts (user_id, content, image_url, created_at) VALUES (?, ?, ?, ?)')
    .run(req.user.id, content, imageUrl, new Date().toISOString())

  res.status(201).json({ post: serializePost(getPostRow(info.lastInsertRowid, req.user.id)) })
}))

router.delete('/:id', requireAuth, handle((req, res) => {
  const post = db.prepare('SELECT * FROM posts WHERE id = ?').get(Number(req.params.id))
  if (!post) return res.status(404).json({ error: 'That post does not exist.' })
  if (post.user_id !== req.user.id) return res.status(403).json({ error: 'You can only delete your own posts.' })

  db.prepare('DELETE FROM posts WHERE id = ?').run(post.id)
  res.json({ deleted: true })
}))

// Toggle like
router.post('/:id/like', requireAuth, handle((req, res) => {
  const postId = Number(req.params.id)
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId)
  if (!post) return res.status(404).json({ error: 'That post does not exist.' })

  const existing = db.prepare('SELECT id FROM likes WHERE post_id = ? AND user_id = ?').get(postId, req.user.id)
  if (existing) {
    db.prepare('DELETE FROM likes WHERE id = ?').run(existing.id)
  } else {
    db.prepare('INSERT INTO likes (post_id, user_id, created_at) VALUES (?, ?, ?)').run(
      postId,
      req.user.id,
      new Date().toISOString()
    )
  }

  const likeCount = db.prepare('SELECT COUNT(*) AS n FROM likes WHERE post_id = ?').get(postId).n
  res.json({ liked: !existing, likeCount })
}))

router.get('/:id/comments', optionalAuth, handle((req, res) => {
  const rows = db
    .prepare(
      `SELECT c.*, u.id AS author_id, u.username AS author_username, u.name AS author_name, u.avatar_url AS author_avatar
         FROM comments c JOIN users u ON u.id = c.user_id
        WHERE c.post_id = ?
        ORDER BY c.created_at ASC`
    )
    .all(Number(req.params.id))
  res.json({ comments: rows.map(serializeComment) })
}))

router.post('/:id/comments', requireAuth, handle((req, res) => {
  const postId = Number(req.params.id)
  const post = db.prepare('SELECT id FROM posts WHERE id = ?').get(postId)
  if (!post) return res.status(404).json({ error: 'That post does not exist.' })

  const content = clean(req.body.content, MAX_COMMENT_LENGTH)
  if (!content) return res.status(400).json({ error: 'Write a comment first.' })
  if (content.length > MAX_COMMENT_LENGTH) {
    return res.status(400).json({ error: `Comments are limited to ${MAX_COMMENT_LENGTH} characters.` })
  }

  const info = db
    .prepare('INSERT INTO comments (post_id, user_id, content, created_at) VALUES (?, ?, ?, ?)')
    .run(postId, req.user.id, content, new Date().toISOString())

  const row = db
    .prepare(
      `SELECT c.*, u.id AS author_id, u.username AS author_username, u.name AS author_name, u.avatar_url AS author_avatar
         FROM comments c JOIN users u ON u.id = c.user_id WHERE c.id = ?`
    )
    .get(info.lastInsertRowid)

  res.status(201).json({ comment: serializeComment(row) })
}))

export default router
