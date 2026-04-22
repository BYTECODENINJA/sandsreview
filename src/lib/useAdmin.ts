import { useState, useEffect } from 'react';
import { SandSite, Report, UserProfile, BlogPost } from '../types';
import ApiClient from './apiClient';
import { toast } from 'sonner';

export function useAdmin() {
  const [sites, setSites] = useState<SandSite[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load all admin data
    Promise.all([
      ApiClient.listSites().then((data: any) =>
        data.map((s: any) => ({
          ...s,
          status: s.status.toLowerCase(),
          condition: s.condition.toLowerCase(),
          createdAt: new Date(s.createdAt).getTime(),
        }))
      ),
      ApiClient.listReports().then((data: any) =>
        data.map((r: any) => ({
          ...r,
          status: r.status.toLowerCase(),
          issueType: r.issueType.toLowerCase(),
          createdAt: new Date(r.createdAt).getTime(),
        }))
      ),
      ApiClient.listBlogs().then((data: any) =>
        data.map((b: any) => ({
          ...b,
          createdAt: new Date(b.createdAt).getTime(),
        }))
      ),
      ApiClient.listUsers().then((data: any) =>
        data.map((u: any) => ({
          uid: u.id,
          email: u.email,
          name: u.name,
          role: u.role.toLowerCase(),
          createdAt: new Date(u.createdAt).getTime(),
        }))
      ),
    ])
      .then(([sitesData, reportsData, blogsData, usersData]) => {
        setSites(sitesData);
        setReports(reportsData);
        setBlogs(blogsData);
        setUsers(usersData);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to load admin data:', err);
        setLoading(false);
      });
  }, []);

  // ─── Sites ────────────────────────────────────────────────────────────────

  const addSite = async (site: Omit<SandSite, 'id' | 'createdAt'>) => {
    try {
      await ApiClient.createSite(site);
      toast.success('Site added successfully');
      // Refresh sites
      const data = await ApiClient.listSites();
      setSites(data.map((s: any) => ({
        ...s,
        status: s.status.toLowerCase(),
        condition: s.condition.toLowerCase(),
        createdAt: new Date(s.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to add site');
    }
  };

  const addSiteWithImage = async (
    site: Omit<SandSite, 'id' | 'createdAt'>,
    imageFile?: File | null
  ) => {
    try {
      toast.loading('Uploading image…', { id: 'site-img-upload' });
      await ApiClient.createSite(site, imageFile || undefined);
      toast.dismiss('site-img-upload');
      toast.success('Sandsite registered successfully 🎉');
      // Refresh sites
      const data = await ApiClient.listSites();
      setSites(data.map((s: any) => ({
        ...s,
        status: s.status.toLowerCase(),
        condition: s.condition.toLowerCase(),
        createdAt: new Date(s.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.dismiss('site-img-upload');
      toast.error(error.message || 'Failed to register sandsite');
    }
  };

  const updateSite = async (id: string, data: Partial<SandSite>) => {
    try {
      await ApiClient.updateSite(id, data);
      toast.success('Site updated successfully');
      // Refresh sites
      const updated = await ApiClient.listSites();
      setSites(updated.map((s: any) => ({
        ...s,
        status: s.status.toLowerCase(),
        condition: s.condition.toLowerCase(),
        createdAt: new Date(s.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to update site');
    }
  };

  const deleteSite = async (id: string) => {
    try {
      await ApiClient.deleteSite(id);
      toast.success('Site deleted successfully');
      setSites(sites.filter(s => s.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete site');
    }
  };

  // ─── Blogs ────────────────────────────────────────────────────────────────

  const addBlog = async (
    blog: Omit<BlogPost, 'id' | 'createdAt'>,
    imageFile?: File | null
  ) => {
    try {
      toast.loading('Uploading cover image…', { id: 'blog-img-upload' });
      await ApiClient.createBlog(blog, imageFile || undefined);
      toast.dismiss('blog-img-upload');
      toast.success('Article published 🎉');
      // Refresh blogs
      const data = await ApiClient.listBlogs();
      setBlogs(data.map((b: any) => ({
        ...b,
        createdAt: new Date(b.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.dismiss('blog-img-upload');
      toast.error(error.message || 'Failed to publish article');
    }
  };

  const updateBlog = async (id: string, data: Partial<BlogPost>) => {
    try {
      await ApiClient.updateBlog(id, data);
      toast.success('Article updated');
      // Refresh blogs
      const updated = await ApiClient.listBlogs();
      setBlogs(updated.map((b: any) => ({
        ...b,
        createdAt: new Date(b.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to update article');
    }
  };

  const deleteBlog = async (id: string) => {
    try {
      await ApiClient.deleteBlog(id);
      toast.success('Article deleted');
      setBlogs(blogs.filter(b => b.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete article');
    }
  };

  // ─── Reports ──────────────────────────────────────────────────────────────

  const updateReportStatus = async (id: string, status: Report['status']) => {
    try {
      await ApiClient.updateReportStatus(id, status);
      toast.success(`Report marked as ${status}`);
      // Refresh reports
      const data = await ApiClient.listReports();
      setReports(data.map((r: any) => ({
        ...r,
        status: r.status.toLowerCase(),
        issueType: r.issueType.toLowerCase(),
        createdAt: new Date(r.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to update report');
    }
  };

  // ─── Officers ────────────────────────────────────────────────────────────

  const addOfficer = async (officerData: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    assignedLocation?: string;
    assignedSiteId?: string;
  }) => {
    try {
      await ApiClient.createOfficer(officerData);
      toast.success('Officer created successfully');
      // Refresh users
      const data = await ApiClient.listUsers();
      setUsers(data.map((u: any) => ({
        uid: u.id,
        email: u.email,
        name: u.name,
        role: u.role.toLowerCase(),
        createdAt: new Date(u.createdAt).getTime(),
      })));
    } catch (error: any) {
      toast.error(error.message || 'Failed to create officer');
      throw error;
    }
  };

  return {
    sites, reports, blogs, users, loading,
    addSite, addSiteWithImage, updateSite, deleteSite,
    addBlog, updateBlog, deleteBlog,
    updateReportStatus, addOfficer,
  };
}
