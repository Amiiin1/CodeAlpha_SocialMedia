const PALETTE = [
  ['#6366f1', '#8b5cf6'],
  ['#0ea5e9', '#22d3ee'],
  ['#f97316', '#f43f5e'],
  ['#10b981', '#22c55e'],
  ['#f59e0b', '#f97316'],
  ['#ec4899', '#8b5cf6'],
  ['#14b8a6', '#0ea5e9'],
]

function hashString(value = '') {
  let hash = 0
  for (let i = 0; i < value.length; i += 1) hash = (hash * 31 + value.charCodeAt(i)) >>> 0
  return hash
}

export function initialsOf(user) {
  const source = (user?.name || user?.username || '?').trim()
  return source
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('')
}

export default function Avatar({ user, size = 44, className = '', ring = false }) {
  const key = user?.username || user?.name || 'pulse'
  const [from, to] = PALETTE[hashString(key) % PALETTE.length]
  const classes = ['avatar', ring ? 'avatar-ring' : '', className].filter(Boolean).join(' ')

  if (user?.avatarUrl) {
    return (
      <img
        className={classes}
        src={user.avatarUrl}
        alt={user.name || user.username}
        style={{ width: size, height: size }}
      />
    )
  }

  return (
    <span
      className={`${classes} avatar-initials`}
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.round(size * 0.36),
        background: `linear-gradient(135deg, ${from}, ${to})`,
      }}
    >
      {initialsOf(user)}
    </span>
  )
}
