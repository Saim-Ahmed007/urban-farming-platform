import { Router } from 'express'
import {
  getAllPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  getMyPosts,
  adminGetAllPosts
} from '../controllers/communityController.js'
import { authenticate } from '../middleware/auth.middleware.js'
import { authorize } from '../middleware/role.middleware.js'
import { postLimiter } from '../middleware/rateLimit.middleware.js'

const communityRoutes = Router()

// Public
communityRoutes.get('/', getAllPosts)
communityRoutes.get('/:id', getPostById)

// Authenticated - any role
communityRoutes.post('/', authenticate, postLimiter, createPost)
communityRoutes.get('/my/posts', authenticate, getMyPosts)
communityRoutes.put('/:id', authenticate, updatePost)
communityRoutes.delete('/:id', authenticate, deletePost)

// Admin only
communityRoutes.get('/admin/posts', authenticate, authorize('ADMIN'), adminGetAllPosts)

export default communityRoutes