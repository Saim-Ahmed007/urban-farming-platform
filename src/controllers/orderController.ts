import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Customer - create order
export const createOrder = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { produceId } = req.body

  if (!produceId) {
    return errorResponse(res, 'produceId is required', 400)
  }

  try {
    const produce = await prisma.produce.findUnique({ where: { id: produceId } })
    if (!produce) return errorResponse(res, 'Produce not found', 404)

    if (produce.certificationStatus !== 'APPROVED') {
      return errorResponse(res, 'Produce is not approved yet', 400)
    }

    if (produce.availableQuantity <= 0) {
      return errorResponse(res, 'Produce is out of stock', 400)
    }

    // Create order and reduce quantity in a transaction
    const [order] = await prisma.$transaction([
      prisma.order.create({
        data: {
          userId: userId!,
          produceId,
          vendorId: produce.vendorId,
          status: 'PENDING'
        }
      }),
      prisma.produce.update({
        where: { id: produceId },
        data: { availableQuantity: { decrement: 1 } }
      })
    ])

    return successResponse(res, order, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to create order')
  }
}

// Customer - get their own orders
export const getMyOrders = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const orders = await prisma.order.findMany({
      where: { userId },
      include: {
        produce: {
          select: { name: true, price: true, category: true }
        },
        vendor: {
          select: { farmName: true, farmLocation: true }
        }
      },
      orderBy: { orderDate: 'desc' }
    })

    return successResponse(res, orders)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch orders')
  }
}

// Customer - cancel order
export const cancelOrder = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const id = req.params.id as string

  try {
    const existing = await prisma.order.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Order not found', 404)
    if (existing.userId !== userId) {
      return errorResponse(res, 'Not authorized to cancel this order', 403)
    }
    if (existing.status !== 'PENDING') {
      return errorResponse(res, 'Only pending orders can be cancelled', 400)
    }

    // Cancel order and restore quantity in a transaction
    const [order] = await prisma.$transaction([
      prisma.order.update({
        where: { id },
        data: { status: 'CANCELLED' }
      }),
      prisma.produce.update({
        where: { id: existing.produceId },
        data: { availableQuantity: { increment: 1 } }
      })
    ])

    return successResponse(res, order)
  } catch (error) {
    return errorResponse(res, 'Failed to cancel order')
  }
}

// Vendor - get orders for their produce
export const getVendorOrders = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const orders = await prisma.order.findMany({
      where: { vendorId: vendor.id },
      include: {
        produce: {
          select: { name: true, price: true, category: true }
        },
        user: {
          select: { name: true, email: true }
        }
      },
      orderBy: { orderDate: 'desc' }
    })

    return successResponse(res, orders)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch vendor orders')
  }
}

// Vendor - update order status
export const updateOrderStatus = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const id = req.params.id as string
  const { status } = req.body

  if (!['CONFIRMED', 'DELIVERED', 'CANCELLED'].includes(status)) {
    return errorResponse(res, 'Invalid status', 400)
  }

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.order.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Order not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to update this order', 403)
    }

    const order = await prisma.order.update({
      where: { id },
      data: { status }
    })

    return successResponse(res, order)
  } catch (error) {
    return errorResponse(res, 'Failed to update order status')
  }
}

// Admin - get all orders
export const getAllOrders = async (req: Request, res: Response) => {
  try {
    const { status } = req.query

    const where: any = {}
    if (status) where.status = status

    const orders = await prisma.order.findMany({
      where,
      include: {
        produce: { select: { name: true, price: true } },
        user: { select: { name: true, email: true } },
        vendor: { select: { farmName: true } }
      },
      orderBy: { orderDate: 'desc' }
    })

    return successResponse(res, orders)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch orders')
  }
}