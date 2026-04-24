import { Router } from 'express';
import multer from 'multer';
import * as blogController from '../controllers/blogController.js';
import { authMiddleware, requireAdmin } from '../middleware/auth.js';

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 5 * 1024 * 1024 } });
const router = Router();

// Public
router.get('/', blogController.listBlogs);
router.get('/:id', blogController.getBlog);

// Admin only
router.use(authMiddleware, requireAdmin);
router.post('/', upload.single('image'), blogController.createBlog);
router.patch('/:id', upload.single('image'), blogController.updateBlog);
router.post('/:id/publish', blogController.publishBlog);
router.delete('/:id', blogController.deleteBlog);

export default router;
