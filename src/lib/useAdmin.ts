import { useState, useEffect, useCallback } from 'react';
import { ActivityLog, SandSite, Report, UserProfile, BlogPost, ContactSubmission } from '../types';
import ApiClient from './apiClient';
import { toast } from 'sonner';

export function useAdmin() {
  const [sites, setSites] = useState<SandSite[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [contacts, setContacts] = useState<ContactSubmission[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAllData = useCallback(async (isPolling = false) => {
    try {
      const [sitesData, reportsData, blogsData, usersData, contactsData, activitiesData] = await Promise.all([
        ApiClient.listSites(),
        ApiClient.listReports(),
        ApiClient.listBlogs(),
        ApiClient.listUsers(),
        ApiClient.listContacts(),
        ApiClient.listActivities(),
      ]);

      setSites(sitesData.map((s: any) => ({
        ...s,
        status: s.status || 'ACTIVE',
        condition: s.condition.toLowerCase(),
        dateOpened: s.dateOpened ? new Date(s.dateOpened).getTime() : null,
        createdAt: new Date(s.createdAt).getTime(),
      })));

      setReports(reportsData.map((r: any) => ({
        ...r,
        status: r.status, // Keep original case (OPEN, etc)
        createdAt: new Date(r.createdAt).getTime(),
      })));

      setBlogs(blogsData.map((b: any) => ({
        ...b,
        createdAt: new Date(b.createdAt).getTime(),
      })));

      setUsers(usersData.map((u: any) => ({
        ...u,
        uid: u.id,
        role: u.role.toLowerCase(),
        isActive: u.isActive ?? true,
        createdAt: new Date(u.createdAt).getTime(),
      })));

      setContacts(contactsData.map((c: any) => ({
        ...c,
        createdAt: new Date(c.createdAt).getTime(),
      })));

      setActivities(activitiesData.map((activity: any) => ({
        ...activity,
        createdAt: new Date(activity.createdAt).getTime(),
      })));

    } catch (err) {
      console.error('Failed to load admin data:', err);
      if (!isPolling) toast.error('Failed to sync with database');
    } finally {
      if (!isPolling) setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAllData();

    // Real-time polling (every 30 seconds)
    const interval = setInterval(() => {
      fetchAllData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchAllData]);

  // ─── Sites ────────────────────────────────────────────────────────────────

  const addSite = async (site: Omit<SandSite, 'id' | 'createdAt'>) => {
    try {
      await ApiClient.createSite(site);
      toast.success('Site added successfully');
      fetchAllData(true);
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
      await fetchAllData(true);
    } catch (error: any) {
      toast.dismiss('site-img-upload');
      toast.error(error.message || 'Failed to register sandsite');
      throw error;
    }
  };

  const updateSite = async (id: string, data: Partial<SandSite>, imageFile?: File | null) => {
    try {
      if (imageFile) {
        toast.loading('Updating site with new image…', { id: 'site-update' });
      }
      await ApiClient.updateSite(id, data, imageFile || undefined);
      if (imageFile) toast.dismiss('site-update');
      toast.success('Site updated successfully');
      await fetchAllData(true);
    } catch (error: any) {
      if (imageFile) toast.dismiss('site-update');
      toast.error(error.message || 'Failed to update site');
    }
  };

  const deleteSite = async (id: string) => {
    try {
      await ApiClient.deleteSite(id);
      toast.success('Site deleted successfully');
      await fetchAllData(true);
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
      fetchAllData(true);
    } catch (error: any) {
      toast.dismiss('blog-img-upload');
      toast.error(error.message || 'Failed to publish article');
    }
  };

  const updateBlog = async (id: string, data: Partial<BlogPost>, imageFile?: File | null) => {
    try {
      if (imageFile) {
        toast.loading('Updating cover image…', { id: 'blog-update' });
      }
      await ApiClient.updateBlog(id, data, imageFile || undefined);
      if (imageFile) toast.dismiss('blog-update');
      toast.success('Article updated');
      fetchAllData(true);
    } catch (error: any) {
      if (imageFile) toast.dismiss('blog-update');
      toast.error(error.message || 'Failed to update article');
    }
  };

  const deleteBlog = async (id: string) => {
    try {
      await ApiClient.deleteBlog(id);
      toast.success('Article deleted');
      setBlogs(prev => prev.filter(b => b.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete article');
    }
  };

  // ─── Reports ──────────────────────────────────────────────────────────────

  const updateReportStatus = async (id: string, status: Report['status']) => {
    try {
      await ApiClient.updateReportStatus(id, status);
      toast.success(`Report marked as ${status}`);
      fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update report');
    }
  };

  const addFeedback = async (reportId: string, message: string) => {
    try {
      await ApiClient.addFeedback(reportId, message);
      toast.success('Feedback sent successfully');
      fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to send feedback');
      throw error;
    }
  };

  // ─── Contacts ─────────────────────────────────────────────────────────────

  const updateContactStatus = async (id: string, status: string) => {
    try {
      await ApiClient.updateContactStatus(id, status);
      toast.success(`Conversation marked as ${status}`);
      fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update conversation');
    }
  };

  const deleteContact = async (id: string) => {
    try {
      await ApiClient.deleteContact(id);
      toast.success('Conversation deleted');
      setContacts(prev => prev.filter(c => c.id !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete conversation');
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
      fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to create officer');
      throw error;
    }
  };

  const deleteOfficer = async (id: string) => {
    try {
      await ApiClient.deleteUser(id);
      toast.success('Officer removed successfully');
      setUsers(prev => prev.filter(u => u.uid !== id));
    } catch (error: any) {
      toast.error(error.message || 'Failed to remove officer');
    }
  };

  const toggleOfficerStatus = async (id: string, currentStatus: boolean) => {
    try {
      await ApiClient.updateUser(id, { isActive: !currentStatus });
      toast.success(`Officer ${currentStatus ? 'deactivated' : 'activated'} successfully`);
      setUsers(prev => prev.map(u => u.uid === id ? { ...u, isActive: !currentStatus } : u));
    } catch (error: any) {
      toast.error(error.message || 'Failed to update officer status');
    }
  };

  const updateOfficerAssignment = async (id: string, assignedSiteId: string | null) => {
    try {
      await ApiClient.updateUser(id, { assignedSiteId });
      toast.success('Officer site assignment updated');
      await fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update officer assignment');
      throw error;
    }
  };

  const updateOfficer = async (id: string, data: any) => {
    try {
      await ApiClient.updateUser(id, data);
      toast.success('Officer updated successfully');
      await fetchAllData(true);
    } catch (error: any) {
      toast.error(error.message || 'Failed to update officer');
      throw error;
    }
  };

  return {
    sites, reports, blogs, users, contacts, activities, loading,
    addSite, addSiteWithImage, updateSite, deleteSite,
    addBlog, updateBlog, deleteBlog,
    updateReportStatus, addFeedback,
    updateContactStatus, deleteContact,
    addOfficer, deleteOfficer, toggleOfficerStatus, updateOfficerAssignment, updateOfficer,
    refresh: () => fetchAllData(true),
  };
}
