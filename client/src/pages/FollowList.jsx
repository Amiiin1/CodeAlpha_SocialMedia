import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import UserCard from '../components/UserCard.jsx'
import Spinner, { EmptyState } from '../components/Spinner.jsx'
import { api } from '../lib/api.js'

export default function FollowList({ kind }) {
  const { username } = useParams()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    api
      .get(`/users/${username}/${kind}`)
      .then((data) => {
        if (!cancelled) setUsers(data.users)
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
  }, [username, kind])

  return (
    <div className="page">
      <header className="page-head">
        <div>
          <h1>{kind === 'followers' ? 'Followers' : 'Following'}</h1>
          <p className="muted">
            People {kind === 'followers' ? 'who follow' : 'followed by'}{' '}
            <Link to={`/u/${username}`} className="inline-link">
              @{username}
            </Link>
          </p>
        </div>
      </header>

      {error ? <p className="form-error">{error}</p> : null}
      {loading ? <Spinner /> : null}

      {!loading && users.length === 0 ? (
        <EmptyState title={kind === 'followers' ? 'No followers yet' : 'Not following anyone yet'}>
          {kind === 'followers' ? 'Post something and people will find you.' : 'Explore the network and follow a few people.'}
        </EmptyState>
      ) : null}

      <div className="user-grid">
        {users.map((person) => (
          <UserCard
            key={person.id}
            user={person}
            onFollowChange={(data) =>
              setUsers((current) =>
                current.map((item) => (item.id === person.id ? { ...item, isFollowing: data.isFollowing } : item))
              )
            }
          />
        ))}
      </div>
    </div>
  )
}
