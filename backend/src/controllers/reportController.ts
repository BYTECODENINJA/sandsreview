import { Response } from 'express';
import { asyncHandler, sendSuccess, sendError, handleValidationError, HttpStatus } from '../utils/response.js';
import {
  CreateReportSchema,
  UpdateReportStatusSchema,
  AddFeedbackSchema,
} from '../utils/validators.js';
import { reportService } from '../services/reportService.js';
import { saveUploadedFile } from '../utils/fileUpload.js';
import { AuthRequest } from '../middleware/errors.js';
import { activityService } from '../services/activityService.js';

export const listReports = asyncHandler(async (req: any, res: Response) => {
  // Use req.user if available, otherwise just list
  const reports = await reportService.listReports(req.userId, req.userRole);
  return sendSuccess(res, reports);
});

export const getReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  const report = await reportService.getReport(req.params.id);
  return sendSuccess(res, report);
});

export const createReport = asyncHandler(async (req: any, res: Response) => {
  const result = CreateReportSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  let photoUrl = undefined;
  if (req.file) {
    photoUrl = await saveUploadedFile(req.file, 'reports');
  }

  const report = await reportService.createReport({
    ...result.data,
    userId: req.userId || null,
    photoUrl,
  });

  return sendSuccess(res, report, HttpStatus.CREATED);
});

export const updateReportStatus = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = UpdateReportStatusSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const report = await reportService.updateReportStatus(req.params.id, result.data.status);
  return sendSuccess(res, report);
});

export const addFeedback = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = AddFeedbackSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  if (!req.userId || !req.userRole) {
    return sendError(res, HttpStatus.UNAUTHORIZED, 'Not authenticated');
  }

  let photoUrl = undefined;
  if (req.file) {
    photoUrl = await saveUploadedFile(req.file, 'reports');
  }

  const feedback = await reportService.addFeedback(
    req.params.id,
    req.userId,
    req.userName || 'Anonymous',
    req.userRole,
    result.data.message,
    photoUrl
  );

  const report = await reportService.getReport(req.params.id);
  await activityService.logActivity({
    userId: req.userId,
    userName: req.userName || 'Anonymous',
    userRole: req.userRole,
    action: 'REPORT_FEEDBACK',
    entityType: 'REPORT',
    entityId: req.params.id,
    siteId: report.siteId,
    siteName: report.siteName,
    details: `Responded to report: ${report.subject || report.siteName}`,
  });

  return sendSuccess(res, feedback, HttpStatus.CREATED);
});

export const deleteReport = asyncHandler(async (req: AuthRequest, res: Response) => {
  await reportService.deleteReport(req.params.id);
  return sendSuccess(res, { message: 'Report deleted successfully' });
});
