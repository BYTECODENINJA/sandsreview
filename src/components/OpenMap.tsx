import React from "react";
import { MapContainer, TileLayer, Marker, useMapEvents, Tooltip } from "react-leaflet";
import L from "leaflet";
import { renderToString } from "react-dom/server";
import { MapPin } from "lucide-react";

interface OpenMapProps {
  sites: any[];
  interactive?: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  selectedLocation?: { lat: number; lng: number } | null;
  height?: string | number;
}

// Click handler component
function MapEvents({ onLocationSelect }: { onLocationSelect?: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      if (onLocationSelect) {
        onLocationSelect(e.latlng.lat, e.latlng.lng);
      }
    },
  });
  return null;
}

// Helper to generate custom HTML marker icons
const createCustomIcon = (condition: string, name: string) => {
  const bgColor =
    condition === "safe"
      ? "bg-emerald-500"
      : condition === "risky"
        ? "bg-amber-500"
        : "bg-red-500";

  const html = renderToString(
    <div className="group relative cursor-pointer flex justify-center items-center">
      <div className={`p-2 rounded-full shadow-lg border-2 border-white ${bgColor}`}>
        <MapPin className="h-4 w-4 text-white" />
      </div>
    </div>
  );

  return L.divIcon({
    html,
    className: "custom-leaflet-icon",
    iconSize: [36, 36],
    iconAnchor: [18, 18],
  });
};

const createSelectedIcon = () => {
  const html = renderToString(
    <div className="relative cursor-pointer flex justify-center items-center">
      <div className="p-2 rounded-full shadow-lg border-2 border-white bg-blue-600 animate-pulse">
        <MapPin className="h-5 w-5 text-white" />
      </div>
    </div>
  );

  return L.divIcon({
    html,
    className: "custom-leaflet-icon",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
  });
};

export function OpenMap({
  sites,
  interactive = true,
  onLocationSelect,
  selectedLocation,
  height = "100%",
}: OpenMapProps) {
  // Default center point (Makueni)
  const defaultCenter: [number, number] = [-1.8, 37.625];
  
  // Try to center on selected location, then first site, then default
  const center = selectedLocation 
    ? [selectedLocation.lat, selectedLocation.lng] as [number, number]
    : sites.length > 0 && sites[0].lat && sites[0].lng
      ? [sites[0].lat, sites[0].lng] as [number, number]
      : defaultCenter;

  return (
    <MapContainer
      center={center}
      zoom={8}
      style={{ height, width: "100%", zIndex: 1 }}
      zoomControl={interactive}
      dragging={interactive}
      scrollWheelZoom={interactive}
      doubleClickZoom={interactive}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />
      
      {interactive && <MapEvents onLocationSelect={onLocationSelect} />}

      {sites.map((site) => {
        // Fallback generator for un-geocoded sites so they spread out slightly around default center
        const seed = site.id
          .split("")
          .reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
        
        const lat = site.lat ?? -1.8 + ((seed % 100) / 100 - 0.5) * 1.5;
        const lng = site.lng ?? 37.625 + ((seed % 100) / 100 - 0.5) * 1.5;

        return (
          <Marker
            key={site.id}
            position={[lat, lng]}
            icon={createCustomIcon(site.condition, site.name)}
          >
            <Tooltip direction="top" offset={[0, -20]} opacity={1}>
              <div className="font-bold text-slate-800">{site.name}</div>
              <div className="text-xs uppercase tracking-wider text-slate-500">
                {site.condition}
              </div>
            </Tooltip>
          </Marker>
        );
      })}

      {selectedLocation && (
        <Marker
          position={[selectedLocation.lat, selectedLocation.lng]}
          icon={createSelectedIcon()}
        />
      )}
    </MapContainer>
  );
}
