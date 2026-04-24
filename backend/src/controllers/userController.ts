import { Response } from 'express';
import { asyncHandler, sendSuccess, sendError, handleValidationError, HttpStatus } from '../utils/response.js';
import { CreateUserSchema, UpdateUserSchema } from '../utils/validators.js';
import { userService } from '../services/userService.js';
import { AuthRequest } from '../middleware/errors.js';

export const createUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = CreateUserSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const user = await userService.createUser(result.data);
  return sendSuccess(res, user, HttpStatus.CREATED);
});

export const listUsers = asyncHandler(async (req: AuthRequest, res: Response) => {
  const users = await userService.listUsers();
  return sendSuccess(res, users);
});

export const getUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const user = await userService.getUser(req.params.id);
  return sendSuccess(res, user);
});

export const updateUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = UpdateUserSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  const user = await userService.updateUser(req.params.id, result.data);
  return sendSuccess(res, user);
});

export const deleteUser = asyncHandler(async (req: AuthRequest, res: Response) => {
  await userService.deleteUser(req.params.id);
  return sendSuccess(res, { message: 'User deleted successfully' });
});
