import { Router } from 'express'
import {
  getAllProduce,
  getProduceById,
  createProduce,
  updateProduce,
  deleteProduce,
  getMyProduce,
  updateProduceCertification
} from '../controllers/produceController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const produceRoutes = Router()

// Public
produceRoutes.get('/', getAllProduce)
produceRoutes.get('/:id', getProduceById)

// Vendor only
produceRoutes.post('/', authenticate, authorize('VENDOR'), createProduce)
produceRoutes.get('/my/produce', authenticate, authorize('VENDOR'), getMyProduce)
produceRoutes.put('/:id', authenticate, authorize('VENDOR'), updateProduce)
produceRoutes.delete('/:id', authenticate, authorize('VENDOR'), deleteProduce)

// Admin only
produceRoutes.patch('/:id/certification', authenticate, authorize('ADMIN'), updateProduceCertification)

export default produceRoutes