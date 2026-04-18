import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Admin - get all vendors
export const getAllVendors = async (req: Request, res: Response) => {
  try {
    const vendors = await prisma.vendorProfile.findMany({
      include: {
        user: { select: { id: true, name: true, email: true, status: true } }
      }
    })
    return successResponse(res, vendors)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch vendors')
  }
}

// Admin - approve or reject vendor
export const updateVendorCertificationStatus = async (req: Request, res: Response) => {
  const  id = req.params.id as string
  const { certificationStatus } = req.body

  if (!['APPROVED', 'REJECTED', 'PENDING'].includes(certificationStatus)) {
    return errorResponse(res, 'Invalid certification status', 400)
  }

  try {
    const vendor = await prisma.vendorProfile.update({
      where: { id },
      data: { certificationStatus }
    })
    return successResponse(res, vendor)
  } catch (error) {
    return errorResponse(res, 'Failed to update vendor status')
  }
}

// Vendor - create their profile
export const createVendorProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { farmName, farmLocation } = req.body

  if (!farmName || !farmLocation) {
    return errorResponse(res, 'farmName and farmLocation are required', 400)
  }

  try {
    const existing = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (existing) {
      return errorResponse(res, 'Vendor profile already exists', 400)
    }

    const vendor = await prisma.vendorProfile.create({
      data: {
        userId: userId!,
        farmName,
        farmLocation,
        certificationStatus: 'PENDING'
      }
    })
    return successResponse(res, vendor, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to create vendor profile')
  }
}

// Vendor - get their own profile
export const getMyVendorProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { userId },
      include: {
        produce: true,
        rentalSpaces: true,
        sustainabilityCerts: true
      }
    })

    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    return successResponse(res, vendor)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch vendor profile')
  }
}

// Vendor - update their profile
export const updateVendorProfile = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { farmName, farmLocation } = req.body

  try {
    const vendor = await prisma.vendorProfile.update({
      where: { userId },
      data: { farmName, farmLocation }
    })
    return successResponse(res, vendor)
  } catch (error) {
    return errorResponse(res, 'Failed to update vendor profile')
  }
}

// Public - get single vendor by id
export const getVendorById = async (req: Request, res: Response) => {
  const  id  = req.params.id as string

  try {
    const vendor = await prisma.vendorProfile.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true } },
        produce: true,
        rentalSpaces: true,
        sustainabilityCerts: true
      }
    })

    if (!vendor) return errorResponse(res, 'Vendor not found', 404)

    return successResponse(res, vendor)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch vendor')
  }
}