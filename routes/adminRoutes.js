import { Router } from 'express'
import { createAdmin, listAdmins } from '../controllers/adminController.js'
import {
  requireAuth,
  requireSuperAdmin,
} from '../middlewares/auth.js'
import { requireTrustedOrigin } from '../config/auth.js'

const router = Router()

router.get('/', requireTrustedOrigin, requireAuth, requireSuperAdmin, listAdmins)
router.post('/', requireTrustedOrigin, requireAuth, requireSuperAdmin, createAdmin)

export default router
