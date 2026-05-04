import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import { deleteUploadedFile } from '../utils/fileUpload.js';
import { CreateSiteInput, UpdateSiteInput } from '../utils/validators.js';

const prisma = new PrismaClient();

export class SiteService {
  async listSites() {
    return prisma.site.findMany({
      include: {
        assignedOfficer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSite(id: string) {
    const site = await prisma.site.findUnique({
      where: { id },
      include: {
        assignedOfficer: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            role: true,
          },
        },
      },
    });
    if (!site) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Site not found');
    }
    return site;
  }

  async createSite(data: CreateSiteInput & { photoUrl?: string }) {
    // Validate officer exists if provided
    if (data.assignedOfficerId) {
      const officer = await prisma.user.findUnique({
        where: { id: data.assignedOfficerId },
      });
      if (!officer) {
        throw new AppError(HttpStatus.NOT_FOUND, 'Officer not found');
      }
      if (officer.role !== 'officer') {
        throw new AppError(HttpStatus.BAD_REQUEST, 'Assigned user must have officer role');
      }
    }

    return prisma.$transaction(async (tx) => {
      const site = await tx.site.create({
        data: {
          name: data.name,
          location: data.location,
          status: data.status,
          condition: data.condition,
          description: data.description,
          photoUrl: data.photoUrl,
          lat: data.lat,
          lng: data.lng,
          dateOpened: data.dateOpened,
          ...(data.assignedOfficerId
            ? { assignedOfficer: { connect: { id: data.assignedOfficerId } } }
            : {}),
        },
        include: {
          assignedOfficer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              role: true,
            },
          },
        },
      });

      if (data.assignedOfficerId) {
        await tx.user.update({
          where: { id: data.assignedOfficerId },
          data: { assignedSiteId: site.id },
        });
      }

      return site;
    });
  }

  async updateSite(id: string, data: UpdateSiteInput & { photoUrl?: string }) {
    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Site not found');
    }

    // Validate officer exists if provided
    if (data.assignedOfficerId !== undefined && data.assignedOfficerId !== null) {
      const officer = await prisma.user.findUnique({
        where: { id: data.assignedOfficerId },
      });
      if (!officer) {
        throw new AppError(HttpStatus.NOT_FOUND, 'Officer not found');
      }
      if (officer.role !== 'officer') {
        throw new AppError(HttpStatus.BAD_REQUEST, 'Assigned user must have officer role');
      }
    }

    // Delete old photo if new one provided
    if (data.photoUrl && site.photoUrl) {
      await deleteUploadedFile(site.photoUrl);
    }

    return prisma.$transaction(async (tx) => {
      const updated = await tx.site.update({
        where: { id },
        data: {
          name: data.name,
          location: data.location,
          status: data.status,
          condition: data.condition,
          description: data.description,
          photoUrl: data.photoUrl,
          lat: data.lat,
          lng: data.lng,
          dateOpened: data.dateOpened,
          ...(data.assignedOfficerId !== undefined
            ? data.assignedOfficerId
              ? { assignedOfficer: { connect: { id: data.assignedOfficerId } } }
              : { assignedOfficer: { disconnect: true } }
            : {}),
        },
        include: {
          assignedOfficer: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
              role: true,
            },
          },
        },
      });

      if (data.assignedOfficerId !== undefined) {
        if (site.assignedOfficerId && site.assignedOfficerId !== data.assignedOfficerId) {
          await tx.user.update({
            where: { id: site.assignedOfficerId },
            data: { assignedSiteId: null },
          });
        }

        if (data.assignedOfficerId) {
          await tx.user.update({
            where: { id: data.assignedOfficerId },
            data: { assignedSiteId: id },
          });
        }
      }

      return updated;
    });
  }

  async deleteSite(id: string) {
    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Site not found');
    }

    if (site.photoUrl) {
      await deleteUploadedFile(site.photoUrl);
    }

    await prisma.site.delete({ where: { id } });
  }
}

export const siteService = new SiteService();
