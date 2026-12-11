import { Link } from 'react-router-dom'
import Avatar from './Avatar.jsx'
import FollowButton from './FollowButton.jsx'

export default function UserCard({ user, onFollowChange }) {
  return (
    <div className="user-card">
      <Link to={`/u/${user.username}`} className="user-card-main">
        <Avatar user={user} size={44} />
        <div className="user-card-text">
          <span className="user-card-name">{user.name}</span>
          <span className="muted">@{user.username}</span>
          {user.bio ? <p className="user-card-bio">{user.bio}</p> : null}
        </div>
      </Link>
      <FollowButton user={user} onChange={onFollowChange} size="sm" />
    </div>
  )
}
