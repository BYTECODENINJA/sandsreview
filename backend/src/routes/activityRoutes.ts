import { Router } from 'express';
import * as activityController from '../controllers/activityController.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();

router.use(authMiddleware, requireAdmin);
router.get('/', activityController.listActivities);

export default router;
