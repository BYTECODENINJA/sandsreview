import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { AppError, HttpStatus } from '../utils/response.js';

const prisma = new PrismaClient();

export class UserService {
  async listUsers() {
    return prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        assignedLocation: true,
        avatarUrl: true,
        assignedSiteId: true,
        isActive: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getUser(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        assignedLocation: true,
        avatarUrl: true,
        assignedSiteId: true,
        isActive: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    return user;
  }

  async createUser(data: any) {
    const existing = await prisma.user.findUnique({ where: { email: data.email } });
    if (existing) {
      throw new AppError(HttpStatus.CONFLICT, 'Email already registered');
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const { password, ...userData } = data;

    return prisma.user.create({
      data: {
        ...userData,
        passwordHash,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        phone: true,
        assignedLocation: true,
        avatarUrl: true,
        assignedSiteId: true,
        isActive: true,
        createdAt: true,
      },
    });
  }

  async updateUser(id: string, data: any) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    const updateData = { ...data };
    if (updateData.password) {
      updateData.passwordHash = await bcrypt.hash(updateData.password, 10);
      delete updateData.password;
    }

    const updated = await prisma.$transaction(async (tx) => {
      if (Object.prototype.hasOwnProperty.call(updateData, 'assignedSiteId')) {
        await tx.site.updateMany({
          where: { assignedOfficerId: id },
          data: { assignedOfficerId: null },
        });

        if (updateData.assignedSiteId) {
          await tx.site.update({
            where: { id: updateData.assignedSiteId },
            data: { assignedOfficerId: id },
          });
        }
      }

      return tx.user.update({
        where: { id },
        data: updateData,
        select: {
          id: true,
          email: true,
          name: true,
          role: true,
          phone: true,
          assignedLocation: true,
          avatarUrl: true,
          assignedSiteId: true,
          isActive: true,
          createdAt: true,
        },
      });
    });

    return updated;
  }

  async deleteUser(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    await prisma.$transaction(async (tx) => {
      // Set relations to null to preserve data but detach from user
      await tx.site.updateMany({
        where: { assignedOfficerId: id },
        data: { assignedOfficerId: null },
      });
      await tx.report.updateMany({
        where: { userId: id },
        data: { userId: null },
      });
      await tx.feedback.updateMany({
        where: { authorId: id },
        data: { authorId: null },
      });
      
      // Sessions are now handled by onDelete: Cascade in schema
      await tx.user.delete({ where: { id } });
    });
  }
}

export const userService = new UserService();
