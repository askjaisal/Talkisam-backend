const authCookieName = 'talkisam_access'
const allowedOrigins = (
  process.env.CLIENT_ORIGIN ||
  'http://localhost:5173,https://talkisam-erp.vercel.app'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)

export function getAllowedOrigins() {
  return [...allowedOrigins]
}

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET

  if (!secret || Buffer.byteLength(secret) < 32) {
    throw new Error('JWT_SECRET must be set to a random value of at least 32 bytes.')
  }

  return secret
}

export function getAuthCookieName() {
  return authCookieName
}

export function getAuthCookieOptions() {
  const isProduction = process.env.NODE_ENV === 'production'

  return {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax',
    path: '/',
  }
}

export function requireTrustedOrigin(request, response, next) {
  const origin = request.get('origin')

  if (origin && !allowedOrigins.includes(origin)) {
    return response.status(403).json({ error: 'Origin not allowed' })
  }

  next()
}
