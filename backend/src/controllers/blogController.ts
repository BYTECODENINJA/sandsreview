import { Response } from 'express';
import { asyncHandler, sendSuccess, handleValidationError, HttpStatus } from '../utils/response.js';
import { CreateBlogSchema, UpdateBlogSchema } from '../utils/validators.js';
import { blogService } from '../services/blogService.js';
import { saveUploadedFile } from '../utils/fileUpload.js';
import { AuthRequest } from '../middleware/errors.js';

export const listBlogs = asyncHandler(async (req: AuthRequest, res: Response) => {
  const publishedOnly = req.query.published === 'true';
  const blogs = await blogService.listBlogs(publishedOnly);
  return sendSuccess(res, blogs);
});

export const getBlog = asyncHandler(async (req: AuthRequest, res: Response) => {
  const blog = await blogService.getBlog(req.params.id);
  return sendSuccess(res, blog);
});

export const createBlog = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = CreateBlogSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  let imageUrl = result.data.imageUrl;
  if (req.file) {
    imageUrl = await saveUploadedFile(req.file, 'blogs');
  }

  const blog = await blogService.createBlog({ ...result.data, imageUrl });
  return sendSuccess(res, blog, HttpStatus.CREATED);
});

export const updateBlog = asyncHandler(async (req: AuthRequest, res: Response) => {
  const result = UpdateBlogSchema.safeParse(req.body);
  if (!result.success) return handleValidationError(res, result.error);

  let imageUrl = result.data.imageUrl;
  if (req.file) {
    imageUrl = await saveUploadedFile(req.file, 'blogs');
  }

  const blog = await blogService.updateBlog(req.params.id, { ...result.data, imageUrl });
  return sendSuccess(res, blog);
});

export const deleteBlog = asyncHandler(async (req: AuthRequest, res: Response) => {
  await blogService.deleteBlog(req.params.id);
  return sendSuccess(res, { message: 'Blog deleted successfully' });
});

export const publishBlog = asyncHandler(async (req: AuthRequest, res: Response) => {
  const blog = await blogService.publishBlog(req.params.id);
  return sendSuccess(res, blog);
});
