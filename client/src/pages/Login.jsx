import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

const DEMO = { email: 'ahmed@example.com', password: 'password123' }

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const redirectTo = location.state?.from || '/'

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await login(email.trim(), password)
      navigate(redirectTo, { replace: true })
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
          A small social network,
          <br /> built end to end.
        </h1>
        <p className="auth-hero-copy">
          Profiles, posts, comments, likes and follows. React on the front, Express and SQLite on the back.
        </p>
        <ul className="auth-points">
          <li>Create a profile and post up to 280 characters</li>
          <li>Comment, like and follow the people you care about</li>
          <li>Every post, like and follow is stored in a real database</li>
        </ul>
        <div className="auth-hero-card">
          <div className="mini-post">
            <span className="mini-avatar" />
            <div>
              <strong>Layla Hassan</strong>
              <span className="muted small">@layla · 12m</span>
              <p>Dark mode is not a colour swap. You are designing a second interface.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="auth-panel">
        <form className="auth-card" onSubmit={submit}>
          <h2>Welcome back</h2>
          <p className="muted">Sign in to see what your people are posting.</p>

          <label className="field">
            <span>Email or username</span>
            <input
              className="input"
              type="text"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="username"
              required
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Your password"
              autoComplete="current-password"
              required
            />
          </label>

          {error ? <p className="form-error">{error}</p> : null}

          <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-block"
            onClick={() => {
              setEmail(DEMO.email)
              setPassword(DEMO.password)
              setError('')
            }}
          >
            Use the demo account
          </button>

          <p className="auth-switch">
            New here? <Link to="/register">Create an account</Link>
          </p>
        </form>

        <p className="auth-demo-note">
          Demo login: <code>ahmed@example.com</code> / <code>password123</code>
        </p>
      </section>
    </div>
  )
}
