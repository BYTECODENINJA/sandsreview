import { Response } from 'express';
import { asyncHandler, sendSuccess, sendError, HttpStatus } from '../utils/response.js';
import { handleValidationError } from '../utils/response.js';
import {
  RegisterSchema,
  LoginSchema,
  RefreshTokenSchema,
} from '../utils/validators.js';
import { authService } from '../services/authService.js';
import { AuthRequest } from '../middleware/errors.js';

export const register = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = RegisterSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const data = await authService.register(result.data.email, result.data.password, result.data.name);
  return sendSuccess(res, data, HttpStatus.CREATED);
});

export const createOfficer = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = RegisterSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const { phone, assignedLocation, assignedSiteId } = req.body;
  const officer = await authService.createOfficer(
    result.data.email,
    result.data.password,
    result.data.name,
    phone,
    assignedLocation,
    assignedSiteId
  );
  return sendSuccess(res, officer, HttpStatus.CREATED);
});

export const login = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = LoginSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const data = await authService.login(result.data.email, result.data.password);
  return sendSuccess(res, data);
});

export const refresh = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = RefreshTokenSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const data = await authService.refresh(result.data.refreshToken);
  return sendSuccess(res, data);
});

export const logout = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, HttpStatus.UNAUTHORIZED, 'Not authenticated');
  }

  await authService.logout(req.userId);
  return sendSuccess(res, { message: 'Logged out successfully' });
});

export const getProfile = asyncHandler(async (req: AuthRequest, res: Response) => {
  if (!req.userId) {
    return sendError(res, HttpStatus.UNAUTHORIZED, 'Not authenticated');
  }

  const data = await authService.getProfile(req.userId);
  return sendSuccess(res, data);
});
