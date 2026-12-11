import { useState } from 'react'
import Avatar from './Avatar.jsx'
import { ImageIcon } from './Icons.jsx'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

const LIMIT = 280

export default function Composer({ onPosted, placeholder = 'What is on your mind?' }) {
  const { user } = useAuth()
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [showImageField, setShowImageField] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const remaining = LIMIT - content.length
  const canPost = (content.trim().length > 0 || imageUrl.trim().length > 0) && remaining >= 0 && !busy

  async function submit(event) {
    event.preventDefault()
    if (!canPost) return
    setBusy(true)
    setError('')
    try {
      const data = await api.post('/posts', { content: content.trim(), imageUrl: imageUrl.trim() })
      setContent('')
      setImageUrl('')
      setShowImageField(false)
      onPosted?.(data.post)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="composer card" onSubmit={submit}>
      <div className="composer-body">
        <Avatar user={user} size={44} />
        <div className="composer-fields">
          <textarea
            value={content}
            onChange={(event) => setContent(event.target.value)}
            placeholder={placeholder}
            rows={content.length > 90 ? 4 : 2}
            maxLength={LIMIT + 40}
            aria-label="Write a post"
          />
          {showImageField ? (
            <input
              className="input composer-image-input"
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              placeholder="https://example.com/photo.jpg"
              aria-label="Image link"
            />
          ) : null}
          {imageUrl ? (
            <div className="composer-preview">
              <img src={imageUrl} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />
            </div>
          ) : null}
        </div>
      </div>

      {error ? <p className="form-error">{error}</p> : null}

      <div className="composer-footer">
        <button
          type="button"
          className={`icon-btn ${showImageField ? 'active' : ''}`}
          onClick={() => setShowImageField((open) => !open)}
          title="Add an image link"
          aria-label="Add an image link"
        >
          <ImageIcon width={19} height={19} />
        </button>
        <span className={`char-count ${remaining < 20 ? 'is-low' : ''}`}>{remaining}</span>
        <button type="submit" className="btn btn-primary btn-sm" disabled={!canPost}>
          {busy ? 'Posting…' : 'Post'}
        </button>
      </div>
    </form>
  )
}
