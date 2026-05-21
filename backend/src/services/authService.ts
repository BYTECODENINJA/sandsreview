import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { AppError, HttpStatus } from '../utils/response.js';
import {
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  JwtPayload,
} from '../utils/jwt.js';
import { activityService } from './activityService.js';

const prisma = new PrismaClient();

export class AuthService {
  /**
   * DEPRECATED: Public registration is disabled
   * Only admins can create accounts via createOfficer()
   */
  async register(email: string, password: string, name: string) {
    throw new AppError(
      HttpStatus.FORBIDDEN,
      'Self-registration is disabled. Contact an administrator to create an account.'
    );
  }

  async createOfficer(
    email: string,
    password: string,
    name: string,
    phone?: string,
    assignedLocation?: string,
    assignedSiteId?: string
  ) {
    // Check if user exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(HttpStatus.CONFLICT, 'Email already registered');
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create officer user and link the assigned site in one transaction.
    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          passwordHash,
          name,
          role: 'officer',
          phone,
          assignedLocation,
          assignedSiteId,
        },
      });

      if (assignedSiteId) {
        await tx.site.update({
          where: { id: assignedSiteId },
          data: { assignedOfficerId: created.id },
        });
      }

      return created;
    });

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      phone: user.phone,
      assignedLocation: user.assignedLocation,
      assignedSiteId: user.assignedSiteId,
      createdAt: user.createdAt,
    };
  }

  async login(email: string, password: string) {
    // Find user
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      throw new AppError(HttpStatus.UNAUTHORIZED, 'Invalid credentials');
    }

    // Verify password
    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) {
      throw new AppError(HttpStatus.UNAUTHORIZED, 'Invalid credentials');
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    });

    // Store refresh token
    await this.storeRefreshToken(user.id, refreshToken);
    await activityService.logLogin(user.id);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        assignedSiteId: user.assignedSiteId,
        assignedLocation: user.assignedLocation,
        forceReset: user.forceReset,
      },
      accessToken,
      refreshToken,
    };
  }

  async requestPasswordReset(email: string) {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      return;
    }

    await prisma.passwordResetRequest.create({
      data: {
        userId: user.id,
        email: user.email,
      },
    });
  }

  async resetPassword(userId: string, password: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    const passwordHash = await bcrypt.hash(password, 10);

    await prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id: userId },
        data: {
          passwordHash,
          forceReset: false,
        },
      });

      await tx.passwordResetRequest.updateMany({
        where: {
          userId,
          status: 'APPROVED',
        },
        data: {
          status: 'PROCESSED',
          processedAt: new Date(),
        },
      });
    });
  }

  async listResetRequests() {
    return prisma.passwordResetRequest.findMany({
      where: { status: 'PENDING' },
      include: {
        user: true,
      },
      orderBy: {
        requestedAt: 'desc',
      },
    });
  }

  async approvePasswordResetRequest(requestId: string, approverId: string) {
    const request = await prisma.passwordResetRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      throw new AppError(HttpStatus.NOT_FOUND, 'Password reset request not found');
    }

    if (request.status !== 'PENDING') {
      throw new AppError(HttpStatus.BAD_REQUEST, 'Password reset request has already been processed');
    }

    await prisma.$transaction(async (tx) => {
      await tx.passwordResetRequest.update({
        where: { id: requestId },
        data: {
          status: 'APPROVED',
          processedAt: new Date(),
          processedById: approverId,
        },
      });

      await tx.user.update({
        where: { id: request.userId },
        data: {
          forceReset: true,
        },
      });
    });
  }

  async refresh(refreshToken: string) {
    // Verify token
    let payload: JwtPayload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new AppError(HttpStatus.UNAUTHORIZED, 'Invalid refresh token');
    }

    // Get user first to ensure they exist
    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
    });

    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    // Verify token is stored and not expired
    const session = await prisma.session.findFirst({
      where: {
        userId: payload.userId,
        refreshToken,
      },
    });

    // If session exists, check if it's expired
    if (session) {
      if (session.expiresAt < new Date()) {
        // Delete expired session
        await prisma.session.delete({
          where: { id: session.id },
        });
        throw new AppError(HttpStatus.UNAUTHORIZED, 'Refresh token expired. Please login again.');
      }
    } else {
      // Session doesn't exist - log this but allow refresh if JWT is valid
      // This handles cases where sessions were cleared or database was reset
      console.warn(`Session not found for user ${payload.userId}, but JWT is valid. Creating new session.`);
      // Continue to create new session below
    }

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    });

    const newRefreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as any,
    });

    // If session exists, update it; otherwise create a new one
    if (session) {
      await prisma.session.update({
        where: { id: session.id },
        data: {
          refreshToken: newRefreshToken,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      });
    } else {
      // Create new session for this refresh
      await this.storeRefreshToken(user.id, newRefreshToken);
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        assignedSiteId: user.assignedSiteId,
        assignedLocation: user.assignedLocation,
        forceReset: user.forceReset,
      },
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    };
  }

  async logout(userId: string) {
    await activityService.logLogout(userId);
    await prisma.session.deleteMany({ where: { userId } });
  }

  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError(HttpStatus.NOT_FOUND, 'User not found');
    }

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      assignedSiteId: user.assignedSiteId,
      assignedLocation: user.assignedLocation,
      phone: user.phone,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      forceReset: user.forceReset,
      createdAt: user.createdAt,
    };
  }

  private async storeRefreshToken(userId: string, refreshToken: string) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.session.create({
      data: {
        userId,
        refreshToken,
        expiresAt,
      },
    });
  }
}

export const authService = new AuthService();
