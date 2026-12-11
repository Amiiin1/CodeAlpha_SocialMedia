import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import RichText from './RichText.jsx'
import { HeartIcon, CommentIcon, TrashIcon } from './Icons.jsx'
import { timeAgo } from '../lib/format.js'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function PostCard({ post, onChange, onDeleted, linkToDetail = true }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [liked, setLiked] = useState(post.likedByMe)
  const [likeCount, setLikeCount] = useState(post.likeCount)
  const [confirming, setConfirming] = useState(false)
  const [busy, setBusy] = useState(false)

  const isMine = user?.id === post.author.id

  async function toggleLike(event) {
    event.preventDefault()
    event.stopPropagation()
    if (!user) {
      navigate('/login')
      return
    }
    if (busy) return
    setBusy(true)
    const nextLiked = !liked
    setLiked(nextLiked)
    setLikeCount((count) => count + (nextLiked ? 1 : -1))
    try {
      const data = await api.post(`/posts/${post.id}/like`)
      setLiked(data.liked)
      setLikeCount(data.likeCount)
      onChange?.({ ...post, likedByMe: data.liked, likeCount: data.likeCount })
    } catch (error) {
      setLiked(!nextLiked)
      setLikeCount((count) => count + (nextLiked ? -1 : 1))
      window.alert(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function removePost(event) {
    event.preventDefault()
    event.stopPropagation()
    if (!confirming) {
      setConfirming(true)
      return
    }
    try {
      await api.del(`/posts/${post.id}`)
      onDeleted?.(post.id)
    } catch (error) {
      window.alert(error.message)
    }
  }

  function openDetail(event) {
    if (!linkToDetail) return
    if (event.target.closest('a, button')) return
    navigate(`/post/${post.id}`)
  }

  return (
    <article className={`post-card ${linkToDetail ? 'is-clickable' : ''}`} onClick={openDetail}>
      <header className="post-head">
        <Link to={`/u/${post.author.username}`} className="post-author">
          <Avatar user={post.author} size={44} />
          <span className="post-author-text">
            <span className="post-author-name">{post.author.name}</span>
            <span className="muted small">@{post.author.username} · {timeAgo(post.createdAt)}</span>
          </span>
        </Link>
        {isMine ? (
          <button
            type="button"
            className={`icon-btn ${confirming ? 'danger' : ''}`}
            onClick={removePost}
            onBlur={() => setConfirming(false)}
            title={confirming ? 'Click again to delete' : 'Delete post'}
            aria-label={confirming ? 'Confirm delete post' : 'Delete post'}
          >
            {confirming ? <span className="confirm-text">Delete?</span> : <TrashIcon width={17} height={17} />}
          </button>
        ) : null}
      </header>

      {post.content ? (
        <p className="post-content">
          <RichText text={post.content} />
        </p>
      ) : null}

      {post.imageUrl ? (
        <div className="post-image">
          <img src={post.imageUrl} alt="" loading="lazy" />
        </div>
      ) : null}

      <footer className="post-actions">
        <button
          type="button"
          className={`action ${liked ? 'is-liked' : ''}`}
          onClick={toggleLike}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike' : 'Like'}
        >
          <HeartIcon filled={liked} width={19} height={19} />
          <span>{likeCount}</span>
        </button>
        <Link
          to={`/post/${post.id}`}
          className="action"
          onClick={(event) => event.stopPropagation()}
          aria-label="Comments"
        >
          <CommentIcon width={19} height={19} />
          <span>{post.commentCount}</span>
        </Link>
      </footer>
    </article>
  )
}
