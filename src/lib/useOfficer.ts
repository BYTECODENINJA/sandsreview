import { useState, useEffect, useCallback } from 'react';
import { Report, SandSite } from '../types';
import ApiClient from './apiClient';
import { toast } from 'sonner';

export function useOfficer(assignedSiteId?: string) {
  const [reports, setReports] = useState<Report[]>([]);
  const [sites, setSites] = useState<SandSite[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async (isPolling = false) => {
    try {
      const [sitesData, reportsData] = await Promise.all([
        ApiClient.listSites(),
        ApiClient.listReports(),
      ]);
      setSites(sitesData.map((s: any) => ({
        ...s,
        condition: (s.condition || 'safe').toLowerCase(),
        createdAt: new Date(s.createdAt).getTime(),
      })));

      const allReports = reportsData.map((r: any) => ({
        ...r,
        createdAt: new Date(r.createdAt).getTime(),
      }));

      let filtered = allReports;
      if (assignedSiteId) {
        filtered = allReports.filter(
          (r: Report) => r.siteId === assignedSiteId,
        );
      }
      
      const sorted = filtered.sort(
        (a: Report, b: Report) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );

      setReports(sorted);
    } catch (error) {
      console.error("Failed to load officer data:", error);
      if (!isPolling) toast.error("Failed to sync reports");
    } finally {
      if (!isPolling) setLoading(false);
    }
  }, [assignedSiteId]);

  useEffect(() => {
    fetchData();

    // Poll every 30 seconds
    const interval = setInterval(() => {
      fetchData(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [fetchData]);

  return {
    reports,
    sites,
    loading,
    refresh: () => fetchData(true)
  };
}
