import { Request, Response, NextFunction } from 'express';
import { sendError, HttpStatus, AppError } from '../utils/response.js';

export interface AuthRequest extends Request {
  userId?: string;
  userRole?: 'admin' | 'officer';
  userEmail?: string;
  userName?: string;
}

export function errorHandler(
  err: Error | AppError,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  console.error('❌ Error:', err.message);

  if (err instanceof AppError) {
    return sendError(res, err.statusCode, err.message, err.code);
  }

  if (err instanceof SyntaxError) {
    return sendError(res, HttpStatus.BAD_REQUEST, 'Invalid JSON');
  }

  // Unhandled error
  const isDev = process.env.NODE_ENV === 'development';
  const message = isDev ? err.message : 'Internal server error';
  
  return sendError(res, HttpStatus.INTERNAL_SERVER_ERROR, message);
}

export function notFoundHandler(_req: Request, res: Response) {
  return sendError(res, HttpStatus.NOT_FOUND, 'Route not found');
}
