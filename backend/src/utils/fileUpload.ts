import path from 'path';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { AppError, HttpStatus } from '../utils/response.js';

const UPLOAD_DIR = path.join(process.cwd(), 'uploads');
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export async function saveUploadedFile(
  file: Express.Multer.File,
  folder: 'sites' | 'blogs' | 'reports'
): Promise<string> {
  if (!file) {
    throw new AppError(HttpStatus.BAD_REQUEST, 'No file provided');
  }

  if (file.size > MAX_FILE_SIZE) {
    throw new AppError(HttpStatus.BAD_REQUEST, 'File too large (max 5MB)');
  }

  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype)) {
    throw new AppError(HttpStatus.BAD_REQUEST, 'Only JPEG, PNG, and WebP images allowed');
  }

  const folderPath = path.join(UPLOAD_DIR, folder);
  
  try {
    await fs.mkdir(folderPath, { recursive: true });
  } catch (err) {
    throw new AppError(HttpStatus.INTERNAL_SERVER_ERROR, 'Failed to create upload directory');
  }

  const fileName = `${uuidv4()}${path.extname(file.originalname)}`;
  const filePath = path.join(folderPath, fileName);

  try {
    await fs.writeFile(filePath, file.buffer);
  } catch (err) {
    throw new AppError(HttpStatus.INTERNAL_SERVER_ERROR, 'Failed to save file');
  }

  // Return relative URL path
  return `/uploads/${folder}/${fileName}`;
}

export async function deleteUploadedFile(fileUrl: string): Promise<void> {
  if (!fileUrl || !fileUrl.startsWith('/uploads/')) {
    return; // Skip non-local files
  }

  const filePath = path.join(process.cwd(), fileUrl);
  
  try {
    await fs.unlink(filePath);
  } catch (err: any) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to delete file:', err);
    }
  }
}
