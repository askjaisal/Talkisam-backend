import 'dotenv/config'
import bcrypt from 'bcryptjs'
import mongoose from 'mongoose'
import Admin from '../models/Admin.js'

class SeedConfigurationError extends Error {}

async function seedSuperAdmin() {
  const name = process.env.SUPER_ADMIN_NAME?.trim()
  const email = process.env.SUPER_ADMIN_EMAIL?.trim().toLowerCase()
  const password = process.env.SUPER_ADMIN_PASSWORD
  const mongoUri = process.env.MONGO_URI

  if (!name || !email || !password || !mongoUri) {
    throw new SeedConfigurationError(
      'Set SUPER_ADMIN_NAME, SUPER_ADMIN_EMAIL, SUPER_ADMIN_PASSWORD, and MONGO_URI in .env.',
    )
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new SeedConfigurationError('SUPER_ADMIN_EMAIL must be a valid email address.')
  }

  if (password.length < 12) {
    throw new SeedConfigurationError('SUPER_ADMIN_PASSWORD must be at least 12 characters.')
  }

  await mongoose.connect(mongoUri)

  const existingAdmin = await Admin.findOne({ email })

  if (existingAdmin) {
    if (existingAdmin.role !== 'super_admin') {
      throw new SeedConfigurationError(
        'The configured email already belongs to a non-super-admin account. No changes were made.',
      )
    }

    console.log('Super admin already exists; left unchanged.')
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)

  await Admin.create({
    name,
    email,
    passwordHash,
    role: 'super_admin',
    isActive: true,
  })

  console.log('Super admin created successfully.')
}

try {
  await seedSuperAdmin()
} catch (error) {
  if (error instanceof SeedConfigurationError) {
    console.error(error.message)
  } else {
    console.error(
      `Super-admin seed failed (${error.name}). Check MongoDB connectivity and the configured values.`,
    )
  }

  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
