import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAdmin } from "@/lib/useAdmin";
import ApiClient from "@/lib/apiClient";
import { ReportChat } from "@/components/ReportChat";
import { Report } from "@/types";
import {
  Search,
  MapPin,
  MessageSquare,
  Clock,
  ChevronRight,
  Filter,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function AdminManageReports() {
  const { reports, updateReportStatus, loading } = useAdmin();
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<Report["status"] | "all">("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredReports = reports.filter((r) => {
    const matchesFilter = filter === "all" || r.status === filter;
    const matchesSearch =
      r.siteName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (r.subject && r.subject.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4"></div>
        <p className="text-muted-foreground font-bold uppercase tracking-widest text-xs">
          Loading, Please wait...
        </p>
      </div>
    );
  }

  return (
    <div className="mt-3 h-[calc(100vh-180px)] min-h-[600px] flex gap-4 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* ── Left Side: Report Browser ── */}
      <div className="w-1/3 min-w-[350px] flex flex-col gap-4">
        {/* Browser Header */}
        <div className="space-y-4">
          <div className="relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 group-focus-within:text-primary transition-colors" />
            <Input
              placeholder="Search reports by site or content..."
              className="pl-12 h-14 rounded-2xl border-none bg-white/70 backdrop-blur-xl shadow-sm focus:bg-white transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="flex gap-2 p-1 bg-slate-100/50 backdrop-blur rounded-2xl">
            {(["all", "OPEN", "IN_PROGRESS", "RESOLVED"] as const).map((s) => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`flex-1 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  filter === s
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {s === "OPEN"
                  ? "Pending"
                  : s === "IN_PROGRESS"
                    ? "Progress"
                    : s === "RESOLVED"
                      ? "Resolved"
                      : "All"}
              </button>
            ))}
          </div>
        </div>

        {/* Report List */}
        <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
          {filteredReports.map((report) => (
            <motion.div
              key={report.id}
              layout
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <Card
                className={`group cursor-pointer border-none transition-all duration-300 rounded-3xl overflow-hidden ${
                  selectedReport?.id === report.id
                    ? "bg-white shadow-xl ring-2 ring-primary/20 scale-[1.02] z-10"
                    : "bg-white/40 hover:bg-white/80 shadow-sm"
                }`}
                onClick={() => setSelectedReport(report)}
              >
                <CardContent className="p-5">
                  <div className="flex justify-between items-start mb-3">
                    <Badge
                      className={`rounded-full px-3 py-0.5 text-[9px] font-black tracking-widest border-none ${
                        report.status === "OPEN"
                          ? "bg-orange-100 text-orange-600"
                          : report.status === "IN_PROGRESS"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-green-100 text-green-600"
                      }`}
                    >
                      {report.status}
                    </Badge>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
                      <Clock className="w-3 h-3" />
                      {new Date(report.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <h3 className="font-black text-slate-900 leading-tight mb-1 truncate">
                    {report.subject || report.siteName}
                  </h3>
                  <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed">
                    {report.message}
                  </p>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-100/50">
                    <div className="flex items-center gap-1 text-[10px] uppercase font-black text-primary/70">
                      <MessageSquare className="w-3 h-3" />
                      {(report as any).feedbacks?.length || 0} Comments
                    </div>
                    <ChevronRight
                      className={`w-4 h-4 text-slate-300 transition-transform ${selectedReport?.id === report.id ? "rotate-90 text-primary" : "group-hover:translate-x-1"}`}
                    />
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}

          {filteredReports.length === 0 && (
            <div className="py-20 text-center bg-white/30 rounded-3xl border-2 border-dashed border-slate-200">
              <Filter className="w-10 h-10 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">
                No matches found
              </p>
            </div>
          )}
        </div>
      </div>

      {/* ── Right Side: Report Intelligence ── */}
      <div className="flex-1">
        {selectedReport ? (
          <div className="h-full flex flex-col gap-4 overflow-hidden">
            <Card className="flex-1 flex flex-col rounded-[2.5rem] border-none shadow-2xl bg-white overflow-hidden">
              {/* Intelligent Header */}
              <CardHeader className="p-8 pb-4 bg-slate-50/50 border-b border-slate-100 flex-none">
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Badge
                        variant="outline"
                        className="border-primary/20 text-primary font-black px-3 py-1 bg-white text-[10px] uppercase tracking-widest"
                      >
                        {selectedReport.category ||
                          selectedReport.issueType.replace("_", " ")}
                      </Badge>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Issue Log #{selectedReport.id.slice(0, 8)}
                      </span>
                    </div>
                    <CardTitle className="text-3xl font-black tracking-tighter text-slate-900 uppercase">
                      {selectedReport.subject || "Community Incident Report"}
                    </CardTitle>
                    <div className="flex items-center gap-4 text-sm font-bold text-slate-500">
                      <div className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer">
                        <MapPin className="h-4 w-4" />
                        <span>{selectedReport.siteName}</span>
                      </div>
                      <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                      <span className="text-slate-400">
                        Reporter:{" "}
                        <span className="text-slate-600 font-black">
                          {selectedReport.userName}
                        </span>
                      </span>
                    </div>
                  </div>

                  {/* Admin Fast Actions */}
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col gap-1 p-1 bg-slate-100 rounded-2xl">
                      <p className="text-[8px] font-black uppercase text-slate-400 px-3 pt-1 text-center">
                        Status Control
                      </p>
                      <div className="flex gap-1">
                        <Button
                          size="sm"
                          variant={
                            selectedReport.status === "OPEN"
                              ? "default"
                              : "ghost"
                          }
                          onClick={() =>
                            updateReportStatus(selectedReport.id, "OPEN")
                          }
                          className={`rounded-xl h-8 px-3 text-[9px] font-black uppercase tracking-widest ${selectedReport.status === "OPEN" ? "bg-orange-500 hover:bg-orange-600" : "text-slate-500 hover:bg-white"}`}
                        >
                          Pending
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            selectedReport.status === "IN_PROGRESS"
                              ? "default"
                              : "ghost"
                          }
                          onClick={() =>
                            updateReportStatus(selectedReport.id, "IN_PROGRESS")
                          }
                          className={`rounded-xl h-8 px-3 text-[9px] font-black uppercase tracking-widest ${selectedReport.status === "IN_PROGRESS" ? "bg-blue-600 hover:bg-blue-700" : "text-slate-500 hover:bg-white"}`}
                        >
                          Investigate
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            selectedReport.status === "RESOLVED"
                              ? "default"
                              : "ghost"
                          }
                          onClick={() =>
                            updateReportStatus(selectedReport.id, "RESOLVED")
                          }
                          className={`rounded-xl h-8 px-3 text-[9px] font-black uppercase tracking-widest ${selectedReport.status === "RESOLVED" ? "bg-green-600 hover:bg-green-700" : "text-slate-500 hover:bg-white"}`}
                        >
                          Resolve
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </CardHeader>

              {/* Intelligence Stream */}
              <CardContent className="flex-1 overflow-y-auto p-0 custom-scrollbar relative">
                <div className="p-8 space-y-8">
                  {/* Original Content */}
                  <div className="flex gap-8">
                    {selectedReport.photoUrl && (
                      <div className="w-1/3 flex-none group relative">
                        <img
                          src={ApiClient.getAssetUrl(selectedReport.photoUrl)}
                          alt="Report Evidence"
                          className="w-full h-48 object-cover rounded-[2rem] shadow-lg group-hover:scale-[1.02] transition-transform duration-500"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute inset-0 rounded-[2rem] ring-1 ring-black/5"></div>
                      </div>
                    )}
                    <div className="flex-1 bg-slate-50/80 p-8 rounded-[2.5rem] border border-slate-100 shadow-inner">
                      <p className="text-[10px] font-black uppercase tracking-[0.2em] text-primary mb-4">
                        Original Message
                      </p>
                      <p className="text-xl leading-relaxed text-slate-800 font-medium italic">
                        "{selectedReport.message}"
                      </p>
                    </div>
                  </div>

                  {/* Citizen Communication Channel */}
                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="h-0.5 flex-1 bg-slate-100"></div>
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        Communication Channel
                      </span>
                      <div className="h-0.5 flex-1 bg-slate-100"></div>
                    </div>
                    <ReportChat report={selectedReport} hideAvatars />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-white/40 backdrop-blur-sm rounded-[3rem] border-2 border-dashed border-slate-200 text-center p-12">
            <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center shadow-xl mb-6 animate-bounce duration-[3000ms]">
              <MessageSquare className="h-10 w-10 text-primary" />
            </div>
            <h3 className="text-3xl font-black tracking-tighter text-slate-800 uppercase mb-3">
              Intelligence Hub
            </h3>
            <p className="text-slate-500 max-w-sm text-sm leading-relaxed mx-auto font-medium">
              Select a community report from the explorer to review evidence,
              update field status, and maintain oversight.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
