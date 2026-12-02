import mongoose from 'mongoose'

export async function connectDatabase() {
  const mongoUri = process.env.MONGO_URI

  if (!mongoUri) {
    throw new Error('MONGO_URI is required. Add it to the backend .env file.')
  }

  await mongoose.connect(mongoUri)
}

export function isDatabaseConnected() {
  return mongoose.connection.readyState === 1
}

export async function disconnectDatabase() {
  await mongoose.disconnect()
}
