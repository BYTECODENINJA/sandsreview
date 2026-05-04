import { useSites } from "@/lib/useSites";
import ApiClient from "@/lib/apiClient";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE_STATUSES, SITE_CONDITIONS } from "@/constants";
import { MapPin, Calendar, ArrowRight, AlertCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";

export function Dashboard() {
  const { sites, loading } = useSites();

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-12 px-4 md:px-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-12">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2">
            Sand Harvesting Sites
          </h1>
          <p className="text-muted-foreground text-lg font-bold">
            Browse and monitor active sand sites across the county.
          </p>
        </div>
      </div>
      {/* Stats Boxes */}
      <div className="grid grid-cols-2 md:grid-cols-2 gap-3 mb-8">
        <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
          <div>
            <p className="text-xs text-muted-foreground uppercase font-black tracking-widest">
              Active Sites
            </p>
            <p className="text-2xl font-black tracking-tighter">
              {sites.filter((s) => s.status === "ACTIVE").length}
            </p>
          </div>
        </div>
        <div className="bg-white border border-slate-200 rounded-lg p-4 flex items-center gap-3">
          <div>
            <p className="text-xs text-muted-foreground uppercase font-black tracking-widest">
              Closed Sites
            </p>
            <p className="text-2xl font-black tracking-tighter">
              {sites.filter((s) => s.status === "CLOSED").length}
            </p>
          </div>
        </div>
      </div>
      {/* Sites Grid */}
      {sites.length === 0 ? (
        <div className="text-center py-20 bg-slate-50 rounded-3xl border-2 border-dashed">
          <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-xl font-semibold mb-2">No sites found</h3>
          <p className="text-muted-foreground">
            There are currently no sand sites registered in the system.
          </p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {sites.map((site, i) => {
            const status = SITE_STATUSES.find((s) => s.value === site.status);
            const condition = SITE_CONDITIONS.find(
              (c) => c.value === site.condition,
            );

            return (
              <motion.div
                key={site.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="group overflow-hidden border-none shadow-md hover:shadow-xl transition-all rounded-3xl bg-card">
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={
                        ApiClient.getAssetUrl(site.photoUrl) ||
                        `/logos/image${((site.id?.charCodeAt(site.id.length - 1) || 0) % 3) + 1}.jpg`
                      }
                      alt={site.name}
                      className="w-full h-full object-cover transition-transform group-hover:scale-105"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-4 right-4 flex flex-col gap-2">
                      <Badge
                        className={`${status?.color} text-white border-none px-3 py-1 rounded-full shadow-lg`}
                      >
                        {status?.label}
                      </Badge>
                      <Badge
                        variant="secondary"
                        className={`${condition?.color} text-white border-none px-3 py-1 rounded-full shadow-lg`}
                      >
                        {condition?.label}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-2xl group-hover:text-primary transition-colors">
                      {site.name}
                    </CardTitle>
                    <div className="flex items-center text-muted-foreground text-sm gap-1">
                      <MapPin className="h-4 w-4" />
                      {site.location}
                    </div>
                  </CardHeader>
                  <CardContent className="pb-4">
                    <p className="text-muted-foreground line-clamp-2 text-sm leading-relaxed">
                      {site.description ||
                        "No description provided for this site."}
                    </p>
                  </CardContent>
                  <CardFooter className="pt-0 flex justify-between items-center">
                    <div className="flex items-center text-xs text-muted-foreground gap-1">
                      <Calendar className="h-3 w-3" />
                      {new Date(site.createdAt).toLocaleDateString()}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      asChild
                      className="rounded-full btn-sand bg-secondary/10 hover:bg-secondary text-secondary transition-all"
                    >
                      <Link
                        to={`/sites/${site.id}`}
                        className="flex items-center gap-1"
                      >
                        View Details <ArrowRight className="h-4 w-4" />
                      </Link>
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            );
          })}
        </div>
      )}
      {/* Map Section */}
      <div className="mt-16 rounded-3xl overflow-hidden shadow-2xl border-4 border-white relative group">
        <div className="h-[500px] w-full bg-slate-100 relative">
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d510524.3204918714!2d37.38725835!3d-2.0227187!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x18258384f5f58383%3A0x6d6d6d6d6d6d6d6d!2sMakueni%20County%2C%20Kenya!5e0!3m2!1sen!2ske!4v1620000000000!5m2!1sen!2ske"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            className="grayscale hover:grayscale-0 transition-all duration-700"
          ></iframe>
          {/* Mock Markers */}
          {sites.map((site, i) => (
            <div
              key={site.id}
              className="absolute z-20 pointer-events-none"
              style={{
                top: `${30 + ((i * 10) % 40)}%`,
                left: `${20 + ((i * 15) % 60)}%`,
              }}
            >
              <div className="relative group/marker pointer-events-auto cursor-pointer">
                <div
                  className={`h-4 w-4 rounded-full border-2 border-white shadow-lg ${SITE_STATUSES.find((s) => s.value === site.status)?.color.split(" ")[0]}`}
                ></div>
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 opacity-0 group-hover/marker:opacity-100 transition-all whitespace-nowrap bg-slate-900 text-white text-xs font-bold py-1 px-3 rounded-lg shadow-xl">
                  {site.name}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
