import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Public - get all posts
export const getAllPosts = async (req: Request, res: Response) => {
  try {
    const { search } = req.query

    const where: any = {}
    if (search) {
      where.postContent = {
        contains: search as string,
        mode: 'insensitive'
      }
    }

    const posts = await prisma.communityPost.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, role: true }
        }
      },
      orderBy: { postDate: 'desc' }
    })

    return successResponse(res, posts)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch posts')
  }
}

// Public - get single post
export const getPostById = async (req: Request, res: Response) => {
  const id = req.params.id as string

  try {
    const post = await prisma.communityPost.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, name: true, role: true }
        }
      }
    })

    if (!post) return errorResponse(res, 'Post not found', 404)

    return successResponse(res, post)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch post')
  }
}

// Authenticated - create post
export const createPost = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { postContent } = req.body

  if (!postContent) {
    return errorResponse(res, 'postContent is required', 400)
  }

  try {
    const post = await prisma.communityPost.create({
      data: {
        userId: userId!,
        postContent,
        postDate: new Date()
      },
      include: {
        user: {
          select: { id: true, name: true, role: true }
        }
      }
    })

    return successResponse(res, post, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to create post')
  }
}

// Authenticated - update own post
export const updatePost = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const id = req.params.id as string
  const { postContent } = req.body

  if (!postContent) {
    return errorResponse(res, 'postContent is required', 400)
  }

  try {
    const existing = await prisma.communityPost.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Post not found', 404)
    if (existing.userId !== userId) {
      return errorResponse(res, 'Not authorized to update this post', 403)
    }

    const post = await prisma.communityPost.update({
      where: { id },
      data: { postContent },
      include: {
        user: {
          select: { id: true, name: true, role: true }
        }
      }
    })

    return successResponse(res, post)
  } catch (error) {
    return errorResponse(res, 'Failed to update post')
  }
}

// Authenticated - delete own post / Admin can delete any post
export const deletePost = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const userRole = req.user?.role
  const id = req.params.id as string

  try {
    const existing = await prisma.communityPost.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Post not found', 404)

    if (userRole !== 'ADMIN' && existing.userId !== userId) {
      return errorResponse(res, 'Not authorized to delete this post', 403)
    }

    await prisma.communityPost.delete({ where: { id } })

    return successResponse(res, { message: 'Post deleted successfully' })
  } catch (error) {
    return errorResponse(res, 'Failed to delete post')
  }
}

// Authenticated - get own posts
export const getMyPosts = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const posts = await prisma.communityPost.findMany({
      where: { userId },
      orderBy: { postDate: 'desc' }
    })

    return successResponse(res, posts)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch posts')
  }
}

// Admin - get all posts with user details
export const adminGetAllPosts = async (req: Request, res: Response) => {
  try {
    const { userId } = req.query

    const where: any = {}
    if (userId) where.userId = userId as string

    const posts = await prisma.communityPost.findMany({
      where,
      include: {
        user: {
          select: { id: true, name: true, email: true, role: true, status: true }
        }
      },
      orderBy: { postDate: 'desc' }
    })

    return successResponse(res, posts)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch posts')
  }
}