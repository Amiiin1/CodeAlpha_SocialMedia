import { Link } from 'react-router-dom'

const TOKEN_RE = /(#[\p{L}\p{N}_]+|@[a-zA-Z0-9_]+|https?:\/\/[^\s]+)/gu

export default function RichText({ text }) {
  const parts = String(text || '').split(TOKEN_RE)
  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null
        if (part.startsWith('#')) {
          return (
            <Link key={index} className="inline-link" to={`/explore?q=${encodeURIComponent(part)}`}>
              {part}
            </Link>
          )
        }
        if (part.startsWith('@')) {
          return (
            <Link key={index} className="inline-link" to={`/u/${part.slice(1)}`}>
              {part}
            </Link>
          )
        }
        if (/^https?:\/\//i.test(part)) {
          return (
            <a key={index} className="inline-link" href={part} target="_blank" rel="noreferrer noopener">
              {part.replace(/^https?:\/\//i, '')}
            </a>
          )
        }
        return <span key={index}>{part}</span>
      })}
    </>
  )
}
