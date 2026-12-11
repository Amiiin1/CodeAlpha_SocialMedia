import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import PostCard from '../components/PostCard.jsx'
import RichText from '../components/RichText.jsx'
import Spinner from '../components/Spinner.jsx'
import { TrashIcon } from '../components/Icons.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { timeAgo } from '../lib/format.js'

export default function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [draft, setDraft] = useState('')
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api
      .get(`/posts/${id}`)
      .then((data) => {
        if (cancelled) return
        setPost(data.post)
        setComments(data.comments)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [id])

  async function addComment(event) {
    event.preventDefault()
    if (!draft.trim() || busy) return
    setBusy(true)
    setError('')
    try {
      const data = await api.post(`/posts/${id}/comments`, { content: draft.trim() })
      setComments((current) => [...current, data.comment])
      setPost((current) => (current ? { ...current, commentCount: current.commentCount + 1 } : current))
      setDraft('')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function removeComment(commentId) {
    try {
      await api.del(`/comments/${commentId}`)
      setComments((current) => current.filter((item) => item.id !== commentId))
      setPost((current) => (current ? { ...current, commentCount: Math.max(0, current.commentCount - 1) } : current))
    } catch (err) {
      window.alert(err.message)
    }
  }

  if (loading) return <Spinner />
  if (error && !post) return <p className="form-error">{error}</p>
  if (!post) return null

  return (
    <div className="page">
      <button type="button" className="back-link" onClick={() => navigate(-1)}>
        ← Back
      </button>

      <PostCard
        post={post}
        linkToDetail={false}
        onChange={setPost}
        onDeleted={() => navigate('/', { replace: true })}
      />

      <section className="card comments-card">
        <h2 className="section-title">
          Comments <span className="count-pill">{comments.length}</span>
        </h2>

        <form className="comment-form" onSubmit={addComment}>
          <Avatar user={user} size={36} />
          <input
            className="input"
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Write a comment…"
            maxLength={280}
            aria-label="Write a comment"
          />
          <button type="submit" className="btn btn-primary btn-sm" disabled={!draft.trim() || busy}>
            {busy ? 'Sending…' : 'Reply'}
          </button>
        </form>

        {error ? <p className="form-error">{error}</p> : null}

        {comments.length === 0 ? (
          <p className="muted small">No comments yet. Start the conversation.</p>
        ) : (
          <ul className="comment-list">
            {comments.map((comment) => (
              <li key={comment.id} className="comment">
                <Link to={`/u/${comment.author.username}`}>
                  <Avatar user={comment.author} size={36} />
                </Link>
                <div className="comment-body">
                  <div className="comment-head">
                    <Link to={`/u/${comment.author.username}`} className="comment-name">
                      {comment.author.name}
                    </Link>
                    <span className="muted small">
                      @{comment.author.username} · {timeAgo(comment.createdAt)}
                    </span>
                    {user?.id === comment.author.id || user?.id === post.author.id ? (
                      <button
                        type="button"
                        className="icon-btn small"
                        onClick={() => removeComment(comment.id)}
                        aria-label="Delete comment"
                        title="Delete comment"
                      >
                        <TrashIcon width={15} height={15} />
                      </button>
                    ) : null}
                  </div>
                  <p className="comment-text">
                    <RichText text={comment.content} />
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
