import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAdmin } from "@/lib/useAdmin";
import { Label } from "@/components/ui/label";
import { Search, MapPin, CheckCircle2, AlertTriangle, MessageSquare, Tag } from "lucide-react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { motion, AnimatePresence } from "motion/react";

export function AdminManageReports() {
  const { reports, addFeedback, updateReportStatus } = useAdmin();
  const [filter, setFilter] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [sending, setSending] = useState(false);

  const handleSendFeedback = async (reportId: string) => {
    if (!replyMessage.trim()) return;
    setSending(true);
    try {
      await addFeedback(reportId, replyMessage.trim());
      setReplyMessage("");
    } finally {
      setSending(false);
    }
  };

  const filteredReports = reports.filter(r => {
    const matchesFilter = filter === "all" || r.status === filter;
    const matchesSearch = r.siteName.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.issueType.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // Group by issue type for 'faster access'
  const groupedReports = filteredReports.reduce((acc, report) => {
    if (!acc[report.issueType]) acc[report.issueType] = [];
    acc[report.issueType].push(report);
    return acc;
  }, {} as Record<string, typeof reports>);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row gap-4 justify-between">
        <div className="relative max-w-sm w-full">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Search reports or locations..." 
            className="pl-10 rounded-xl"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Tabs defaultValue="all" onValueChange={setFilter}>
          <TabsList className="bg-slate-100/50 backdrop-blur p-1 rounded-xl">
            <TabsTrigger value="all" className="rounded-lg">All Citizens' Reports</TabsTrigger>
            <TabsTrigger value="OPEN" className="rounded-lg text-orange-600">Pending</TabsTrigger>
            <TabsTrigger value="IN_PROGRESS" className="rounded-lg text-blue-600">Investigating</TabsTrigger>
            <TabsTrigger value="RESOLVED" className="rounded-lg text-green-600">Resolved</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      <div className="space-y-8">
        <AnimatePresence>
          {Object.entries(groupedReports).map(([issueType, categoryReports], index) => (
            <motion.div 
              key={issueType}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <h3 className="text-xl font-bold mb-4 flex items-center gap-2 capitalize">
                 <Tag className="w-5 h-5 text-primary"/> {issueType.replace('_', ' ')} Reports ({categoryReports.length})
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {categoryReports.map((report) => (
                  <Card key={report.id} className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-sm hover:shadow-md transition-all group overflow-hidden">
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start mb-4">
                        <Badge 
                           className={`${
                                report.status === "RESOLVED" ? "bg-green-100 text-green-700" :
                                report.status === "IN_PROGRESS" ? "bg-blue-100 text-blue-700" :
                                "bg-orange-100 text-orange-700"
                           } border-none rounded-lg`}
                        >
                          {report.status}
                        </Badge>
                        <span className="text-xs text-muted-foreground font-medium">
                          {new Date(report.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-bold text-lg">{report.subject || "No Subject"}</h4>
                        <Badge variant="outline" className="text-[10px] font-bold text-primary border-primary/20">{report.category}</Badge>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground mb-4">
                        <MapPin className="w-3 h-3"/> {report.siteName || "General Area"} • By {report.userName} {report.phone && `(${report.phone})`}
                      </div>
                      <div className="bg-slate-50 p-4 rounded-2xl mb-4 text-sm text-slate-700 border border-slate-100 italic">
                        "{report.message}"
                      </div>
                      
                      <div className="space-y-3">
                        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Admin Actions</p>
                        <div className="flex items-center gap-2">
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button size="sm" variant="outline" className="w-full rounded-xl text-blue-600 border-blue-200 hover:bg-blue-50 transition-colors">
                                Change Status
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="rounded-xl">
                              <DropdownMenuItem className="cursor-pointer" onClick={() => updateReportStatus(report.id, 'OPEN')}>Mark Pending</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer" onClick={() => updateReportStatus(report.id, 'IN_PROGRESS')}>Mark Investigating</DropdownMenuItem>
                              <DropdownMenuItem className="cursor-pointer" onClick={() => updateReportStatus(report.id, 'RESOLVED')}>Mark Resolved</DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>

                          <Dialog>
                            <DialogTrigger asChild>
                              <Button size="sm" className="w-full rounded-xl flex gap-2 shadow-primary/20 shadow-lg" onClick={() => setReplyMessage("")}>
                                <MessageSquare className="w-4 h-4"/> Reply
                              </Button>
                            </DialogTrigger>
                            <DialogContent className="rounded-3xl max-w-lg">
                              <DialogHeader>
                                <DialogTitle>Feedback to Citizen</DialogTitle>
                              </DialogHeader>
                              <div className="py-4 space-y-4">
                                <div className="bg-slate-50 p-4 rounded-2xl text-sm italic border-l-4 border-slate-300">
                                  " {report.message} "
                                </div>
                                <div className="space-y-2 max-h-48 overflow-y-auto px-1 custom-scrollbar">
                                  {report.feedbacks && report.feedbacks.length > 0 ? (
                                    report.feedbacks.map((f: any) => (
                                      <div key={f.id} className={`p-3 rounded-2xl text-xs flex flex-col gap-1 ${f.authorRole === 'public' ? 'bg-slate-100 self-start' : 'bg-primary/5 border border-primary/10 self-end ml-8'}`}>
                                        <div className="flex justify-between items-center gap-4">
                                          <span className="font-bold text-slate-900 uppercase text-[9px] tracking-wider">{f.authorName} ({f.authorRole})</span>
                                          <span className="text-[9px] text-slate-400">{new Date(f.createdAt).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-slate-700 leading-relaxed font-medium">{f.message}</p>
                                      </div>
                                    ))
                                  ) : (
                                    <p className="text-center py-4 text-slate-400 text-[10px] uppercase font-bold tracking-widest">No previous conversation</p>
                                  )}
                                </div>

                                <div className="space-y-2">
                                  <Label className="text-[10px] font-black uppercase tracking-widest text-slate-500">New Admin Response</Label>
                                  <Textarea 
                                    placeholder="Type your response to the citizen highlighting the action taken..." 
                                    className="h-24 rounded-2xl bg-slate-50 border-none shadow-inner resize-none focus:ring-primary"
                                    value={replyMessage}
                                    onChange={(e) => setReplyMessage(e.target.value)}
                                  />
                                </div>
                              </div>
                              <div className="flex justify-end gap-2">
                                <Button variant="outline" className="rounded-xl" disabled={sending}>Cancel</Button>
                                <Button className="rounded-xl px-6" disabled={sending || !replyMessage.trim()} onClick={() => handleSendFeedback(report.id)}>
                                  {sending ? "Sending..." : "Send Feedback"}
                                </Button>
                              </div>
                            </DialogContent>
                          </Dialog>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </motion.div>
          ))}
          {filteredReports.length === 0 && (
             <div className="text-center py-20 text-muted-foreground">
               No reports match the current filters.
             </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

