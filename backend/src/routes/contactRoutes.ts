import { Router } from 'express';
import * as contactController from '../controllers/contactController.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const router = Router();

// Public
router.post('/', contactController.createContact);

// Protected (admin only)
router.use(authMiddleware, requireAdmin);
router.get('/', contactController.listContacts);
router.get('/:id', contactController.getContact);
router.patch('/:id/status', contactController.updateContactStatus);
router.delete('/:id', contactController.deleteContact);

export default router;
