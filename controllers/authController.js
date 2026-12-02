import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import {
  getAuthCookieName,
  getAuthCookieOptions,
  getJwtSecret,
} from '../config/auth.js'

function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  }
}

export async function login(request, response) {
  const email = typeof request.body?.email === 'string'
    ? request.body.email.trim().toLowerCase()
    : ''
  const password = typeof request.body?.password === 'string'
    ? request.body.password
    : ''

  if (!email || !password) {
    return response.status(400).json({ error: 'Email and password are required' })
  }

  const admin = await Admin.findOne({ email }).select('+passwordHash')
  const passwordMatches = admin
    ? await bcrypt.compare(password, admin.passwordHash)
    : false

  if (!admin || !admin.isActive || !passwordMatches) {
    return response.status(401).json({ error: 'Invalid email or password' })
  }

  const token = jwt.sign(
    { sub: admin.id },
    getJwtSecret(),
    {
      expiresIn: '15m',
      issuer: 'talkisam-api',
      audience: 'talkisam-frontend',
    },
  )

  response.cookie(getAuthCookieName(), token, {
    ...getAuthCookieOptions(),
    maxAge: 15 * 60 * 1000,
  })

  return response.json({ user: publicUser(admin) })
}

export function logout(_request, response) {
  response.clearCookie(getAuthCookieName(), getAuthCookieOptions())
  return response.status(204).end()
}

export function currentUser(request, response) {
  return response.json({ user: publicUser(request.authUser) })
}
