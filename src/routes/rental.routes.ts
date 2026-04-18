import { Router } from 'express'
import {
  getAllRentalSpaces,
  getRentalSpaceById,
  createRentalSpace,
  updateRentalSpace,
  deleteRentalSpace,
  getMyRentalSpaces,
  rentSpace
} from '../controllers/rentalController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const rentalRoutes = Router()

// Public
rentalRoutes.get('/', getAllRentalSpaces)
rentalRoutes.get('/:id', getRentalSpaceById)

// Vendor only
rentalRoutes.post('/', authenticate, authorize('VENDOR'), createRentalSpace)
rentalRoutes.get('/my/spaces', authenticate, authorize('VENDOR'), getMyRentalSpaces)
rentalRoutes.put('/:id', authenticate, authorize('VENDOR'), updateRentalSpace)
rentalRoutes.delete('/:id', authenticate, authorize('VENDOR'), deleteRentalSpace)

// Customer only
rentalRoutes.patch('/:id/rent', authenticate, authorize('CUSTOMER'), rentSpace)

export default rentalRoutes