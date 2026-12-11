import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p className="muted">That page does not exist.</p>
      <Link to="/" className="btn btn-primary">
        Back to the feed
      </Link>
    </div>
  )
}
