import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Report, SandSite } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReportChat } from "@/components/ReportChat";
import {
  MessageSquare,
  MapPin,
  Search,
  LogOut,
  Power,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { motion } from "motion/react";
import { useOfficer } from "@/lib/useOfficer";
import ApiClient from "@/lib/apiClient";
import { toast } from "sonner";

export function OfficerDashboard() {
  const { profile, logout } = useAuth();
  const { reports, sites, loading, refresh } = useOfficer(profile?.assignedSiteId);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<Report["status"] | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [toggling, setToggling] = useState(false);

  const mySite = profile?.assignedSiteId ? sites.find(s => s.id === profile.assignedSiteId) : null;

  const toggleSiteStatus = async () => {
    if (!mySite || toggling) return;
    setToggling(true);
    const newStatus = mySite.status === 'ACTIVE' ? 'CLOSED' : 'ACTIVE';
    try {
      await ApiClient.updateSite(mySite.id, { status: newStatus });
      toast.success(`Site is now ${newStatus}`);
      await refresh();
    } catch (error) {
      toast.error("Failed to update site status");
    } finally {
      setToggling(false);
    }
  };

  const filteredReports = reports.filter((r) => {
    const matchesFilter = filter === "all" || r.status === filter;
    const matchesSearch =
      r.siteName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.message.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="container mx-auto py-24 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
        <p className="text-muted-foreground font-bold uppercase tracking-widest">
          Loading Reports...
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/30">
      <div className="container mx-auto py-12 px-4 md:px-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-12 bg-white p-8 md:px-10 rounded-[2.5rem] shadow-sm border border-slate-100">
        <div>
          <h1 className="text-4xl font-black tracking-tighter mb-2 uppercase text-makueni-blue">
            Staff Field Station
          </h1>
          <div className="flex flex-wrap items-center gap-4">
            <p className="text-muted-foreground">
              {profile?.assignedSiteId
                ? `Monitoring conservation efforts at: ${sites.find((s) => s.id === profile.assignedSiteId)?.name || "Assigned Site"}`
                : "Overseeing regional conservation reports and community oversight."}
            </p>
            {mySite && (
              <Button
                variant={mySite.status === 'ACTIVE' ? "outline" : "default"}
                size="sm"
                onClick={toggleSiteStatus}
                disabled={toggling}
                className={`rounded-full h-8 px-4 text-[10px] font-black uppercase tracking-widest gap-2 transition-all ${
                  mySite.status === 'ACTIVE' 
                    ? "border-green-200 text-green-600 hover:bg-green-50" 
                    : "bg-red-600 hover:bg-red-700 text-white shadow-lg shadow-red-200"
                }`}
              >
                <Power className="w-3 h-3" />
                {mySite.status === 'ACTIVE' ? "Site Active" : "Site Closed"}
              </Button>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex gap-2">
            <Badge
              variant="outline"
              className="px-4 py-2 rounded-full bg-white shadow-sm border-primary/20"
            >
              {reports.filter((r) => r.status === "OPEN").length} Pending
            </Badge>
            <Badge
              variant="outline"
              className="px-4 py-2 rounded-full bg-white shadow-sm border-accent/20"
            >
              {reports.filter((r) => r.status === "IN_PROGRESS").length}{" "}
              Investigating
            </Badge>
          </div>
          <Button
            variant="outline"
            onClick={logout}
            className="rounded-xl border-2 border-slate-900 font-black flex gap-2 h-12 px-6"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Reports List */}
        <div className="lg:col-span-1 space-y-6">
          <div className="flex flex-col gap-4">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <Input
                placeholder="Search reports..."
                className="pl-12 rounded-full border-2 border-slate-100 shadow-none h-14 bg-white text-base focus-visible:ring-primary/20"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {(["all", "OPEN", "IN_PROGRESS", "RESOLVED"] as const).map(
                (s) => (
                  <Button
                    key={s}
                    variant={filter === s ? "default" : "outline"}
                    size="sm"
                    onClick={() => setFilter(s)}
                    className={`rounded-full px-4 capitalize ${filter === s ? "bg-secondary text-white" : ""}`}
                  >
                    {s === "OPEN" ? "Pending" : s === "IN_PROGRESS" ? "Investigating" : s === "RESOLVED" ? "Resolved" : "All"}
                  </Button>
                ),
              )}
            </div>
          </div>

          <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
            {filteredReports.map((report) => (
              <motion.div
                key={report.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Card
                  className={`cursor-pointer transition-all border-2 shadow-sm hover:shadow-md rounded-[2rem] overflow-hidden ${
                    selectedReport?.id === report.id
                      ? "border-primary bg-primary/5"
                      : "border-transparent bg-white hover:border-slate-200"
                  }`}
                  onClick={() => setSelectedReport(report)}
                >
                  <CardContent className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <Badge
                        className={`rounded-full text-[10px] uppercase tracking-widest ${
                          report.status === "OPEN"
                            ? "bg-orange-100 text-orange-600"
                            : report.status === "IN_PROGRESS"
                              ? "bg-blue-100 text-blue-600"
                              : "bg-green-100 text-green-600"
                        }`}
                      >
                        {report.status}
                      </Badge>
                      <span className="text-[10px] font-bold text-muted-foreground">
                        {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <h3 className="font-black tracking-tight text-lg mb-1 line-clamp-1">
                      {report.subject || report.siteName}
                    </h3>
                    <div className="flex gap-2 mb-2">
                      <Badge variant="outline" className="text-[9px] h-4 font-bold border-primary/20 text-primary uppercase">{report.category}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground line-clamp-2 mb-4">
                      {report.message}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-muted-foreground">
                        <MessageSquare className="h-3 w-3" />
                        Responses
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-bold uppercase text-primary">
                        View Chat
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
            {filteredReports.length === 0 && (
              <div className="text-center py-16 bg-white rounded-[2rem] border-2 border-dashed border-slate-200">
                <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                <p className="text-slate-400 font-black uppercase tracking-widest text-xs">
                  No reports found
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Chat Area */}
        <div className="lg:col-span-2">
          {selectedReport ? (
            <div className="space-y-6">
              <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
                <CardHeader className="bg-primary/5 border-b">
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle className="text-2xl font-black tracking-tighter uppercase">
                        {selectedReport.subject || selectedReport.siteName}
                      </CardTitle>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                        <MapPin className="h-4 w-4" />
                        <span>{selectedReport.siteName || "General Feedback"} • Reported by {selectedReport.userName}</span>
                      </div>
                    </div>
                    <Badge className="bg-secondary text-white rounded-full px-4 py-1">
                      {selectedReport.category || selectedReport.issueType.replace("_", " ").toUpperCase()}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="p-6">
                  {selectedReport.photoUrl && (
                    <img
                      src={ApiClient.getAssetUrl(selectedReport.photoUrl)}
                      alt="Report"
                      className="w-full h-64 object-cover rounded-2xl mb-6 shadow-md"
                      referrerPolicy="no-referrer"
                    />
                  )}
                  <div className="bg-slate-50 p-6 rounded-2xl border mb-8">
                    <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">
                      Original Report
                    </h4>
                    <p className="text-lg leading-relaxed">
                      {selectedReport.message}
                    </p>
                  </div>

                  <ReportChat report={selectedReport} />
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-white rounded-[3rem] border-2 border-dashed border-slate-200 p-12 text-center shadow-sm">
              <div className="p-8 bg-slate-50 rounded-full mb-6">
                <MessageSquare className="h-12 w-12 text-slate-300" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase mb-2">
                Select a Report
              </h3>
              <p className="text-muted-foreground max-w-xs">
                Choose a report from the list to view details and respond to the
                citizen.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
    </div>
  );
}
