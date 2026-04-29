import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import { deleteUploadedFile } from '../utils/fileUpload.js';
import { CreateReportInput, AddFeedbackInput } from '../utils/validators.js';

const prisma = new PrismaClient();

export class ReportService {
  async listReports(userId?: string, role?: string) {
    const where: any = {};

    // Officers see all reports; Others see only their own if needed
    if (role === 'officer' && userId) {
      // where.userId = userId; // Optional: restrict to assigned site?
    }

    return prisma.report.findMany({
      where,
      include: { feedbacks: { orderBy: { createdAt: 'desc' } } },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getReport(id: string) {
    const report = await prisma.report.findUnique({
      where: { id },
      include: { feedbacks: { orderBy: { createdAt: 'desc' } } },
    });

    if (!report) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Report not found');
    }

    return report;
  }

  async createReport(data: CreateReportInput & { userId?: string | null; photoUrl?: string }) {
    return prisma.report.create({
      data: {
        ...data,
        severity: data.severity || 'MEDIUM', // Ensure severity has a default if not provided
      }
    });
  }

  async updateReportStatus(id: string, status: string) {
    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Report not found');
    }

    return prisma.report.update({
      where: { id },
      data: { status },
      include: { feedbacks: true },
    });
  }

  async addFeedback(reportId: string, authorId: string, authorName: string, authorRole: string, message: string) {
    const report = await prisma.report.findUnique({ where: { id: reportId } });
    if (!report) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Report not found');
    }

    return prisma.feedback.create({
      data: {
        reportId,
        authorId,
        authorName,
        authorRole: authorRole as any,
        message,
      },
    });
  }

  async deleteReport(id: string) {
    const report = await prisma.report.findUnique({ where: { id } });
    if (!report) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Report not found');
    }

    if (report.photoUrl) {
      await deleteUploadedFile(report.photoUrl);
    }

    await prisma.report.delete({ where: { id } });
  }
}

export const reportService = new ReportService();
