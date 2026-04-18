import { Router } from 'express'
import {
  createOrder,
  getMyOrders,
  cancelOrder,
  getVendorOrders,
  updateOrderStatus,
  getAllOrders
} from '../controllers/orderController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'

const orderRoutes = Router()

// Customer only
orderRoutes.post('/', authenticate, authorize('CUSTOMER'), createOrder)
orderRoutes.get('/my/orders', authenticate, authorize('CUSTOMER'), getMyOrders)
orderRoutes.patch('/:id/cancel', authenticate, authorize('CUSTOMER'), cancelOrder)

// Vendor only
orderRoutes.get('/vendor/orders', authenticate, authorize('VENDOR'), getVendorOrders)
orderRoutes.patch('/:id/status', authenticate, authorize('VENDOR'), updateOrderStatus)

// Admin only
orderRoutes.get('/', authenticate, authorize('ADMIN'), getAllOrders)

export default orderRoutes