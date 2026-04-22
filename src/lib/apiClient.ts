import { toast } from 'sonner';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export class ApiClient {
  private static accessToken: string | null = null;
  private static refreshToken: string | null = null;

  static setTokens(access: string, refresh: string) {
    this.accessToken = access;
    this.refreshToken = refresh;
  }

  static getAccessToken(): string | null {
    return this.accessToken;
  }

  static clearTokens() {
    this.accessToken = null;
    this.refreshToken = null;
  }

  private static async request<T>(
    method: string,
    path: string,
    body?: any,
    isFormData = false
  ): Promise<T> {
    const url = `${API_BASE_URL}${path}`;
    const headers: HeadersInit = {
      ...(this.accessToken && { Authorization: `Bearer ${this.accessToken}` }),
      ...(body && !isFormData && { 'Content-Type': 'application/json' }),
    };

    const options: RequestInit = {
      method,
      headers,
      ...(body && {
        body: isFormData ? body : JSON.stringify(body),
      }),
    };

    try {
      const res = await fetch(url, options);

      // Try to parse response
      let data: any;
      const contentType = res.headers.get('content-type');
      if (contentType?.includes('application/json')) {
        data = await res.json();
      }

      // Handle 401 - attempt token refresh
      if (res.status === 401 && this.refreshToken) {
        const refreshed = await this.refreshAccessToken();
        if (refreshed) {
          // Retry original request with new token
          return this.request<T>(method, path, body, isFormData);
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

  static async get<T>(path: string): Promise<T> {
    return this.request<T>('GET', path);
  }

  static async post<T>(path: string, body?: any, isFormData = false): Promise<T> {
    return this.request<T>('POST', path, body, isFormData);
  }

  static async patch<T>(path: string, body?: any, isFormData = false): Promise<T> {
    return this.request<T>('PATCH', path, body, isFormData);
  }

  static async delete<T>(path: string): Promise<T> {
    return this.request<T>('DELETE', path);
  }

  // Auth endpoints
  static async register(email: string, password: string, name: string) {
    const res = await this.post('/auth/register', { email, password, name });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  static async login(email: string, password: string) {
    const res = await this.post('/auth/login', { email, password });
    this.setTokens(res.accessToken, res.refreshToken);
    return res;
  }

  static async logout() {
    await this.post('/auth/logout');
    this.clearTokens();
  }

  static async getProfile() {
    return this.get('/auth/me');
  }

  private static async refreshAccessToken() {
    try {
      if (!this.refreshToken) return false;
      const res = await this.post('/auth/refresh', { refreshToken: this.refreshToken });
      this.setTokens(res.accessToken, res.refreshToken);
      return true;
    } catch {
      this.clearTokens();
      return false;
    }
  }

  // Sites
  static async listSites() {
    return this.get('/sites');
  }

  static async getSite(id: string) {
    return this.get(`/sites/${id}`);
  }

  static async createSite(data: any, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value as any);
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
        formData.append(key, value as any);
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
    return this.get('/reports');
  }

  static async getReport(id: string) {
    return this.get(`/reports/${id}`);
  }

  static async createReport(data: any, photoFile?: File) {
    if (photoFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value as any);
      });
      formData.append('photo', photoFile);
      return this.post('/reports', formData, true);
    }
    return this.post('/reports', data);
  }

  static async updateReportStatus(id: string, status: string) {
    return this.patch(`/reports/${id}/status`, { status });
  }

  static async addFeedback(reportId: string, message: string) {
    return this.post(`/reports/${reportId}/feedback`, { message });
  }

  static async deleteReport(id: string) {
    return this.delete(`/reports/${id}`);
  }

  // Blogs
  static async listBlogs(published = false) {
    const query = published ? '?published=true' : '';
    return this.get(`/blogs${query}`);
  }

  static async getBlog(id: string) {
    return this.get(`/blogs/${id}`);
  }

  static async createBlog(data: any, imageFile?: File) {
    if (imageFile) {
      const formData = new FormData();
      Object.entries(data).forEach(([key, value]) => {
        formData.append(key, value as any);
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
        formData.append(key, value as any);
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
    return this.get('/contacts');
  }

  static async getContact(id: string) {
    return this.get(`/contacts/${id}`);
  }

  static async updateContactStatus(id: string, status: string) {
    return this.patch(`/contacts/${id}/status`, { status });
  }

  static async deleteContact(id: string) {
    return this.delete(`/contacts/${id}`);
  }

  // Users (admin)
  static async listUsers() {
    return this.get('/users');
  }

  static async getUser(id: string) {
    return this.get(`/users/${id}`);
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
}

export default ApiClient;
