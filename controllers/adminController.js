import bcrypt from 'bcryptjs'
import Admin from '../models/Admin.js'

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export async function listAdmins(_request, response) {
  const admins = await Admin.find()
    .select('name email role isActive createdAt')
    .sort({ createdAt: -1 })
    .lean()

  return response.json({
    admins: admins.map((admin) => ({
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
      isActive: admin.isActive,
      createdAt: admin.createdAt,
    })),
  })
}

export async function createAdmin(request, response) {
  const name = typeof request.body?.name === 'string'
    ? request.body.name.trim()
    : ''
  const email = typeof request.body?.email === 'string'
    ? request.body.email.trim().toLowerCase()
    : ''
  const password = typeof request.body?.password === 'string'
    ? request.body.password
    : ''

  if (!name || !email || !emailPattern.test(email)) {
    return response.status(400).json({ error: 'A name and valid email are required' })
  }

  if (password.length < 12) {
    return response.status(400).json({ error: 'Password must be at least 12 characters' })
  }

  const existingAdmin = await Admin.findOne({ email }).select('_id')

  if (existingAdmin) {
    return response.status(409).json({ error: 'An account with that email already exists' })
  }

  const passwordHash = await bcrypt.hash(password, 12)

  try {
    const admin = await Admin.create({
      name,
      email,
      passwordHash,
      role: 'admin',
      isActive: true,
    })

    return response.status(201).json({
      user: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    })
  } catch (error) {
    if (error.code === 11000) {
      return response.status(409).json({ error: 'An account with that email already exists' })
    }

    throw error
  }
}
