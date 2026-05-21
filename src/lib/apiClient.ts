import { ActivityLog, BlogPost, ContactSubmission, Report, SandSite, UserProfile } from '@/types';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
const ASSET_BASE_URL = API_BASE_URL.replace(/\/api\/?$/, '');

export class ApiClient {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;
  private static refreshPromise: Promise<boolean> | null = null;

  static setTokens(access: string, refresh: string) {
    this.accessToken = access;
    this.refreshToken = refresh;
  }

  static getAccessToken(): string | null {
    return this.accessToken;
  }

  static getAssetUrl(path?: string | null): string {
    if (!path) return '';
    if (/^(https?:|blob:|data:)/i.test(path)) return path;
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `${ASSET_BASE_URL}${normalizedPath}`;
  }

  static clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
    this.refreshPromise = null;
  }

  private static async request<T>(
    method: string,
    path: string,
    body?: any,
    isFormData = false,
    timeout = 10000
  ): Promise<T> {
    const url = `${API_BASE_URL}${path}`;
    const getHeaders = () => ({
      ...(this.accessToken && { Authorization: `Bearer ${this.accessToken}` }),
      ...(body && !isFormData && { 'Content-Type': 'application/json' }),
    } as HeadersInit);

    const options: RequestInit = {
      method,
      headers: getHeaders(),
      ...(body && {
        body: isFormData ? body : JSON.stringify(body),
      }),
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeout);

    try {
      const res = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timeoutId);

      // Try to parse response
      let data: any;
      const contentType = res.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        data = await res.json();
      }

      // Handle 401 - attempt token refresh
      if (res.status === 401 && this.refreshToken) {
        // If already refreshing, wait for it
        if (this.refreshPromise) {
          const success = await this.refreshPromise;
          if (success) {
            // Retry with the new token
            return this.request<T>(method, path, body, isFormData);
          }
        } else {
          // Start the refresh process
          this.refreshPromise = this.refreshAccessToken();
          const refreshed = await this.refreshPromise;
          this.refreshPromise = null;

          if (refreshed) {
            // Retry original request with new token
            return this.request<T>(method, path, body, isFormData);
          }
        }
      }

      if (!res.ok) {
        const errorMessage = data?.error || `HTTP ${res.status}`;
        throw new Error(errorMessage);
      }

      return data.data || data;
    } catch (err: any) {
      console.error(`❌ API Error: ${method} ${path}`, err.message);
      throw err;
    }
  }

  static async get<T>(path: string, timeout?: number): Promise<T> {
    return this.request<T>('GET', path, undefined, false, timeout);
  }

  static async post<T>(path: string, body?: any, isFormData = false, timeout?: number): Promise<T> {
    return this.request<T>('POST', path, body, isFormData, timeout);
  }

  static async patch<T>(path: string, body?: any, isFormData = false, timeout?: number): Promise<T> {
    return this.request<T>('PATCH', path, body, isFormData, timeout);
  }

  static async delete<T>(path: string, timeout?: number): Promise<T> {
    return this.request<T>('DELETE', path, undefined, false, timeout);
  }

  // Auth endpoints
  static async register(email: string, password: string, name: string) {
    const res = await this.post<any>('/auth/register', { email, password, name });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  static async login(email: string, password: string) {
    const res = await this.post<any>('/auth/login', { email, password });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  static async requestPasswordReset(email: string) {
    return this.post<any>('/auth/request-reset', { email });
  }

  static async resetPassword(password: string) {
    return this.post<any>('/auth/reset-password', { password });
  }

  static async logout() {
    await this.post('/auth/logout');
    this.clearTokens();
  }

  static async getProfile(timeout?: number) {
    return this.get<any>('/auth/me', timeout);
  }

  private static async refreshAccessToken() {
    try {
      if (!this.refreshToken) return false;
      const res = await this.post<any>('/auth/refresh', { refreshToken: this.refreshToken });
      
      // Update local storage so session persists after reload
      localStorage.setItem('accessToken', res.accessToken);
      localStorage.setItem('refreshToken', res.refreshToken);
      
      this.setTokens(res.accessToken, res.refreshToken);
      return true;
    } catch {
      this.clearTokens();
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      return false;
    }
  }

  // Sites
  static async listSites() {
    return this.get<SandSite[]>('/sites');
  }

  static async getSite(id: string) {
    return this.get<SandSite>(`/sites/${id}`);
  }

  static async createSite(data: any, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append('photo', photoFile);
      return this.post('/sites', formData, true);
    }
    return this.post('/sites', data);
  }

  static async updateSite(id: string, data: any, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append('photo', photoFile);
      return this.patch(`/sites/${id}`, formData, true);
    }
    return this.patch(`/sites/${id}`, data);
  }

  static async deleteSite(id: string) {
    return this.delete(`/sites/${id}`);
  }

  // Reports
  static async listReports() {
    return this.get<Report[]>('/reports');
  }

  static async getReport(id: string) {
    return this.get<Report>(`/reports/${id}`);
  }

  static async createReport(data: any, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append('photo', photoFile);
      return this.post('/reports', formData, true);
    }
    return this.post('/reports', data);
  }

  static async updateReportStatus(id: string, status: string) {
    return this.patch(`/reports/${id}/status`, { status });
  }

  static async addFeedback(reportId: string, message: string, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      formData.append('message', message);
      formData.append('photo', photoFile);
      return this.post(`/reports/${reportId}/feedback`, formData, true);
    }
    return this.post(`/reports/${reportId}/feedback`, { message });
  }

  static async deleteReport(id: string) {
    return this.delete(`/reports/${id}`);
  }

  // Blogs
  static async listBlogs(published = false) {
    const query = published ? '?published=true' : '';
    return this.get<BlogPost[]>(`/blogs${query}`);
  }

  static async getBlog(id: string) {
    return this.get(`/blogs/${id}`);
  }

  static async listResetRequests() {
    return this.get<any[]>('/auth/reset-requests');
  }

  static async approvePasswordResetRequest(id: string) {
    return this.patch<any>(`/auth/reset-requests/${id}/approve`);
  }

  static async createBlog(data: any, imageFile?: File) {
    if (imageFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append('image', imageFile);
      return this.post('/blogs', formData, true);
    }
    return this.post('/blogs', data);
  }

  static async updateBlog(id: string, data: any, imageFile?: File) {
    if (imageFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          formData.append(key, value as any);
        }
      });
      formData.append('image', imageFile);
      return this.patch(`/blogs/${id}`, formData, true);
    }
    return this.patch(`/blogs/${id}`, data);
  }

  static async publishBlog(id: string) {
    return this.post(`/blogs/${id}/publish`);
  }

  static async deleteBlog(id: string) {
    return this.delete(`/blogs/${id}`);
  }

  // Contacts
  static async createContact(data: any) {
    return this.post('/contacts', data);
  }

  static async listContacts() {
    return this.get<ContactSubmission[]>('/contacts');
  }

  static async getContact(id: string) {
    return this.get<ContactSubmission>(`/contacts/${id}`);
  }

  static async updateContactStatus(id: string, status: string) {
    return this.patch(`/contacts/${id}/status`, { status });
  }

  static async deleteContact(id: string) {
    return this.delete(`/contacts/${id}`);
  }

  // Users (admin)
  static async listUsers() {
    return this.get<UserProfile[]>('/users');
  }

  static async getUser(id: string) {
    return this.get<UserProfile>(`/users/${id}`);
  }

  static async updateUser(id: string, data: any) {
    return this.patch(`/users/${id}`, data);
  }

  static async deleteUser(id: string) {
    return this.delete(`/users/${id}`);
  }

  // Officers (admin)
  static async createOfficer(data: any) {
    return this.post('/auth/officers', data);
  }

  // Activity logs (admin)
  static async listActivities(limit = 100) {
    return this.get<ActivityLog[]>(`/activities?limit=${limit}`);
  }
}

export default ApiClient;
