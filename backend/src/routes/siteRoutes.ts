import { Router } from 'express';
import multer from 'multer';
import * as siteController from '../controllers/siteController.js';
import { authMiddleware, requireAdmin, requireStaff } from '../middleware/auth.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();

// Public
router.get('/', siteController.listSites);
router.get('/:id', siteController.getSite);

// Protected
router.use(authMiddleware);
router.post('/', requireAdmin, upload.single('photo'), siteController.createSite);
router.patch('/:id', requireStaff, upload.single('photo'), siteController.updateSite);
router.delete('/:id', requireAdmin, siteController.deleteSite);

export default router;
