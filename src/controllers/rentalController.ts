import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Public - get all available rental spaces
export const getAllRentalSpaces = async (req: Request, res: Response) => {
  try {
    const { location, minPrice, maxPrice, minSize, maxSize } = req.query

    const where: any = {
      availability: 'AVAILABLE'
    }

    if (location) where.location = { contains: location as string, mode: 'insensitive' }
    if (minPrice || maxPrice) {
      where.price = {}
      if (minPrice) where.price.gte = Number(minPrice)
      if (maxPrice) where.price.lte = Number(maxPrice)
    }
    if (minSize || maxSize) {
      where.size = {}
      if (minSize) where.size.gte = Number(minSize)
      if (maxSize) where.size.lte = Number(maxSize)
    }

    const rentalSpaces = await prisma.rentalSpace.findMany({
      where,
      include: {
        vendor: {
          select: { farmName: true, farmLocation: true, certificationStatus: true }
        }
      }
    })

    return successResponse(res, rentalSpaces)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch rental spaces')
  }
}

// Public - get single rental space
export const getRentalSpaceById = async (req: Request, res: Response) => {
  const  id  = req.params.id as string

  try {
    const rentalSpace = await prisma.rentalSpace.findUnique({
      where: { id },
      include: {
        vendor: {
          select: { farmName: true, farmLocation: true, certificationStatus: true }
        }
      }
    })

    if (!rentalSpace) return errorResponse(res, 'Rental space not found', 404)

    return successResponse(res, rentalSpace)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch rental space')
  }
}

// Vendor - create rental space
export const createRentalSpace = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { location, size, price } = req.body

  if (!location || !size || !price) {
    return errorResponse(res, 'location, size and price are required', 400)
  }

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    if (vendor.certificationStatus !== 'APPROVED') {
      return errorResponse(res, 'Your vendor profile is not approved yet', 403)
    }

    const rentalSpace = await prisma.rentalSpace.create({
      data: {
        vendorId: vendor.id,
        location,
        size: Number(size),
        price: Number(price),
        availability: 'AVAILABLE'
      }
    })

    return successResponse(res, rentalSpace, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to create rental space')
  }
}

// Vendor - update rental space
export const updateRentalSpace = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const  id  = req.params.id as string
  const { location, size, price, availability } = req.body

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.rentalSpace.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Rental space not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to update this rental space', 403)
    }

    const rentalSpace = await prisma.rentalSpace.update({
      where: { id },
      data: {
        location,
        size: size ? Number(size) : undefined,
        price: price ? Number(price) : undefined,
        availability
      }
    })

    return successResponse(res, rentalSpace)
  } catch (error) {
    return errorResponse(res, 'Failed to update rental space')
  }
}

// Vendor - delete rental space
export const deleteRentalSpace = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const  id  = req.params.id as string

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.rentalSpace.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Rental space not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to delete this rental space', 403)
    }

    await prisma.rentalSpace.delete({ where: { id } })

    return successResponse(res, { message: 'Rental space deleted successfully' })
  } catch (error) {
    return errorResponse(res, 'Failed to delete rental space')
  }
}

// Vendor - get their own rental spaces
export const getMyRentalSpaces = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const rentalSpaces = await prisma.rentalSpace.findMany({
      where: { vendorId: vendor.id }
    })

    return successResponse(res, rentalSpaces)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch rental spaces')
  }
}

// Customer - rent a space
export const rentSpace = async (req: AuthRequest, res: Response) => {
  const  id  = req.params.id as string

  try {
    const existing = await prisma.rentalSpace.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Rental space not found', 404)

    if (existing.availability !== 'AVAILABLE') {
      return errorResponse(res, 'Rental space is not available', 400)
    }

    const rentalSpace = await prisma.rentalSpace.update({
      where: { id },
      data: { availability: 'RENTED' }
    })

    return successResponse(res, rentalSpace)
  } catch (error) {
    return errorResponse(res, 'Failed to rent space')
  }
}