import { Response, NextFunction } from 'express';
import { sendError, HttpStatus, AppError } from '../utils/response.js';
import { verifyAccessToken } from '../utils/jwt.js';
import { AuthRequest } from './errors.js';

export function authMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader?.startsWith('Bearer ')) {
      throw new AppError(HttpStatus.UNAUTHORIZED, 'Missing or invalid token');
    }

    const token = authHeader.slice(7);
    const payload = verifyAccessToken(token);

    req.userId = payload.userId;
    req.userRole = payload.role as any;
    req.userEmail = payload.email;
    req.userName = payload.name;

    next();
  } catch (err) {
    if (err instanceof AppError) {
      return sendError(res, err.statusCode, err.message);
    }
    return sendError(res, HttpStatus.UNAUTHORIZED, 'Invalid or expired token');
  }
}

export function requireRole(...roles: Array<'admin' | 'officer'>) {
  return (req: AuthRequest, res: Response, next: NextFunction) => {
    if (!req.userRole || !roles.includes(req.userRole as 'admin' | 'officer')) {
      return sendError(res, HttpStatus.FORBIDDEN, 'Access denied: insufficient permissions');
    }
    next();
  };
}

export function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  if (req.userRole !== 'admin') {
    return sendError(res, HttpStatus.FORBIDDEN, 'Admin access required');
  }
  next();
}

export function requireStaff(req: AuthRequest, res: Response, next: NextFunction) {
  if (!req.userRole || (req.userRole !== 'admin' && req.userRole !== 'officer')) {
    return sendError(res, HttpStatus.FORBIDDEN, 'Staff access required');
  }
  next();
}
