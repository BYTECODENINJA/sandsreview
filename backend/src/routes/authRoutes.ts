import { Router } from 'express';
import * as authController from '../controllers/authController.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.post('/register', authController.register);
router.post('/login', authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authMiddleware, authController.logout);
router.get('/me', authMiddleware, authController.getProfile);

// Admin-only: Create officer
router.post('/officers', authMiddleware, requireAdmin, authController.createOfficer);

export default router;
