import { Router } from 'express';
import multer from 'multer';
import * as reportController from '../controllers/reportController.js';
import { authMiddleware, requireStaff, requireAdmin } from '../middleware/auth.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 15 * 1024 * 1024 } });
const router = Router();

// Public/Protected
router.get('/', reportController.listReports);
router.get('/:id', reportController.getReport);
router.post('/', upload.single('photo'), reportController.createReport);

// Admin only
router.patch('/:id/status', authMiddleware, requireAdmin, reportController.updateReportStatus);

// Staff only (admin/warden)
router.post('/:id/feedback', authMiddleware, upload.single('photo'), reportController.addFeedback);

// Admin only
router.delete('/:id', authMiddleware, requireAdmin, reportController.deleteReport);

export default router;
