export const USERNAME_RE = /^[a-z0-9_]{3,20}$/
export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export const MAX_POST_LENGTH = 280
export const MAX_COMMENT_LENGTH = 280
export const MAX_BIO_LENGTH = 200

export function clean(value, max = 500) {
  return String(value ?? '').replace(/\r\n/g, '\n').trim().slice(0, max)
}

export function isHttpUrl(value) {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

/** Wraps a route handler so thrown errors become JSON 500s instead of HTML pages. */
export function handle(fn) {
  return (req, res, next) => {
    try {
      fn(req, res, next)
    } catch (err) {
      next(err)
    }
  }
}
