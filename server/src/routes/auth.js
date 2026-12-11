import { Router } from 'express'
import bcrypt from 'bcryptjs'
import db from '../db.js'
import { signToken, publicUser, requireAuth } from '../lib/auth.js'
import { clean, EMAIL_RE, USERNAME_RE, handle } from '../lib/validate.js'

const router = Router()

router.post('/register', handle((req, res) => {
  const name = clean(req.body.name, 60)
  const username = clean(req.body.username, 20).toLowerCase()
  const email = clean(req.body.email, 120).toLowerCase()
  const password = String(req.body.password ?? '')

  if (name.length < 2) return res.status(400).json({ error: 'Please add your name (at least 2 characters).' })
  if (!USERNAME_RE.test(username)) {
    return res.status(400).json({ error: 'Usernames are 3-20 characters: lowercase letters, numbers and underscores.' })
  }
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'That email address does not look right.' })
  if (password.length < 6) return res.status(400).json({ error: 'Passwords need at least 6 characters.' })

  const takenName = db.prepare('SELECT id FROM users WHERE username = ?').get(username)
  if (takenName) return res.status(409).json({ error: 'That username is already taken.' })
  const takenEmail = db.prepare('SELECT id FROM users WHERE email = ?').get(email)
  if (takenEmail) return res.status(409).json({ error: 'An account with that email already exists.' })

  const hash = bcrypt.hashSync(password, 10)
  const info = db
    .prepare('INSERT INTO users (username, email, password_hash, name, created_at) VALUES (?, ?, ?, ?, ?)')
    .run(username, email, hash, name, new Date().toISOString())

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(info.lastInsertRowid)
  res.status(201).json({ token: signToken(user), user: publicUser(user) })
}))

router.post('/login', handle((req, res) => {
  const identifier = clean(req.body.email, 120).toLowerCase()
  const password = String(req.body.password ?? '')
  if (!identifier || !password) return res.status(400).json({ error: 'Email and password are both required.' })

  const user = db
    .prepare('SELECT * FROM users WHERE lower(email) = ? OR lower(username) = ?')
    .get(identifier, identifier)

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res.status(401).json({ error: 'Wrong email or password.' })
  }
  res.json({ token: signToken(user), user: publicUser(user) })
}))

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: req.user })
})

export default router
