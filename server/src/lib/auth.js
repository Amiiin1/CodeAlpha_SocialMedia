import jwt from 'jsonwebtoken'
import db from '../db.js'

const SECRET = process.env.JWT_SECRET || 'dev-only-secret-change-me'
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d'

export function signToken(user) {
  return jwt.sign({ sub: user.id, username: user.username }, SECRET, { expiresIn: EXPIRES_IN })
}

export function publicUser(row) {
  if (!row) return null
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    name: row.name,
    bio: row.bio,
    location: row.location,
    website: row.website,
    avatarUrl: row.avatar_url,
    createdAt: row.created_at,
  }
}

function readToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  return null
}

/** Attaches req.user when a valid token is present, otherwise leaves it null. */
export function optionalAuth(req, _res, next) {
  const token = readToken(req)
  req.user = null
  if (!token) return next()
  try {
    const payload = jwt.verify(token, SECRET)
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(payload.sub)
    if (user) req.user = publicUser(user)
  } catch {
    req.user = null
  }
  next()
}

/** Rejects the request when there is no valid token. */
export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'You need to sign in to do that.' })
  next()
}
