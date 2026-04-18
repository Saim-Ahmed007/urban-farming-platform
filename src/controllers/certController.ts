import { Request, Response } from 'express'
import { prisma } from '../utils/prisma.js'
import { successResponse, errorResponse } from '../utils/apiResponse.js'
import { AuthRequest } from '../middleware/auth.middleware.js'

// Vendor - submit a certification
export const submitCertification = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const { certifyingAgency, certificationDate } = req.body

  if (!certifyingAgency || !certificationDate) {
    return errorResponse(res, 'certifyingAgency and certificationDate are required', 400)
  }

  if (isNaN(new Date(certificationDate).getTime())) {
    return errorResponse(res, 'Invalid certificationDate', 400)
  }

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const cert = await prisma.sustainabilityCert.create({
      data: {
        vendorId: vendor.id,
        certifyingAgency,
        certificationDate: new Date(certificationDate)
      }
    })

    return successResponse(res, cert, 201)
  } catch (error) {
    return errorResponse(res, 'Failed to submit certification')
  }
}

// Vendor - get their own certifications
export const getMyCertifications = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const certs = await prisma.sustainabilityCert.findMany({
      where: { vendorId: vendor.id },
      orderBy: { certificationDate: 'desc' }
    })

    return successResponse(res, certs)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch certifications')
  }
}

// Vendor - delete their own certification
export const deleteCertification = async (req: AuthRequest, res: Response) => {
  const userId = req.user?.id
  const id = req.params.id as string

  try {
    const vendor = await prisma.vendorProfile.findUnique({ where: { userId } })
    if (!vendor) return errorResponse(res, 'Vendor profile not found', 404)

    const existing = await prisma.sustainabilityCert.findUnique({ where: { id } })
    if (!existing) return errorResponse(res, 'Certification not found', 404)
    if (existing.vendorId !== vendor.id) {
      return errorResponse(res, 'Not authorized to delete this certification', 403)
    }

    await prisma.sustainabilityCert.delete({ where: { id } })

    return successResponse(res, { message: 'Certification deleted successfully' })
  } catch (error) {
    return errorResponse(res, 'Failed to delete certification')
  }
}

// Admin - get all certifications
export const getAllCertifications = async (req: Request, res: Response) => {
  try {
    const { vendorId } = req.query

    const where: any = {}
    if (vendorId) where.vendorId = vendorId as string

    const certs = await prisma.sustainabilityCert.findMany({
      where,
      include: {
        vendor: {
          select: {
            farmName: true,
            farmLocation: true,
            certificationStatus: true,
            user: {
              select: { name: true, email: true }
            }
          }
        }
      },
      orderBy: { certificationDate: 'desc' }
    })

    return successResponse(res, certs)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch certifications')
  }
}

// Admin - get single certification
export const getCertificationById = async (req: Request, res: Response) => {
  const id = req.params.id as string

  try {
    const cert = await prisma.sustainabilityCert.findUnique({
      where: { id },
      include: {
        vendor: {
          select: {
            farmName: true,
            farmLocation: true,
            certificationStatus: true,
            user: {
              select: { name: true, email: true }
            }
          }
        }
      }
    })

    if (!cert) return errorResponse(res, 'Certification not found', 404)

    return successResponse(res, cert)
  } catch (error) {
    return errorResponse(res, 'Failed to fetch certification')
  }
}

// Admin - approve vendor after reviewing certifications
export const approveCertification = async (req: Request, res: Response) => {
  const id = req.params.id as string
  const { certificationStatus } = req.body

  if (!['APPROVED', 'REJECTED', 'PENDING'].includes(certificationStatus)) {
    return errorResponse(res, 'Invalid certificationStatus', 400)
  }

  try {
    const cert = await prisma.sustainabilityCert.findUnique({ where: { id } })
    if (!cert) return errorResponse(res, 'Certification not found', 404)

    // Update vendor certification status
    const vendor = await prisma.vendorProfile.update({
      where: { id: cert.vendorId },
      data: { certificationStatus }
    })

    return successResponse(res, {
      message: `Vendor certification status updated to ${certificationStatus}`,
      vendor
    })
  } catch (error) {
    return errorResponse(res, 'Failed to approve certification')
  }
}