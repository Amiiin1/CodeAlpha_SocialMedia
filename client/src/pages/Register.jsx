import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(field) {
    return (event) => setForm((current) => ({ ...current, [field]: event.target.value }))
  }

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await register({
        name: form.name.trim(),
        username: form.username.trim().toLowerCase(),
        email: form.email.trim().toLowerCase(),
        password: form.password,
      })
      navigate('/', { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <section className="auth-hero">
        <Link to="/" className="brand brand-light">
          <span className="brand-mark">P</span>
          <span className="brand-name">Pulse</span>
        </Link>
        <h1>
          Join a network
          <br /> you can read the code of.
        </h1>
        <p className="auth-hero-copy">
          Pick a username, write a short bio, and your feed starts filling up. No email confirmation, no waiting.
        </p>
        <ul className="auth-points">
          <li>Your profile lives at /u/yourname</li>
          <li>Follow people to shape your home feed</li>
          <li>Everything runs locally: no external services</li>
        </ul>
      </section>

      <section className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          <h2>Create your account</h2>
          <p className="muted">It takes about fifteen seconds.</p>

          <label className="field">
            <span>Name</span>
            <input className="input" value={form.name} onChange={update('name')} placeholder="Ahmed Amin" required />
          </label>

          <label className="field">
            <span>Username</span>
            <input
              className="input"
              value={form.username}
              onChange={update('username')}
              placeholder="ahmed"
              pattern="[A-Za-z0-9_]{3,20}"
              title="3-20 characters: letters, numbers and underscores"
              required
            />
          </label>

          <label className="field">
            <span>Email</span>
            <input
              className="input"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              className="input"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="At least 6 characters"
              minLength={6}
              required
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </section>
    </div>
  )
}
