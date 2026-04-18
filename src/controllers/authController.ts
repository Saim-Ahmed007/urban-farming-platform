import { Request, Response } from 'express'
import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'

export const register = async (req: Request, res: Response) => {
  const { name, email, password, role } = req.body

  if (!name || !email || !password) {
    return errorResponse(res, 'Missing required fields', 400)
  }

  try {
    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return errorResponse(res, 'Email already exists', 400)
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashed,
        role: role || 'CUSTOMER'
      }
    })

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    )

    return successResponse(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    }, 201)

  } catch (error) {
    return errorResponse(res, 'Registration failed')
  }
}

export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body

  if (!email || !password) {
    return errorResponse(res, 'Email and password are required', 400)
  }

  try {
    const user = await prisma.user.findUnique({ where: { email } })
    if (!user) {
      return errorResponse(res, 'Invalid credentials', 401)
    }

    if (user.status === 'SUSPENDED') {
      return errorResponse(res, 'Account suspended', 403)
    }

    const isMatch = await bcrypt.compare(password, user.password)
    if (!isMatch) {
      return errorResponse(res, 'Invalid credentials', 401)
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    )

    return successResponse(res, {
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    })

  } catch (error) {
    return errorResponse(res, 'Login failed')
  }
}

export const getMe = async (req: Request, res: Response) => {
  const userId = (req as any).user?.id

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, role: true, status: true, createdAt: true }
    })

    if (!user) return errorResponse(res, 'User not found', 404)

    return successResponse(res, user)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch user')
  }
}