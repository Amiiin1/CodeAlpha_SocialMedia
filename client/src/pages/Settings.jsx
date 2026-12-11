import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'

const BIO_LIMIT = 200

export default function Settings() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({
    name: user.name || '',
    bio: user.bio || '',
    location: user.location || '',
    website: user.website || '',
    avatarUrl: user.avatarUrl || '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  function update(field) {
    return (event) => {
      setSaved(false)
      setForm((current) => ({ ...current, [field]: event.target.value }))
    }
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const data = await api.patch('/users/me', form)
      setUser(data.user)
      setSaved(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Edit profile</h1>
          <p className="muted">This is what people see on your profile.</p>
        </div>
      </header>

      <form className="card settings-card" onSubmit={submit}>
        <div className="settings-identity">
          <Avatar user={{ ...user, avatarUrl: form.avatarUrl, name: form.name }} size={72} ring />
          <div>
            <strong>{form.name || 'Your name'}</strong>
            <p className="muted small">@{user.username}</p>
          </div>
        </div>

        <label className="field">
          <span>Name</span>
          <input className="input" value={form.name} onChange={update('name')} maxLength={60} required />
        </label>

        <label className="field">
          <span>
            Bio <span className="muted small">({form.bio.length}/{BIO_LIMIT})</span>
          </span>
          <textarea
            className="input textarea"
            value={form.bio}
            onChange={update('bio')}
            maxLength={BIO_LIMIT}
            rows={3}
            placeholder="A line or two about you"
          />
        </label>

        <label className="field">
          <span>Location</span>
          <input className="input" value={form.location} onChange={update('location')} maxLength={60} placeholder="City, Country" />
        </label>

        <label className="field">
          <span>Website</span>
          <input className="input" value={form.website} onChange={update('website')} maxLength={120} placeholder="https://your-site.com" />
        </label>

        <label className="field">
          <span>Avatar image URL</span>
          <input className="input" value={form.avatarUrl} onChange={update('avatarUrl')} maxLength={400} placeholder="Leave empty to use your initials" />
        </label>

        {error ? <p className="form-error">{error}</p> : null}

        <div className="settings-actions">
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? 'Saving…' : 'Save changes'}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => navigate(`/u/${user.username}`)}>
            View profile
          </button>
          {saved ? <span className="saved-pill">Saved</span> : null}
        </div>
      </form>
    </div>
  )
}
