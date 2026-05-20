import React, { useState } from "react";
import { useAuth } from "@/lib/AuthContext";
import { Report } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ReportChat } from "@/components/ReportChat";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  LayoutDashboard,
  LogOut,
  MapPin,
  MessageSquare,
  Power,
  Search,
} from "lucide-react";
import { useOfficer } from "@/lib/useOfficer";
import ApiClient from "@/lib/apiClient";
import { toast } from "sonner";
import { MakueniLogo } from "@/components/MakueniLogo";

const filters = ["all", "OPEN", "IN_PROGRESS", "RESOLVED"] as const;

function statusLabel(status: Report["status"] | "all") {
  if (status === "OPEN") return "Pending";
  if (status === "IN_PROGRESS") return "Investigating";
  if (status === "RESOLVED") return "Resolved";
  return "All";
}

export function OfficerDashboard() {
  const { profile, logout } = useAuth();
  const { reports, sites, loading, refresh } = useOfficer(profile?.assignedSiteId);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<Report["status"] | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [toggling, setToggling] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const mySite = profile?.assignedSiteId
    ? sites.find((site) => site.id === profile.assignedSiteId)
    : null;

  const filteredReports = reports.filter((report) => {
    const matchesFilter = filter === "all" || report.status === filter;
    const query = searchTerm.toLowerCase();
    const matchesSearch =
      report.siteName.toLowerCase().includes(query) ||
      report.message.toLowerCase().includes(query) ||
      (report.subject || "").toLowerCase().includes(query);
    return matchesFilter && matchesSearch;
  });

  const stats = [
    { title: "Assigned Reports", value: reports.length },
    { title: "Pending", value: reports.filter((r) => r.status === "OPEN").length },
    { title: "Investigating", value: reports.filter((r) => r.status === "IN_PROGRESS").length },
    { title: "Resolved", value: reports.filter((r) => r.status === "RESOLVED").length },
  ];

  const toggleSiteStatus = async () => {
    if (!mySite || toggling) return;
    setToggling(true);
    const newStatus = mySite.status === "ACTIVE" ? "CLOSED" : "ACTIVE";
    try {
      await ApiClient.updateSite(mySite.id, { status: newStatus });
      toast.success(`Site is now ${newStatus}`);
      await refresh();
    } catch {
      toast.error("Failed to update site status");
    } finally {
      setToggling(false);
    }
  };

  if (loading) {
    return (
      <div className="h-screen w-full bg-slate-900 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-slate-900 flex overflow-hidden font-sans">
      <Tabs
        defaultValue="overview"
        onValueChange={setActiveTab}
        className="flex min-h-screen w-full flex-col lg:flex-row"
      >
        <div className="w-full lg:w-[260px] shrink-0 flex flex-col lg:justify-between gap-4 py-4 lg:py-8 px-4 text-white">
          <div>
            <div className="flex items-center gap-3 px-2 lg:px-4 mb-4 lg:mb-10">
              <MakueniLogo size="sm" className="h-8 w-8 text-green-400" />
              <span className="font-bold text-xl tracking-tight text-white leading-none">
                FIELD OFFICE
              </span>
            </div>

            <div className="px-2 lg:px-4 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Navigation
            </div>

            <TabsList className="flex h-auto w-full flex-row lg:flex-col justify-start gap-2 overflow-x-auto bg-transparent p-0 lg:px-2 lg:space-y-2 lg:gap-0">
              <TabsTrigger
                value="overview"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <LayoutDashboard className="h-4 w-4 mr-3" /> Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="reports"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm relative"
              >
                <MessageSquare className="h-4 w-4 mr-3" /> Reports
                {reports.some((report) => report.status === "OPEN") && (
                  <span className="absolute right-4 top-1/2 hidden h-2 w-2 -translate-y-1/2 rounded-full bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.5)] lg:block"></span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="site"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <MapPin className="h-4 w-4 mr-3" /> My Site
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="px-0 lg:px-2">
            <div className="px-2 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Officer Account
            </div>
            <div className="flex items-center gap-3 px-2 p-2 rounded-2xl mb-2">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate text-white">
                  {profile?.name || "Officer"}
                </div>
                <div className="text-[10px] text-slate-400 truncate uppercase mt-0.5 tracking-wider">
                  {mySite?.name || profile?.assignedLocation || "Field officer"}
                </div>
              </div>
            </div>

            <Button
              variant="ghost"
              onClick={logout}
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-2xl h-12"
            >
              <LogOut className="h-4 w-4 mr-3" /> Sign Out
            </Button>
          </div>
        </div>

        <div className="flex-1 bg-slate-50/95 lg:my-3 lg:mr-3 rounded-t-[28px] lg:rounded-[32px] overflow-hidden flex flex-col relative shadow-2xl border border-slate-700/50">
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 pb-10 custom-scrollbar">
            <TabsContent value="overview" className="mt-0 outline-none">
              <div className="space-y-6 animate-in fade-in zoom-in duration-500 mt-3">
                <div className="flex flex-col gap-2 pt-4 sm:pt-6">
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                    Officer Dashboard
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                    {mySite?.name || "Assigned Field Station"}
                  </h1>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                  {stats.map((stat) => (
                    <Card key={stat.title} className="rounded-2xl border-none shadow-sm bg-white/70">
                      <CardContent className="p-5">
                        <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                          {stat.title}
                        </p>
                        <p className="mt-2 text-3xl font-black text-slate-900">{stat.value}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  <SitePanel mySite={mySite} toggling={toggling} onToggle={toggleSiteStatus} />
                  <RecentReports reports={reports.slice(0, 5)} onSelect={(report) => {
                    setSelectedReport(report);
                    setActiveTab("reports");
                  }} />
                </div>
              </div>
            </TabsContent>

            <TabsContent value="reports" className="mt-0 outline-none">
              <div className="grid grid-cols-1 xl:grid-cols-[380px_minmax(0,1fr)] gap-6 mt-3">
                <div className="space-y-4 min-w-0">
                  <div className="relative">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                      placeholder="Search reports"
                      className="pl-11 rounded-2xl border-slate-200 h-12 bg-white"
                      value={searchTerm}
                      onChange={(event) => setSearchTerm(event.target.value)}
                    />
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {filters.map((status) => (
                      <Button
                        key={status}
                        variant={filter === status ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilter(status)}
                        className="rounded-xl whitespace-nowrap"
                      >
                        {statusLabel(status)}
                      </Button>
                    ))}
                  </div>

                  <div className="space-y-3 xl:max-h-[calc(100vh-250px)] overflow-y-auto pr-1 custom-scrollbar">
                    {filteredReports.map((report) => (
                      <ReportListItem
                        key={report.id}
                        report={report}
                        selected={selectedReport?.id === report.id}
                        onClick={() => setSelectedReport(report)}
                      />
                    ))}
                    {filteredReports.length === 0 && (
                      <div className="text-center py-16 bg-white rounded-2xl border border-dashed border-slate-200">
                        <AlertCircle className="w-8 h-8 text-slate-300 mx-auto mb-3" />
                        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">
                          No reports found
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="min-w-0">
                  {selectedReport ? (
                    <ReportDetail report={selectedReport} />
                  ) : (
                    <div className="min-h-[420px] flex flex-col items-center justify-center bg-white rounded-3xl border border-dashed border-slate-200 p-8 text-center shadow-sm">
                      <div className="p-5 bg-slate-50 rounded-2xl mb-5">
                        <MessageSquare className="h-10 w-10 text-slate-300" />
                      </div>
                      <h3 className="text-xl font-black tracking-tight mb-2">Select a report</h3>
                      <p className="text-muted-foreground max-w-xs text-sm">
                        Choose a report to view the details and respond.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="site" className="mt-0 outline-none">
              <div className="mt-3 max-w-3xl">
                <SitePanel mySite={mySite} toggling={toggling} onToggle={toggleSiteStatus} />
              </div>
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}

function SitePanel({
  mySite,
  toggling,
  onToggle,
}: {
  mySite: any;
  toggling: boolean;
  onToggle: () => void;
}) {
  return (
    <Card className="rounded-3xl border-none shadow-sm bg-white/70 overflow-hidden">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
          <MapPin className="h-5 w-5 text-primary" />
          Assigned Site
        </CardTitle>
      </CardHeader>
      <CardContent className="p-5 space-y-5">
        {mySite ? (
          <>
            <div>
              <h2 className="text-2xl font-black tracking-tight text-slate-900">{mySite.name}</h2>
              <p className="mt-1 text-sm text-slate-500">{mySite.location}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="rounded-full bg-slate-900 text-white">{mySite.status}</Badge>
              <Badge variant="outline" className="rounded-full capitalize">
                {mySite.condition}
              </Badge>
            </div>
            <Button
              onClick={onToggle}
              disabled={toggling}
              className={`rounded-2xl h-11 gap-2 ${
                mySite.status === "ACTIVE"
                  ? "bg-red-600 hover:bg-red-700 text-white"
                  : "bg-green-600 hover:bg-green-700 text-white"
              }`}
            >
              <Power className="h-4 w-4" />
              {mySite.status === "ACTIVE" ? "Close Site" : "Activate Site"}
            </Button>
          </>
        ) : (
          <div className="py-12 text-center text-slate-400">
            <MapPin className="mx-auto mb-3 h-8 w-8 opacity-40" />
            <p className="text-xs font-bold uppercase tracking-widest">
              No assigned site
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function RecentReports({
  reports,
  onSelect,
}: {
  reports: Report[];
  onSelect: (report: Report) => void;
}) {
  return (
    <Card className="rounded-3xl border-none shadow-sm bg-white/70 overflow-hidden">
      <CardHeader className="border-b border-slate-100">
        <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
          <Clock className="h-5 w-5 text-primary" />
          Recent Reports
        </CardTitle>
      </CardHeader>
      <CardContent className="p-3">
        {reports.map((report) => (
          <button
            key={report.id}
            type="button"
            onClick={() => onSelect(report)}
            className="w-full rounded-2xl p-4 text-left hover:bg-slate-50 transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-bold text-slate-900 truncate">{report.subject || report.siteName}</p>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{report.message}</p>
              </div>
              <Badge variant="outline" className="rounded-full text-[10px] shrink-0">
                {statusLabel(report.status)}
              </Badge>
            </div>
          </button>
        ))}
        {reports.length === 0 && (
          <div className="py-12 text-center text-slate-400">
            <CheckCircle2 className="mx-auto mb-3 h-8 w-8 opacity-40" />
            <p className="text-xs font-bold uppercase tracking-widest">
              No recent reports
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ReportListItem({
  report,
  selected,
  onClick,
}: {
  report: Report;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <Card
      className={`cursor-pointer rounded-2xl border shadow-sm transition-all ${
        selected ? "border-slate-900 bg-white" : "border-transparent bg-white/80 hover:border-slate-200"
      }`}
      onClick={onClick}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start gap-3 mb-3">
          <Badge
            className={`rounded-full text-[10px] uppercase tracking-widest ${
              report.status === "OPEN"
                ? "bg-orange-100 text-orange-700"
                : report.status === "IN_PROGRESS"
                  ? "bg-blue-100 text-blue-700"
                  : "bg-green-100 text-green-700"
            }`}
          >
            {statusLabel(report.status)}
          </Badge>
          <span className="text-[10px] font-bold text-muted-foreground shrink-0">
            {new Date(report.createdAt).toLocaleDateString()}
          </span>
        </div>
        <h3 className="font-black tracking-tight text-base mb-1 line-clamp-1">
          {report.subject || report.siteName}
        </h3>
        <p className="text-xs text-muted-foreground line-clamp-2">{report.message}</p>
      </CardContent>
    </Card>
  );
}

function ReportDetail({ report }: { report: Report }) {
  return (
    <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white">
      <CardHeader className="bg-slate-50 border-b">
        <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3">
          <div className="min-w-0">
            <CardTitle className="text-xl sm:text-2xl font-black tracking-tight">
              {report.subject || report.siteName}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
              <MapPin className="h-4 w-4 shrink-0" />
              <span className="truncate">
                {report.siteName || "General Feedback"} by {report.userName}
              </span>
            </div>
          </div>
          <Badge className="bg-slate-900 text-white rounded-full px-4 py-1 w-fit">
            {report.category || report.issueType.replace("_", " ").toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 sm:p-6">
        {report.photoUrl && (
          <img
            src={ApiClient.getAssetUrl(report.photoUrl)}
            alt="Report"
            className="w-full max-h-80 object-cover rounded-2xl mb-6 shadow-sm"
            referrerPolicy="no-referrer"
          />
        )}
        <div className="bg-slate-50 p-5 rounded-2xl border mb-6">
          <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">
            Original Report
          </h4>
          <p className="text-sm sm:text-base leading-relaxed">{report.message}</p>
        </div>
        <ReportChat report={report} />
      </CardContent>
    </Card>
  );
}
