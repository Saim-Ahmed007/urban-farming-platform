import { Router } from 'express'
import {
  getAllVendors,
  updateVendorCertificationStatus,
  createVendorProfile,
  getMyVendorProfile,
  updateVendorProfile,
  getVendorById
} from '../controllers/vendorController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const vendorRoutes = Router()

// Public
vendorRoutes.get('/:id', getVendorById)

// Vendor only
vendorRoutes.post('/profile', authenticate, authorize('VENDOR'), createVendorProfile)
vendorRoutes.get('/profile/me', authenticate, authorize('VENDOR'), getMyVendorProfile)
vendorRoutes.put('/profile/me', authenticate, authorize('VENDOR'), updateVendorProfile)

// Admin only
vendorRoutes.get('/', authenticate, authorize('ADMIN'), getAllVendors)
vendorRoutes.patch('/:id/status', authenticate, authorize('ADMIN'), updateVendorCertificationStatus)

export default vendorRoutes