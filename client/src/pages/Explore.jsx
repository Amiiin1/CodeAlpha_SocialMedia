import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import PostCard from '../components/PostCard.jsx'
import UserCard from '../components/UserCard.jsx'
import Spinner, { EmptyState } from '../components/Spinner.jsx'
import { SearchIcon } from '../components/Icons.jsx'
import { api } from '../lib/api.js'

export default function Explore() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const [term, setTerm] = useState(query)
  const [users, setUsers] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setTerm(query)
  }, [query])

  // Debounce typing into the search box.
  useEffect(() => {
    const handle = setTimeout(() => {
      if (term.trim() !== query) {
        setParams(term.trim() ? { q: term.trim() } : {}, { replace: true })
      }
    }, 300)
    return () => clearTimeout(handle)
  }, [term, query, setParams])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    const search = query.trim()
    Promise.all([
      api.get(`/users${search ? `?q=${encodeURIComponent(search)}` : ''}`),
      api.get(`/posts?limit=12${search ? `&q=${encodeURIComponent(search)}` : '&scope=all'}`),
    ])
      .then(([people, feed]) => {
        if (cancelled) return
        setUsers(people.users)
        setPosts(feed.posts)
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
  }, [query])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Explore</h1>
          <p className="muted">Find people, and read what the whole network is saying.</p>
        </div>
      </header>

      <div className="search-box">
        <SearchIcon width={18} height={18} />
        <input
          className="search-input"
          value={term}
          onChange={(event) => setTerm(event.target.value)}
          placeholder="Search people, bios or posts"
          aria-label="Search"
        />
        {term ? (
          <button type="button" className="clear-btn" onClick={() => setTerm('')} aria-label="Clear search">
            ×
          </button>
        ) : null}
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {loading ? <Spinner /> : null}

      {!loading ? (
        <>
          <section className="section">
            <h2 className="section-title">
              {query ? `People matching “${query}”` : 'People on Pulse'} <span className="count-pill">{users.length}</span>
            </h2>
            {users.length === 0 ? (
              <EmptyState title="No people found">Try a different name or username.</EmptyState>
            ) : (
              <div className="user-grid">
                {users.map((person) => (
                  <UserCard
                    key={person.id}
                    user={person}
                    onFollowChange={(data) =>
                      setUsers((current) =>
                        current.map((item) =>
                          item.id === person.id ? { ...item, isFollowing: data.isFollowing } : item
                        )
                      )
                    }
                  />
                ))}
              </div>
            )}
          </section>

          <section className="section">
            <h2 className="section-title">
              {query ? 'Posts' : 'Recent posts'} <span className="count-pill">{posts.length}</span>
            </h2>
            {posts.length === 0 ? (
              <EmptyState title="No posts found">Nothing matches that search yet.</EmptyState>
            ) : (
              <div className="post-list">
                {posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    onChange={(next) =>
                      setPosts((current) => current.map((item) => (item.id === next.id ? next : item)))
                    }
                    onDeleted={(id) => setPosts((current) => current.filter((item) => item.id !== id))}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      ) : null}
    </div>
  )
}
