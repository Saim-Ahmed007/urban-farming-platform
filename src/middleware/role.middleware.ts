import { Response, NextFunction } from 'express'
import { AuthRequest } from './auth.middleware.js'

export const authorize = (...roles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({ success: false, error: 'Access denied' })
    }
    next()
  }
}