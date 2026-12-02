import 'dotenv/config'
import cors from 'cors'
import cookieParser from 'cookie-parser'
import express from 'express'
import adminRoutes from './routes/adminRoutes.js'
import authRoutes from './routes/authRoutes.js'
import {
  connectDatabase,
  isDatabaseConnected,
} from './config/db.js'
import {
  getAllowedOrigins,
  getJwtSecret,
} from './config/auth.js'

const port = Number(process.env.PORT || 5000)

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error('PORT must be a valid port number between 1 and 65535.')
}

getJwtSecret()

const app = express()

app.use(cors({
  origin: getAllowedOrigins(),
  credentials: true,
}))
app.use(express.json())
app.use(cookieParser())

app.get('/api/health', (_request, response) => {
  const connected = isDatabaseConnected()

  response.status(connected ? 200 : 503).json({
    status: connected ? 'ok' : 'error',
    database: connected ? 'connected' : 'disconnected',
  })
})

app.use('/api/auth', authRoutes)
app.use('/api/admins', adminRoutes)

app.use((_request, response) => {
  response.status(404).json({ error: 'Route not found' })
})

app.use((error, _request, response, _next) => {
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 500
    ? error.status
    : 500

  if (status === 500) {
    console.error(`Request failed (${error.name}).`)
  }

  response.status(status).json({
    error: status === 500 ? 'Internal server error' : 'Invalid request',
  })
})

async function startServer() {
  await connectDatabase()

  app.listen(port, () => {
    console.log(`Talkisam backend listening on port ${port}`)
  })
}

startServer().catch((error) => {
  console.error(
    `Could not start the backend (${error.name}). Check MONGO_URI and database connectivity.`,
  )
  process.exitCode = 1
})
