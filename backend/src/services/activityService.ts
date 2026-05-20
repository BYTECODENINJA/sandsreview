import { PrismaClient } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';

const prisma = new PrismaClient();

type ActivityInput = {
  userId?: string | null;
  userName: string;
  userRole: string;
  action: string;
  entityType?: string | null;
  entityId?: string | null;
  siteId?: string | null;
  siteName?: string | null;
  details?: string | null;
  durationSeconds?: number | null;
};

export class ActivityService {
  async logActivity(data: ActivityInput) {
    if (data.userRole !== 'officer') return null;

    const activity = {
      id: uuidv4(),
      userId: data.userId || null,
      userName: data.userName,
      userRole: data.userRole,
      action: data.action,
      entityType: data.entityType || null,
      entityId: data.entityId || null,
      siteId: data.siteId || null,
      siteName: data.siteName || null,
      details: data.details || null,
      durationSeconds: data.durationSeconds || null,
      createdAt: new Date(),
    };

    await prisma.$executeRaw`
      INSERT INTO ActivityLog (
        id, userId, userName, userRole, action, entityType, entityId,
        siteId, siteName, details, durationSeconds, createdAt
      )
      VALUES (
        ${activity.id}, ${activity.userId}, ${activity.userName}, ${activity.userRole},
        ${activity.action}, ${activity.entityType}, ${activity.entityId}, ${activity.siteId},
        ${activity.siteName}, ${activity.details}, ${activity.durationSeconds}, ${activity.createdAt}
      )
    `;

    return activity;
  }

  async logLogin(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        assignedSites: {
          select: { id: true, name: true },
          take: 1,
        },
      },
    });

    if (!user || user.role !== 'officer') return null;

    const site = user.assignedSiteId
      ? await prisma.site.findUnique({ where: { id: user.assignedSiteId }, select: { id: true, name: true } })
      : user.assignedSites[0];

    return this.logActivity({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGIN',
      entityType: 'AUTH',
      siteId: site?.id || user.assignedSiteId || null,
      siteName: site?.name || user.assignedLocation || null,
      details: 'Officer signed in',
    });
  }

  async logLogout(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        role: true,
        assignedSiteId: true,
        assignedLocation: true,
      },
    });

    if (!user || user.role !== 'officer') return null;

    const loginRows = await prisma.$queryRawUnsafe<Array<{ createdAt: Date }>>(
      'SELECT createdAt FROM ActivityLog WHERE userId = ? AND action = ? ORDER BY createdAt DESC LIMIT 1',
      userId,
      'LOGIN'
    );
    const lastLogin = loginRows[0];

    const site = user.assignedSiteId
      ? await prisma.site.findUnique({ where: { id: user.assignedSiteId }, select: { id: true, name: true } })
      : null;

    const durationSeconds = lastLogin
      ? Math.max(0, Math.round((Date.now() - lastLogin.createdAt.getTime()) / 1000))
      : null;

    return this.logActivity({
      userId: user.id,
      userName: user.name,
      userRole: user.role,
      action: 'LOGOUT',
      entityType: 'AUTH',
      siteId: site?.id || user.assignedSiteId || null,
      siteName: site?.name || user.assignedLocation || null,
      details: 'Officer signed out',
      durationSeconds,
    });
  }

  async listActivities(limit = 100) {
    const safeLimit = Math.min(Math.max(limit, 1), 250);
    return prisma.$queryRawUnsafe(
      'SELECT * FROM ActivityLog WHERE userRole = ? ORDER BY createdAt DESC LIMIT ?',
      'officer',
      safeLimit
    );
  }
}

export const activityService = new ActivityService();
