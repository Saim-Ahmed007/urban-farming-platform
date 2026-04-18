import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Public - get all approved produce
export const getAllProduce = async (req: Request, res: Response) => {
  try {
    const { category, minPrice, maxPrice } = req.query

    const where: any = {
      certificationStatus: 'APPROVED',
      availableQuantity: { gt: 0 }
    }

    if (category) where.category = category
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = Number(minPrice)
      if (maxPrice) where.price.lte = Number(maxPrice)
    }

    const produce = await prisma.produce.findMany({
      where,
      include: {
        vendor: {
          select: { farmName: true, farmLocation: true }
        }
      }
    })

    return successResponse(res, produce)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch produce')
  }
}

// Public - get single produce
export const getProduceById = async (req: Request, res: Response) => {
  const  id  = req.params.id as string

  try {
    const produce = await prisma.produce.findUnique({
      where: { id },
      include: {
        vendor: {
          select: { farmName: true, farmLocation: true }
        }
      }
    })

    if (!produce) return errorResponse(res, 'Produce not found', 404)

    return successResponse(res, produce)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch produce')
  }
}

// Vendor - create produce
export const createProduce = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { name, description, price, category, availableQuantity } = req.body

  if (!name || !price || !category) {
    return errorResponse(res, 'name, price and category are required', 400)
  }

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    if (vendor.certificationStatus !== 'APPROVED') {
      return errorResponse(res, 'Your vendor profile is not approved yet', 403)
    }

    const produce = await prisma.produce.create({
      data: {
        vendorId: vendor.id,
        name,
        description,
        price: Number(price),
        category,
        availableQuantity: Number(availableQuantity) || 0,
        certificationStatus: 'PENDING'
      }
    })

    return successResponse(res, produce, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to create produce')
  }
}

// Vendor - update produce
export const updateProduce = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const  id  = req.params.id as string
  const { name, description, price, category, availableQuantity } = req.body

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.produce.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Produce not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to update this produce', 403)
    }

    const produce = await prisma.produce.update({
      where: { id },
      data: { name, description, price: Number(price), category, availableQuantity: Number(availableQuantity) }
    })

    return successResponse(res, produce)
  } catch (error) {
    return errorResponse(res, 'Failed to update produce')
  }
}

// Vendor - delete produce
export const deleteProduce = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const  id  = req.params.id as string

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.produce.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Produce not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to delete this produce', 403)
    }

    await prisma.produce.delete({ where: { id } })

    return successResponse(res, { message: 'Produce deleted successfully' })
  } catch (error) {
    return errorResponse(res, 'Failed to delete produce')
  }
}

// Vendor - get their own produce
export const getMyProduce = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const produce = await prisma.produce.findMany({
      where: { vendorId: vendor.id }
    })

    return successResponse(res, produce)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch produce')
  }
}

// Admin - update produce certification status
export const updateProduceCertification = async (req: Request, res: Response) => {
  const  id  = req.params.id as string
  const { certificationStatus } = req.body

  if (!['APPROVED', 'REJECTED', 'PENDING'].includes(certificationStatus)) {
    return errorResponse(res, 'Invalid certification status', 400)
  }

  try {
    const produce = await prisma.produce.update({
      where: { id },
      data: { certificationStatus }
    })

    return successResponse(res, produce)
  } catch (error) {
    return errorResponse(res, 'Failed to update certification status')
  }
}