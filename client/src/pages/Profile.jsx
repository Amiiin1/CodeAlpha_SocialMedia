import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar.jsx'
import FollowButton from '../components/FollowButton.jsx'
import PostCard from '../components/PostCard.jsx'
import Spinner, { EmptyState } from '../components/Spinner.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { api } from '../lib/api.js'
import { joinedOn, prettyHost } from '../lib/format.js'
import { PinIcon, LinkIcon, CalendarIcon } from '../components/Icons.jsx'

export default function Profile() {
  const { username } = useParams()
  const { user: me } = useAuth()
  const [profile, setProfile] = useState(null)
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError('')
    Promise.all([api.get(`/users/${username}`), api.get(`/posts?username=${username}&limit=50`)])
      .then(([profileData, postData]) => {
        if (cancelled) return
        setProfile(profileData.user)
        setPosts(postData.posts)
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
  }, [username])

  if (loading) return <Spinner />
  if (error) return <p className="form-error">{error}</p>
  if (!profile) return null

  const isMe = me?.username === profile.username

  return (
    <div className="page">
      <article className="card profile-card">
        <div className="profile-cover" />
        <div className="profile-body">
          <div className="profile-top">
            <Avatar user={profile} size={96} className="profile-avatar" ring />
            {isMe ? (
              <Link to="/settings" className="btn btn-outline btn-sm">
                Edit profile
              </Link>
            ) : (
              <FollowButton
                user={profile}
                onChange={(data) =>
                  setProfile((current) => ({
                    ...current,
                    isFollowing: data.isFollowing,
                    counts: { ...current.counts, followers: data.followers },
                  }))
                }
              />
            )}
          </div>

          <h1 className="profile-name">{profile.name}</h1>
          <p className="muted">@{profile.username}</p>

          {profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}

          <ul className="profile-meta">
            {profile.location ? (
              <li>
                <PinIcon width={15} height={15} /> {profile.location}
              </li>
            ) : null}
            {profile.website ? (
              <li>
                <LinkIcon width={15} height={15} />
                <a href={profile.website} target="_blank" rel="noreferrer noopener" className="inline-link">
                  {prettyHost(profile.website)}
                </a>
              </li>
            ) : null}
            <li>
              <CalendarIcon width={15} height={15} /> Joined {joinedOn(profile.createdAt)}
            </li>
          </ul>

          <div className="profile-stats">
            <Link to={`/u/${profile.username}/followers`} className="stat">
              <strong>{profile.counts.followers}</strong>
              <span>followers</span>
            </Link>
            <Link to={`/u/${profile.username}/following`} className="stat">
              <strong>{profile.counts.following}</strong>
              <span>following</span>
            </Link>
            <div className="stat">
              <strong>{profile.counts.posts}</strong>
              <span>posts</span>
            </div>
          </div>
        </div>
      </article>

      <h2 className="section-title">Posts</h2>
      {posts.length === 0 ? (
        <EmptyState title="No posts yet">
          {isMe ? 'Write your first post from the home feed.' : `@${profile.username} has not posted yet.`}
        </EmptyState>
      ) : (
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
      )}
    </div>
  )
}
