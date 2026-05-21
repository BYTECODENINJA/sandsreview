import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';
import { loginLimiter, createOfficerLimiter, refreshLimiter } from '../middleware/rateLimiter.js';

const router = Router();

// Authentication endpoints (public with rate limiting)
router.post('/login', loginLimiter, authController.login);
router.post('/refresh', refreshLimiter, authController.refresh);
router.post('/request-reset', authController.requestPasswordReset);

// Protected routes (require authentication)
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getProfile);
router.post('/reset-password', authMiddleware, authController.resetPassword);

// Admin-only: Create officer accounts (rate limited)
router.post('/officers', authMiddleware, requireAdmin, createOfficerLimiter, authController.createOfficer);
router.get('/reset-requests', authMiddleware, requireAdmin, authController.listResetRequests);
router.patch('/reset-requests/:id/approve', authMiddleware, requireAdmin, authController.approvePasswordReset);

// NOTE: Public registration endpoint removed - only admins can create accounts

export default router;
