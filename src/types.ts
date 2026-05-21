export type SiteCondition = 'safe' | 'risky' | 'illegal';
export type SiteStatus = 'ACTIVE' | 'CLOSED' | 'REVIEW';
export type ReportStatus = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED';
export type UserRole = 'admin' | 'officer';

export interface FeedbackResponse {
  id: string;
  authorId: string;
  authorName: string;
  authorRole: UserRole;
  message: string;
  createdAt: number;
}

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  assignedSiteId?: string; // For officers
  assignedLocation?: string;
  phone?: string;
  avatarUrl?: string;
  isActive?: boolean;
  forceReset?: boolean;
  createdAt: number;
}

export interface SandSite {
  id: string;
  name: string;
  location: string;
  status: SiteStatus;
  condition: SiteCondition;
  description: string;
  photoUrl?: string;
  assignedOfficerId?: string | null;
  assignedOfficer?: UserProfile | null;
  dateOpened?: number | null;
  lat?: number | null;
  lng?: number | null;
  createdAt: number;
}

export interface BlogPost {
  id: string;
  title: string;
  excerpt: string;
  content: string;
  slug: string;
  imageUrl: string;
  authorName: string;
  category?: string;
  status: 'DRAFT' | 'PUBLISHED';
  publishedAt?: number;
  createdAt: number;
}

export interface Report {
  id: string;
  userId: string | null;
  userName: string;
  phone?: string;
  subject: string;
  category?: string;
  siteId: string;
  siteName: string;
  issueType: string;
  message: string;
  severity?: string;
  photoUrl?: string;
  status: ReportStatus;
  feedbacks?: FeedbackResponse[];
  responses?: FeedbackResponse[];
  createdAt: number;
}

export interface ContactSubmission {
  id?: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  status?: string;
  createdAt?: number;
}

export interface ActivityLog {
  id: string;
  userId?: string | null;
  userName: string;
  userRole: UserRole;
  action: 'LOGIN' | 'LOGOUT' | 'REPORT_FEEDBACK' | 'SITE_STATUS_UPDATE' | 'SITE_UPDATE' | string;
  entityType?: string | null;
  entityId?: string | null;
  siteId?: string | null;
  siteName?: string | null;
  details?: string | null;
  durationSeconds?: number | null;
  createdAt: number;
}
