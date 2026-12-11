import 'dotenv/config'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import express from 'express'
import cors from 'cors'

import db, { userCount } from './db.js'
import { optionalAuth } from './lib/auth.js'
import authRoutes from './routes/auth.js'
import userRoutes from './routes/users.js'
import postRoutes from './routes/posts.js'
import commentRoutes from './routes/comments.js'
import { seed } from './seed.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const app = express()
const PORT = Number(process.env.PORT) || 4000

app.use(cors())
app.use(express.json({ limit: '200kb' }))
app.use(optionalAuth)

app.get('/api/health', (_req, res) => res.json({ ok: true, users: userCount() }))

app.get('/api/stats', (_req, res) => {
  const stats = db
    .prepare(
      `SELECT (SELECT COUNT(*) FROM users)    AS users,
              (SELECT COUNT(*) FROM posts)    AS posts,
              (SELECT COUNT(*) FROM comments) AS comments,
              (SELECT COUNT(*) FROM likes)    AS likes`
    )
    .get()
  res.json({ stats })
})

app.use('/api/auth', authRoutes)
app.use('/api/users', userRoutes)
app.use('/api/posts', postRoutes)
app.use('/api/comments', commentRoutes)

app.use('/api', (_req, res) => res.status(404).json({ error: 'Unknown API route.' }))

// Serve the built React app when it exists, so `npm run build` + `npm start` gives one URL.
const clientDist = path.join(here, '..', '..', 'client', 'dist')
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  app.use(express.static(clientDist))
  app.get('*', (_req, res) => res.sendFile(path.join(clientDist, 'index.html')))
}

app.use((err, _req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Something went wrong on the server.' })
})

// First run convenience: fill the database with demo content so the app looks alive.
if (userCount() === 0 && process.env.SEED_ON_START !== 'false') {
  seed()
}

app.listen(PORT, () => {
  console.log(`API ready on http://localhost:${PORT}`)
})
