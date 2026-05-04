import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import ApiClient from "@/lib/apiClient";
import { SandSite, Report } from "@/types";
import { SITE_STATUSES, SITE_CONDITIONS, REPORT_STATUSES } from "@/constants";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  MapPin,
  Calendar,
  AlertTriangle,
  ArrowLeft,
  MessageSquare,
  Info,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

import { ReportChat } from "@/components/ReportChat";

export function SiteDetails() {
  const { id } = useParams<{ id: string }>();
  const [site, setSite] = useState<SandSite | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedReportId, setExpandedReportId] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;

    const fetchData = async () => {
      try {
        const [siteData, reportsData] = await Promise.all([
          ApiClient.getSite(id),
          ApiClient.listReports(),
        ]);
        setSite(siteData as SandSite);
        setReports(
          (reportsData as Report[])
            .filter((r: Report) => r.siteId === id)
            .sort(
              (a: Report, b: Report) =>
                new Date(b.createdAt).getTime() -
                new Date(a.createdAt).getTime(),
            ),
        );
      } catch (err) {
        console.error("Failed to load site details:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="container mx-auto py-12 px-4 flex justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!site) {
    return (
      <div className="container mx-auto py-12 px-4 text-center">
        <h2 className="text-2xl font-bold mb-4">Site not found</h2>
        <Button asChild>
          <Link to="/dashboard">Back to Sites</Link>
        </Button>
      </div>
    );
  }

  const status = SITE_STATUSES.find((s) => s.value === site.status);
  const condition = SITE_CONDITIONS.find((c) => c.value === site.condition);

  return (
    <div className="container mx-auto py-12 px-4 md:px-8 max-w-6xl">
      <Button variant="ghost" asChild className="mb-8 rounded-full">
        <Link to="/dashboard" className="flex items-center gap-2">
          <ArrowLeft className="h-4 w-4" /> Back to Sites
        </Link>
      </Button>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-6"
          >
            <div className="relative aspect-video rounded-3xl overflow-hidden shadow-2xl">
              <img
                src={
                  ApiClient.getAssetUrl(site.photoUrl) ||
                  `/logos/image${((site.id?.charCodeAt(site.id.length - 1) || 0) % 3) + 1}.jpg`
                }
                alt={site.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-6 right-6 flex gap-3">
                <Badge
                  className={`${status?.color} text-white text-md px-4 py-1.5 rounded-full shadow-xl border-none`}
                >
                  {status?.label}
                </Badge>
                <Badge
                  variant="secondary"
                  className={`${condition?.color} text-white text-md px-4 py-1.5 rounded-full shadow-xl border-none`}
                >
                  {condition?.label}
                </Badge>
              </div>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-4xl font-bold tracking-tight mb-2">
                  {site.name}
                </h1>
                <div className="flex items-center text-muted-foreground gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  <span className="text-lg">{site.location}</span>
                </div>
              </div>
              <Button
                size="lg"
                asChild
                className="rounded-none btn-sand bg-secondary text-white px-8 shadow-lg hover:shadow-secondary/20 h-14 font-black"
              >
                <Link
                  to={`/report/${site.id}`}
                  className="flex items-center gap-2"
                >
                  <MessageSquare className="h-5 w-5" /> Feedback
                </Link>
              </Button>
            </div>

            <div className="prose prose-slate max-w-none">
              <h3 className="text-xl font-bold flex items-center gap-2 mb-4">
                <Info className="h-5 w-5 text-primary" /> Description
              </h3>
              <p className="text-muted-foreground text-lg leading-relaxed">
                {site.description ||
                  "No detailed description available for this site."}
              </p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            <h3 className="text-2xl font-bold flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-primary" /> Community
              Feedback & Reports
            </h3>

            {reports.length === 0 ? (
              <div className="p-12 text-center bg-slate-50 rounded-3xl border-2 border-dashed">
                <p className="text-muted-foreground">
                  No reports have been submitted for this site yet.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {reports.map((report) => {
                  const reportStatus = REPORT_STATUSES.find(
                    (s) => s.value === report.status,
                  );
                  const isExpanded = expandedReportId === report.id;

                  return (
                    <Card
                      key={report.id}
                      className="rounded-3xl border-none shadow-sm bg-slate-50 overflow-hidden"
                    >
                      <CardHeader className="pb-4 flex flex-row items-center justify-between bg-white/50">
                        <div className="space-y-1">
                          <CardTitle className="text-lg font-black tracking-tight uppercase">
                            {report.issueType.replace("_", " ")}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground font-bold uppercase tracking-widest">
                            By {report.userName} •{" "}
                            {new Date(report.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Badge
                          className={`${reportStatus?.color} text-white border-none rounded-full px-4`}
                        >
                          {reportStatus?.label}
                        </Badge>
                      </CardHeader>
                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row gap-6">
                          {report.photoUrl && (
                            <div className="rounded-2xl overflow-hidden w-full md:w-48 h-48 shrink-0 shadow-md">
                              <img
                                src={ApiClient.getAssetUrl(report.photoUrl)}
                                alt="Report evidence"
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                            </div>
                          )}
                          <div className="grow space-y-4">
                            <p className="text-slate-700 leading-relaxed font-medium">
                              {report.message}
                            </p>
                            <Button
                              variant="outline"
                              size="sm"
                              className="rounded-full gap-2 font-bold uppercase tracking-widest text-[10px]"
                              onClick={() =>
                                setExpandedReportId(
                                  isExpanded ? null : report.id,
                                )
                              }
                            >
                              <MessageSquare className="h-3 w-3" />
                              {isExpanded
                                ? "Hide Discussion"
                                : `View Discussion (${report.responses?.length || 0})`}
                            </Button>
                          </div>
                        </div>

                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              className="mt-6 overflow-hidden"
                            >
                              <ReportChat report={report} />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </motion.div>
        </div>

        <div className="space-y-8">
          <Card className="rounded-3xl border-none shadow-lg bg-slate-900 text-white p-6">
            <CardHeader className="px-0 pt-0">
              <CardTitle className="text-xl">Site Statistics</CardTitle>
            </CardHeader>
            <CardContent className="px-0 space-y-6">
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-slate-400">Total Reports</span>
                <span className="text-2xl font-bold">{reports.length}</span>
              </div>
              <div className="flex justify-between items-center pb-4 border-b border-white/10">
                <span className="text-slate-400">Registered On</span>
                <span className="font-medium">
                  {new Date(site.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Risk Level</span>
                <Badge variant="outline" className="border-white/20 text-white">
                  {site.condition.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>

          <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
            <h4 className="font-bold mb-2 flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-primary" /> Environmental
              Note
            </h4>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Sand harvesting can significantly impact local ecosystems. Always
              ensure operations are within legal boundaries and environmental
              guidelines.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
