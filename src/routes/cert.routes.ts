import { Router } from 'express'
import {
  submitCertification,
  getMyCertifications,
  deleteCertification,
  getAllCertifications,
  getCertificationById,
  approveCertification
} from '../controllers/certController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const certRoutes = Router()

// Vendor only
certRoutes.post('/', authenticate, authorize('VENDOR'), submitCertification)
certRoutes.get('/my/certs', authenticate, authorize('VENDOR'), getMyCertifications)
certRoutes.delete('/:id', authenticate, authorize('VENDOR'), deleteCertification)

// Admin only
certRoutes.get('/', authenticate, authorize('ADMIN'), getAllCertifications)
certRoutes.get('/:id', authenticate, authorize('ADMIN'), getCertificationById)
certRoutes.patch('/:id/approve', authenticate, authorize('ADMIN'), approveCertification)

export default certRoutes