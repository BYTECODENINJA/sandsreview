import { Response } from 'express';
import { ZodError } from 'zod';

export class AppError extends Error {
  constructor(
    public statusCode: number,
    public message: string,
    public code?: string
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export const HttpStatus = {
  OK: 200,
  CREATED: 201,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  INTERNAL_SERVER_ERROR: 500,
} as const;

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  code?: string;
}

export function sendSuccess<T>(
  res: Response,
  data: T,
  statusCode: number = HttpStatus.OK
): Response {
  return res.status(statusCode).json({
    success: true,
    data,
  } as ApiResponse<T>);
}

export function sendError(
  res: Response,
  statusCode: number,
  message: string,
  code?: string
): Response {
  return res.status(statusCode).json({
    success: false,
    error: message,
    code: code || `ERROR_${statusCode}`,
  } as ApiResponse);
}

export function handleValidationError(res: Response, error: ZodError) {
  const formatted = error.errors.map((err) => ({
    field: err.path.join('.'),
    message: err.message,
  }));
  return res.status(HttpStatus.BAD_REQUEST).json({
    success: false,
    error: 'Validation failed',
    code: 'VALIDATION_ERROR',
    details: formatted,
  });
}

export function asyncHandler(
  fn: (req: any, res: Response, next: any) => Promise<any>
) {
  return (req: any, res: Response, next: any) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
