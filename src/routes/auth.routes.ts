import { Router } from 'express'
import { authenticate } from '../middleware/auth.middleware.js'
import { getMe, login, register } from '../controllers/authController.js'
import { authLimiter } from '../middleware/rateLimit.middleware.js'

const authRoutes = Router()

authRoutes.post('/register', authLimiter, register)
authRoutes.post('/login',authLimiter, login)
authRoutes.get('/me', authenticate, getMe)

export default authRoutes