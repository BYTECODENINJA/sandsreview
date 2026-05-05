import { Response } from 'express';
import { asyncHandler, sendSuccess, handleValidationError, HttpStatus } from '../utils/response.js';
import { CreateSiteSchema, UpdateSiteSchema } from '../utils/validators.js';
import { siteService } from '../services/siteService.js';
import { saveUploadedFile } from '../utils/fileUpload.js';
import { AuthRequest } from '../middleware/errors.js';

export const listSites = asyncHandler(async (req: AuthRequest, res: Response) => {
  const sites = await siteService.listSites();
  return sendSuccess(res, sites);
});

export const getSite = asyncHandler(async (req: AuthRequest, res: Response) => {
  const site = await siteService.getSite(req.params.id);
  return sendSuccess(res, site);
});

export const createSite = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = CreateSiteSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  let photoUrl = result.data.photoUrl;
  if (req.file) {
    photoUrl = await saveUploadedFile(req.file, 'sites');
  }

  const site = await siteService.createSite({ ...result.data, photoUrl });
  return sendSuccess(res, site, HttpStatus.CREATED);
});

export const updateSite = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = UpdateSiteSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  // If officer, ensure they are assigned to this site
  if (req.userRole === 'officer') {
    const site = await siteService.getSite(req.params.id);
    if (site.assignedOfficerId !== req.userId) {
      return sendError(res, HttpStatus.FORBIDDEN, 'You can only update your assigned site');
    }
  }

  let photoUrl = result.data.photoUrl;
  if (req.file) {
    photoUrl = await saveUploadedFile(req.file, 'sites');
  }

  const site = await siteService.updateSite(req.params.id, { ...result.data, photoUrl });
  return sendSuccess(res, site);
});

export const deleteSite = asyncHandler(async (req: AuthRequest, res: Response) => {
  await siteService.deleteSite(req.params.id);
  return sendSuccess(res, { message: 'Site deleted successfully' });
});
