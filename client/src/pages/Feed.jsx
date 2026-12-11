import { useEffect, useState } from 'react'
import Composer from '../components/Composer.jsx'
import PostCard from '../components/PostCard.jsx'
import Spinner, { EmptyState } from '../components/Spinner.jsx'
import { api } from '../lib/api.js'

const PAGE_SIZE = 10

export default function Feed() {
  const [scope, setScope] = useState('following')
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    api
      .get(`/posts?scope=${scope}&limit=${PAGE_SIZE}&offset=0`)
      .then((data) => {
        if (cancelled) return
        setPosts(data.posts)
        setHasMore(data.hasMore)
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
  }, [scope])

  async function loadMore() {
    setLoadingMore(true)
    try {
      const data = await api.get(`/posts?scope=${scope}&limit=${PAGE_SIZE}&offset=${posts.length}`)
      setPosts((current) => [...current, ...data.posts])
      setHasMore(data.hasMore)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingMore(false)
    }
  }

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>Home</h1>
          <p className="muted">What the people you follow are posting.</p>
        </div>
      </header>

      <Composer onPosted={(post) => setPosts((current) => [post, ...current])} />

      <div className="tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'following'}
          className={`tab ${scope === 'following' ? 'is-active' : ''}`}
          onClick={() => setScope('following')}
        >
          Following
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={scope === 'all'}
          className={`tab ${scope === 'all' ? 'is-active' : ''}`}
          onClick={() => setScope('all')}
        >
          Everyone
        </button>
      </div>

      {error ? <p className="form-error">{error}</p> : null}
      {loading ? <Spinner /> : null}

      {!loading && posts.length === 0 ? (
        <EmptyState title="Nothing here yet">
          {scope === 'following'
            ? 'Follow a few people from Explore, or switch to Everyone to see the whole network.'
            : 'Be the first to post something.'}
        </EmptyState>
      ) : null}

      <div className="post-list">
        {posts.map((post) => (
          <PostCard
            key={post.id}
            post={post}
            onChange={(next) => setPosts((current) => current.map((item) => (item.id === next.id ? next : item)))}
            onDeleted={(id) => setPosts((current) => current.filter((item) => item.id !== id))}
          />
        ))}
      </div>

      {hasMore ? (
        <button type="button" className="btn btn-outline btn-block load-more" onClick={loadMore} disabled={loadingMore}>
          {loadingMore ? 'Loading…' : 'Load more posts'}
        </button>
      ) : null}
    </div>
  )
}
