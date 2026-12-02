import { Router } from 'express'
import { createAdmin } from '../controllers/adminController.js'
import {
  requireAuth,
  requireSuperAdmin,
} from '../middlewares/auth.js'
import { requireTrustedOrigin } from '../config/auth.js'

const router = Router()

router.post('/', requireTrustedOrigin, requireAuth, requireSuperAdmin, createAdmin)

export default router
