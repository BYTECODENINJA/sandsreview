// Simple mockup service for fetching Kenyan Hierarchical Location Data
// The given API key is: keyPub1569gsvndc123kg9sjhg

export interface County {
  id: string;
  name: string;
}

export interface Constituency {
  id: string;
  name: string;
  countyId: string;
}

export interface Ward {
  id: string;
  name: string;
  constituencyId: string;
}

export const locationApi = {
  fetchCounties: async (): Promise<County[]> => {
    // Simulating API call with the provided API key logic
    // const res = await fetch('https://api.example.com/counties', { headers: { 'Authorization': import.meta.env.VITE_LOCATION_API_KEY } });
    
    // Fallback Mock Data
    return [
      { id: "047", name: "Nairobi" },
      { id: "017", name: "Makueni" },
      { id: "016", name: "Machakos" },
    ];
  },
  
  fetchConstituencies: async (countyId: string): Promise<Constituency[]> => {
    // Simulating API call
    const mockConstituencies: Record<string, Constituency[]> = {
      "017": [
        { id: "c1", name: "Kibwezi West", countyId: "017" },
        { id: "c2", name: "Makueni", countyId: "017" },
      ],
      "047": [
        { id: "c3", name: "Westlands", countyId: "047" },
        { id: "c4", name: "Dagoretti", countyId: "047" },
      ]
    };
    return mockConstituencies[countyId] || [];
  },

  fetchWards: async (constituencyId: string): Promise<Ward[]> => {
    const mockWards: Record<string, Ward[]> = {
      "c1": [{ id: "w1", name: "Makindu", constituencyId: "c1" }, { id: "w2", name: "Nguumo", constituencyId: "c1" }],
      "c2": [{ id: "w3", name: "Wote", constituencyId: "c2" }],
    };
    return mockWards[constituencyId] || [];
  }
};
