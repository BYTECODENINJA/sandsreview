import { z } from 'zod';

// Auth Schemas
export const RegisterSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export const CreateUserSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().min(1, 'Name is required').max(100, 'Name too long'),
  role: z.enum(['admin', 'officer']).default('officer'),
  phone: z.string().max(50).optional(),
  assignedLocation: z.string().max(255).optional(),
  assignedSiteId: z.string().uuid().optional().nullable(),
});

export const UpdateUserSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  role: z.enum(['admin', 'officer']).optional(),
  phone: z.string().max(50).optional().nullable(),
  assignedLocation: z.string().max(255).optional().nullable(),
  assignedSiteId: z.string().uuid().optional().nullable(),
  isActive: z.boolean().optional(),
});

// Site Schemas
export const CreateSiteSchema = z.object({
  name: z.string().min(1).max(100),
  location: z.string().min(1).max(255),
  condition: z.preprocess((val) => String(val).toUpperCase(), z.enum(['SAFE', 'RISKY', 'ILLEGAL'])).default('SAFE'),
  description: z.string().optional(),
  assignedOfficerId: z.string().uuid().optional(), // Officer to assign to this site
  lat: z.coerce.number().optional().nullable(),
  lng: z.coerce.number().optional().nullable(),
});

export const UpdateSiteSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  location: z.string().min(1).max(255).optional(),
  condition: z.preprocess((val) => val ? String(val).toUpperCase() : undefined, z.enum(['SAFE', 'RISKY', 'ILLEGAL']).optional()),
  description: z.string().optional(),
  assignedOfficerId: z.string().uuid().optional().nullable(), // Can update assigned officer
  lat: z.coerce.number().optional().nullable(),
  lng: z.coerce.number().optional().nullable(),
});

// Report Schemas
export const CreateReportSchema = z.object({
  userName: z.string().min(1).max(100).default('Anonymous'),
  phone: z.string().max(50).optional(),
  subject: z.string().min(1).max(255),
  category: z.string().max(50).optional().default('GENERAL'),
  siteId: z.preprocess((val) => {
    if (!val || typeof val !== 'string') return null;
    // If it's not a valid UUID, treat as no-site
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    return uuidPattern.test(val) ? val : null;
  }, z.string().uuid().nullable().optional()),
  siteName: z.string().max(100).optional().default('General Area'),
  issueType: z.preprocess(
    (val) => val || 'OTHER',
    z.enum(['ILLEGAL_MINING', 'ENVIRONMENTAL_CONCERN', 'UNSAFE_OPERATIONS', 'OTHER'])
  ),
  message: z.string().min(1).max(1000),
});

export const UpdateReportStatusSchema = z.object({
  status: z.enum(['OPEN', 'IN_PROGRESS', 'RESOLVED']),
});

export const AddFeedbackSchema = z.object({
  message: z.string().min(1).max(1000),
});

// Blog Schemas
export const CreateBlogSchema = z.object({
  title: z.string().min(1).max(255),
  excerpt: z.string().min(1),
  content: z.string().min(1),
  authorName: z.string().min(1).max(100).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).default('DRAFT'),
});

export const UpdateBlogSchema = z.object({
  title: z.string().min(1).max(255).optional(),
  excerpt: z.string().min(1).optional(),
  content: z.string().min(1).optional(),
  authorName: z.string().min(1).max(100).optional(),
  status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
});

// Contact Schemas
export const CreateContactSchema = z.object({
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
  email: z.string().email('Invalid email format'),
  phone: z.string().max(50).optional(),
  subject: z.string().min(1).max(255),
  message: z.string().min(1).max(5000),
});

// Export types
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type CreateSiteInput = z.infer<typeof CreateSiteSchema>;
export type UpdateSiteInput = z.infer<typeof UpdateSiteSchema>;
export type CreateReportInput = z.infer<typeof CreateReportSchema>;
export type AddFeedbackInput = z.infer<typeof AddFeedbackSchema>;
export type CreateBlogInput = z.infer<typeof CreateBlogSchema>;
export type UpdateBlogInput = z.infer<typeof UpdateBlogSchema>;
export type CreateContactInput = z.infer<typeof CreateContactSchema>;
