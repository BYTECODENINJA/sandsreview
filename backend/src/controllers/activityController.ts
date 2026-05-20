import { Response } from 'express';
import { asyncHandler, sendSuccess } from '../utils/response.js';
import { activityService } from '../services/activityService.js';
import { AuthRequest } from '../middleware/errors.js';

export const listActivities = asyncHandler(async (req: AuthRequest, res: Response) => {
  const limit = Number.parseInt(String(req.query.limit || '100'), 10);
  const activities = await activityService.listActivities(Number.isFinite(limit) ? limit : 100);
  return sendSuccess(res, activities);
});
