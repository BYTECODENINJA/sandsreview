import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import { deleteUploadedFile } from '../utils/fileUpload.js';
import { CreateSiteInput, UpdateSiteInput } from '../utils/validators.js';

const prisma = new PrismaClient();

export class SiteService {
  async listSites() {
    return prisma.site.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async getSite(id: string) {
    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Site not found');
    }
    return site;
  }

  async createSite(data: CreateSiteInput & { photoUrl?: string }) {
    return prisma.site.create({ data });
  }

  async updateSite(id: string, data: UpdateSiteInput & { photoUrl?: string }) {
    const site = await prisma.site.findUnique({ where: { id } });
    if (!site) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Site not found');
    }

    // Delete old photo if new one provided
    if (data.photoUrl && site.photoUrl) {
      await deleteUploadedFile(site.photoUrl);
    }

    return prisma.site.update({ where: { id }, data });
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
