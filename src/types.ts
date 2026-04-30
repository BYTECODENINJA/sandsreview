export type SiteCondition = 'safe' | 'risky' | 'illegal';
export type SiteStatus = 'active' | 'closed' | 'review';
export type ReportStatus = 'pending' | 'investigating' | 'resolved';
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
