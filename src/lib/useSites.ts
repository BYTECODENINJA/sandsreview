import { useState, useEffect } from 'react';
import { SandSite } from '../types';
import ApiClient from './apiClient';

export function useSites() {
  const [sites, setSites] = useState<SandSite[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    ApiClient.listSites()
      .then((data: any) => {
        const formattedSites = data.map((site: any) => ({
          id: site.id,
          name: site.name,
          location: site.location,
          condition: (site.condition || 'safe').toLowerCase() as any,
          description: site.description,
          photoUrl: site.photoUrl,
          createdAt: new Date(site.createdAt).getTime(),
        }));
        setSites(formattedSites);
        setLoading(false);
      })
      .catch((err) => {
        console.error('Failed to fetch sites:', err);
        setLoading(false);
      });
  }, []);

  return { sites, loading };
}
