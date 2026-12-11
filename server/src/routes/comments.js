import { Router } from 'express'
import db from '../db.js'
import { requireAuth } from '../lib/auth.js'
import { handle } from '../lib/validate.js'

const router = Router()

router.delete('/:id', requireAuth, handle((req, res) => {
  const comment = db
    .prepare(
      `SELECT c.id, c.user_id, p.user_id AS post_owner
         FROM comments c JOIN posts p ON p.id = c.post_id
        WHERE c.id = ?`
    )
    .get(Number(req.params.id))

  if (!comment) return res.status(404).json({ error: 'That comment does not exist.' })
  if (comment.user_id !== req.user.id && comment.post_owner !== req.user.id) {
    return res.status(403).json({ error: 'You can only delete your own comments.' })
  }

  db.prepare('DELETE FROM comments WHERE id = ?').run(comment.id)
  res.json({ deleted: true })
}))

export default router
