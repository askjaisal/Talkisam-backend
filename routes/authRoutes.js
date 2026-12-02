import { Router } from 'express'
import {
  currentUser,
  login,
  logout,
} from '../controllers/authController.js'
import { requireAuth } from '../middlewares/auth.js'
import { requireTrustedOrigin } from '../config/auth.js'

const router = Router()

router.post('/login', requireTrustedOrigin, login)
router.post('/logout', requireTrustedOrigin, logout)
router.get('/me', requireAuth, currentUser)

export default router
