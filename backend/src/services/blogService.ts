import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import { deleteUploadedFile } from '../utils/fileUpload.js';
import { CreateBlogInput, UpdateBlogInput } from '../utils/validators.js';

const prisma = new PrismaClient();

// Helper to generate slug from title
function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export class BlogService {
  async listBlogs(publishedOnly = false) {
    const where = publishedOnly ? { status: 'PUBLISHED' } : {};

    return prisma.blog.findMany({
      where,
      orderBy: { publishedAt: { sort: 'desc', nulls: 'last' } },
    });
  }

  async getBlog(id: string) {
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Blog not found');
    }
    return blog;
  }

  async createBlog(data: CreateBlogInput & { imageUrl?: string }) {
    // Generate slug from title
    const slug = generateSlug(data.title);
    
    // Check if slug already exists
    const existing = await prisma.blog.findUnique({ where: { slug } });
    if (existing) {
      throw new AppError(HttpStatus.CONFLICT, 'Blog with similar title already exists');
    }

    const status = (data.status as 'DRAFT' | 'PUBLISHED') || 'DRAFT';

    return prisma.blog.create({
      data: {
        title: data.title,
        excerpt: data.excerpt,
        content: data.content,
        imageUrl: data.imageUrl,
        authorName: data.authorName || 'Admin',
        slug,
        status,
        publishedAt: status === 'PUBLISHED' ? new Date() : null,
      },
    });
  }

  async updateBlog(id: string, data: UpdateBlogInput & { imageUrl?: string }) {
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Blog not found');
    }

    // Delete old image if new one provided
    if (data.imageUrl && blog.imageUrl) {
      await deleteUploadedFile(blog.imageUrl);
    }

    const updateData: any = { ...data };
    
    // If title changed, update slug
    if (data.title && data.title !== blog.title) {
      updateData.slug = generateSlug(data.title);
      
      // Check if new slug exists
      const existingSlug = await prisma.blog.findUnique({ where: { slug: updateData.slug } });
      if (existingSlug && existingSlug.id !== id) {
        throw new AppError(HttpStatus.CONFLICT, 'Blog with similar title already exists');
      }
    }

    // Handle publishing date
    if (data.status === 'PUBLISHED' && blog.status !== 'PUBLISHED') {
      updateData.publishedAt = new Date();
    }

    return prisma.blog.update({ where: { id }, data: updateData });
  }

  async deleteBlog(id: string) {
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Blog not found');
    }

    if (blog.imageUrl) {
      await deleteUploadedFile(blog.imageUrl);
    }

    await prisma.blog.delete({ where: { id } });
  }

  async publishBlog(id: string) {
    const blog = await prisma.blog.findUnique({ where: { id } });
    if (!blog) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Blog not found');
    }

    return prisma.blog.update({
      where: { id },
      data: {
        status: 'PUBLISHED',
        publishedAt: new Date(),
      },
    });
  }
}

export const blogService = new BlogService();
