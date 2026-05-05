import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "motion/react";
import { MakueniLogo } from "@/components/MakueniLogo";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Map as MapIcon,
} from "lucide-react";
import { useAdmin } from "@/lib/useAdmin";

// Lazily import map components only when a token is present
let ReactMapGl: any = null;
let MapMarker: any = null;
let NavigationControl: any = null;

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;

if (MAPBOX_TOKEN) {
  // Dynamic import to avoid crashing when no token exists
  import("react-map-gl/mapbox").then((mod) => {
    ReactMapGl = mod.default;
    MapMarker = mod.Marker;
    NavigationControl = mod.NavigationControl;
  });
  import("mapbox-gl/dist/mapbox-gl.css");
}

export function AdminOverview() {
  const { sites, reports } = useAdmin();

  const stats = [
    {
      title: "Total Registered Sites",
      value: sites.length,
      // icon: <MakueniLogo size="sm" className="h-6 w-6" />,
      color: "bg-primary/10",
      textColor: "text-primary",
    },
    {
      title: "Safe Operations",
      value: sites.filter((s) => s.condition === "safe").length,
      // icon: <CheckCircle2 className="h-6 w-6 text-emerald-500" />,
      color: "bg-emerald-100",
      textColor: "text-emerald-500",
    },
    {
      title: "Risky Areas",
      value: sites.filter((s) => s.condition === "risky").length,
      // icon: <AlertTriangle className="h-6 w-6 text-amber-500" />,
      color: "bg-amber-100",
      textColor: "text-amber-500",
    },
    {
      title: "Illegal Activities",
      value: sites.filter((s) => s.condition === "illegal").length,
      // icon: <AlertTriangle className="h-6 w-6 text-red-500" />,
      color: "bg-red-100",
      textColor: "text-red-500",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500 mt-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-all bg-white/50 backdrop-blur-sm">
              <CardContent className="p-6 flex items-center gap-4">
                {/* <div className={`p-4 rounded-xl ${stat.color}`}>
                  {stat.icon}
                </div> */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {stat.title}
                  </p>
                  <p className={`text-3xl font-black ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white/60 backdrop-blur-xl lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" /> Sandsites Distribution
              Map
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[400px] w-full relative">
              <SitesMap sites={sites} token={MAPBOX_TOKEN} />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white/60 backdrop-blur-xl lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" /> Recent Feedback
              Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {reports
                .flatMap((r) => r.feedbacks || [])
                .sort(
                  (a: any, b: any) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
                )
                .slice(0, 10)
                .map((f: any) => (
                  <div
                    key={f.id}
                    className="flex gap-4 p-4 rounded-2xl bg-white/80 border border-slate-100 hover:shadow-md transition-all"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${f.authorRole === "public" ? "bg-orange-100 text-orange-600" : "bg-primary/10 text-primary"}`}
                    >
                      {f.authorName.charAt(0)}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-slate-800">
                          {f.authorName}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {new Date(f.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 italic">
                        "{f.message}"
                      </p>
                      <div className="pt-2 flex items-center gap-2">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter ${f.authorRole === "public" ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-700"}`}
                        >
                          {f.authorRole}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              {reports.flatMap((r) => r.feedbacks || []).length === 0 && (
                <div className="text-center py-20 text-muted-foreground flex flex-col items-center gap-2">
                  <AlertTriangle className="w-8 h-8 opacity-20" />
                  <p className="text-xs font-bold uppercase tracking-widest opacity-50">
                    No recent activity
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

/* ── Map sub-component — renders either Mapbox or a styled fallback ── */
function SitesMap({
  sites,
  token,
}: {
  sites: any[];
  token: string | undefined;
}) {
  const [mapReady, setMapReady] = React.useState(false);
  const [MapComponents, setMapComponents] = React.useState<{
    Map: any;
    Marker: any;
    NavControl: any;
  } | null>(null);

  React.useEffect(() => {
    if (!token) return;
    Promise.all([
      import("react-map-gl/mapbox"),
      import("mapbox-gl/dist/mapbox-gl.css" as any),
    ])
      .then(([mod]) => {
        setMapComponents({
          Map: mod.default,
          Marker: mod.Marker,
          NavControl: mod.NavigationControl,
        });
        setMapReady(true);
      })
      .catch(() => {
        // Map failed to load — show fallback
      });
  }, [token]);

  if (!token) {
    return (
      <div className="h-full w-full bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center justify-center gap-4 text-slate-500">
        <MapIcon className="w-14 h-14 text-slate-300" />
        <p className="text-lg font-semibold">Map not configured</p>
        <p className="text-sm text-center px-8 max-w-md">
          To enable the interactive map, add your Mapbox token to the
          environment file:
          <br />
          <code className="mt-2 inline-block bg-white/70 px-3 py-1 rounded-lg text-slate-700 font-mono text-xs">
            VITE_MAPBOX_TOKEN=pk.your_token_here
          </code>
        </p>
        {/* Static dot map fallback */}
        <div className="mt-4 grid grid-cols-4 gap-3">
          {sites.map((site, i) => (
            <div
              key={site.id || i}
              className="flex items-center gap-2 bg-white/60 px-3 py-2 rounded-xl text-xs shadow-sm"
            >
              <div
                className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                  site.condition === "safe"
                    ? "bg-emerald-500"
                    : site.condition === "risky"
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
              />
              <span className="truncate font-medium text-slate-700">
                {site.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!mapReady || !MapComponents) {
    return (
      <div className="h-full w-full bg-slate-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  const { Map, Marker, NavControl } = MapComponents;

  return (
    <Map
      mapboxAccessToken={token}
      initialViewState={{ longitude: 37.625, latitude: -1.8, zoom: 7 }}
      mapStyle="mapbox://styles/mapbox/light-v11"
      interactive={true}
      style={{ width: "100%", height: "100%" }}
    >
      <NavControl position="bottom-right" />
      {sites.map((site) => {
        // Use saved coordinates, or a deterministic fallback based on ID so markers don't "jitter"
        const seed = site.id
          .split("")
          .reduce((acc, char) => acc + char.charCodeAt(0), 0);
        const lng =
          (site as any).lng ?? 37.625 + ((seed % 100) / 100 - 0.5) * 1.5;
        const lat =
          (site as any).lat ?? -1.8 + ((seed % 100) / 100 - 0.5) * 1.5;
        return (
          <Marker key={site.id} longitude={lng} latitude={lat} anchor="bottom">
            <div className="group relative cursor-pointer">
              <div
                className={`p-2 rounded-full shadow-lg border-2 border-white ${
                  site.condition === "safe"
                    ? "bg-emerald-500"
                    : site.condition === "risky"
                      ? "bg-amber-500"
                      : "bg-red-500"
                }`}
              >
                <MapPin className="h-4 w-4 text-white" />
              </div>
              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max px-3 py-1 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                {site.name} ({site.condition.toUpperCase()})
              </div>
            </div>
          </Marker>
        );
      })}
    </Map>
  );
}
