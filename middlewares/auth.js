import jwt from 'jsonwebtoken'
import Admin from '../models/Admin.js'
import {
  getAuthCookieName,
  getAuthCookieOptions,
  getJwtSecret,
} from '../config/auth.js'

export async function requireAuth(request, response, next) {
  const token = request.cookies[getAuthCookieName()]

  if (!token) {
    return response.status(401).json({ error: 'Authentication required' })
  }

  let payload

  try {
    payload = jwt.verify(token, getJwtSecret(), {
      issuer: 'talkisam-api',
      audience: 'talkisam-frontend',
    })
  } catch {
    response.clearCookie(getAuthCookieName(), getAuthCookieOptions())
    return response.status(401).json({ error: 'Authentication required' })
  }

  if (!payload || typeof payload !== 'object' || typeof payload.sub !== 'string') {
    response.clearCookie(getAuthCookieName(), getAuthCookieOptions())
    return response.status(401).json({ error: 'Authentication required' })
  }

  const admin = await Admin.findById(payload.sub).select('_id name email role isActive')

  if (!admin || !admin.isActive) {
    response.clearCookie(getAuthCookieName(), getAuthCookieOptions())
    return response.status(401).json({ error: 'Authentication required' })
  }

  request.authUser = admin
  next()
}

export function requireSuperAdmin(request, response, next) {
  if (request.authUser?.role !== 'super_admin') {
    return response.status(403).json({ error: 'Super-admin access required' })
  }

  next()
}
