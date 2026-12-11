import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api.js'
import { useAuth } from '../context/AuthContext.jsx'

export default function FollowButton({ user, onChange, size = 'md' }) {
  const { user: me } = useAuth()
  const navigate = useNavigate()
  const [following, setFollowing] = useState(!!user.isFollowing)
  const [busy, setBusy] = useState(false)

  if (me?.username === user.username) return null

  async function toggle(event) {
    event.preventDefault()
    event.stopPropagation()
    if (!me) {
      navigate('/login')
      return
    }
    setBusy(true)
    try {
      const data = following
        ? await api.del(`/users/${user.username}/follow`)
        : await api.post(`/users/${user.username}/follow`)
      setFollowing(data.isFollowing)
      onChange?.(data)
    } catch (error) {
      window.alert(error.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={busy}
      className={`btn ${following ? 'btn-outline' : 'btn-primary'} btn-${size} follow-btn`}
    >
      {following ? 'Following' : 'Follow'}
    </button>
  )
}
