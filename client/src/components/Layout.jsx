import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import { HomeIcon, CompassIcon, UserIcon, SettingsIcon, LogoutIcon, SparkIcon } from './Icons.jsx'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

function Sidebar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="sidebar">
      <Link to="/" className="brand">
        <span className="brand-mark">P</span>
        <span className="brand-name">Pulse</span>
      </Link>

      <nav className="nav">
        <NavLink to="/" end className="nav-link">
          <HomeIcon /> Home
        </NavLink>
        <NavLink to="/explore" className="nav-link">
          <CompassIcon /> Explore
        </NavLink>
        <NavLink to={`/u/${user.username}`} className="nav-link">
          <UserIcon /> Profile
        </NavLink>
        <NavLink to="/settings" className="nav-link">
          <SettingsIcon /> Settings
        </NavLink>
      </nav>

      <div className="me-card">
        <Link to={`/u/${user.username}`} className="me-card-link">
          <Avatar user={user} size={38} />
          <span className="me-card-text">
            <strong>{user.name}</strong>
            <span className="muted small">@{user.username}</span>
          </span>
        </Link>
        <button
          type="button"
          className="icon-btn"
          title="Log out"
          aria-label="Log out"
          onClick={() => {
            logout()
            navigate('/login')
          }}
        >
          <LogoutIcon width={18} height={18} />
        </button>
      </div>
    </aside>
  )
}

function RightRail() {
  const [suggestions, setSuggestions] = useState([])
  const [stats, setStats] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .get('/users/suggestions?limit=3')
      .then((data) => {
        if (!cancelled) setSuggestions(data.users)
      })
      .catch(() => {})
    api
      .get('/stats')
      .then((data) => {
        if (!cancelled) setStats(data.stats)
      })
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <aside className="rail">
      <section className="card rail-card">
        <h2 className="rail-title">
          <SparkIcon width={17} height={17} /> Who to follow
        </h2>
        {suggestions.length === 0 ? (
          <p className="muted small">You already follow everyone here.</p>
        ) : (
          <ul className="rail-list">
            {suggestions.map((person) => (
              <li key={person.id}>
                <Link to={`/u/${person.username}`} className="rail-person">
                  <Avatar user={person} size={36} />
                  <span className="rail-person-text">
                    <strong>{person.name}</strong>
                    <span className="muted small">@{person.username}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Link to="/explore" className="rail-more">
          See everyone
        </Link>
      </section>

      {stats ? (
        <section className="card rail-card">
          <h2 className="rail-title">Pulse in numbers</h2>
          <div className="stat-grid">
            <div>
              <strong>{stats.users}</strong>
              <span>people</span>
            </div>
            <div>
              <strong>{stats.posts}</strong>
              <span>posts</span>
            </div>
            <div>
              <strong>{stats.comments}</strong>
              <span>comments</span>
            </div>
            <div>
              <strong>{stats.likes}</strong>
              <span>likes</span>
            </div>
          </div>
        </section>
      ) : null}

      <p className="rail-footer">
        Pulse is a demo social network built for CodeAlpha Task 2 with React, Express and SQLite.
      </p>
    </aside>
  )
}

export default function Layout({ children }) {
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-col">{children}</main>
      <RightRail />
    </div>
  )
}
