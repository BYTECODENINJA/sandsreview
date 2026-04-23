import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";
import ApiClient from "@/lib/apiClient";
import { ISSUE_TYPES } from "@/constants";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { toast } from "sonner";
import {
  Camera,
  Upload,
  X,
  Loader2,
  ArrowLeft,
  AlertTriangle,
  ImageIcon,
  SwitchCamera,
  MessageSquare,
  ArrowRight,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { SandSite, Report } from "@/types";

/* ─── Image Upload / Capture Component ─────────────────────────── */

type PhotoState =
  | { kind: "idle" }
  | { kind: "preview"; dataUrl: string; file?: File }
  | { kind: "camera" };

function PhotoInput({
  value,
  onChange,
}: {
  value: string;
  onChange: (url: string) => void;
}) {
  const [photo, setPhoto] = useState<PhotoState>({ kind: "idle" });
  const [cameraFacing, setCameraFacing] = useState<"user" | "environment">(
    "environment",
  );
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  /* ── Camera helpers ── */
  const startCamera = useCallback(async () => {
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: cameraFacing },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setPhoto({ kind: "camera" });
    } catch {
      toast.error("Unable to access camera. Please check permissions.");
    }
  }, [cameraFacing]);

  const stopCamera = useCallback(() => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const capturePhoto = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement("canvas");
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;
    canvas.getContext("2d")?.drawImage(videoRef.current, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.85);
    stopCamera();
    setPhoto({ kind: "preview", dataUrl });
    onChange(dataUrl);
  };

  const flipCamera = async () => {
    const next = cameraFacing === "environment" ? "user" : "environment";
    setCameraFacing(next);
    if (photo.kind === "camera") {
      streamRef.current?.getTracks().forEach((t) => t.stop());
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: next },
        });
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
      } catch {
        toast.error("Could not switch camera.");
      }
    }
  };

  /* ── File upload helper ── */
  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPhoto({ kind: "preview", dataUrl, file });
      onChange(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const clearPhoto = () => {
    stopCamera();
    setPhoto({ kind: "idle" });
    onChange("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  /* ── Drag & drop ── */
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  /* Cleanup on unmount */
  useEffect(() => () => stopCamera(), [stopCamera]);

  /* ── Render ── */
  if (photo.kind === "preview") {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        <img
          src={photo.dataUrl}
          alt="Evidence preview"
          className="w-full object-cover max-h-64"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        <button
          type="button"
          onClick={clearPhoto}
          className="absolute top-3 right-3 bg-white/90 hover:bg-white text-slate-700 rounded-full p-1.5 shadow transition-all"
          aria-label="Remove photo"
        >
          <X className="h-4 w-4" />
        </button>
        <p className="absolute bottom-3 left-3 text-white text-sm font-medium">
          Photo attached ✓
        </p>
      </div>
    );
  }

  if (photo.kind === "camera") {
    return (
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 shadow-sm bg-black">
        {/* Hidden video; shown via ref */}
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="w-full max-h-64 object-cover"
        />
        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between px-4 pb-4 pt-8 bg-gradient-to-t from-black/70 to-transparent">
          <button
            type="button"
            onClick={clearPhoto}
            className="text-white/80 hover:text-white transition-colors"
            aria-label="Cancel camera"
          >
            <X className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={capturePhoto}
            className="w-14 h-14 rounded-full bg-white border-4 border-white/50 hover:scale-105 active:scale-95 transition-transform shadow-xl"
            aria-label="Take photo"
          />
          <button
            type="button"
            onClick={flipCamera}
            className="text-white/80 hover:text-white transition-colors"
            aria-label="Flip camera"
          >
            <SwitchCamera className="h-6 w-6" />
          </button>
        </div>
      </div>
    );
  }

  /* Idle — upload / camera picker */
  return (
    <div
      onDrop={handleDrop}
      onDragOver={(e) => e.preventDefault()}
      className="border-2 border-dashed border-slate-200 hover:border-slate-400 transition-colors rounded-2xl p-6"
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) handleFile(file);
        }}
      />
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center">
          <ImageIcon className="h-6 w-6 text-slate-400" />
        </div>
        <p className="text-sm text-slate-500 text-center">
          Drag & drop a photo, or choose an option below
        </p>
        <div className="flex gap-3 flex-wrap justify-center">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-medium transition-colors"
          >
            <Upload className="h-4 w-4" />
            Upload from device
          </button>
          <button
            type="button"
            onClick={startCamera}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-700 text-white text-sm font-medium transition-colors"
          >
            <Camera className="h-4 w-4" />
            Take a photo
          </button>
        </div>
        <p className="text-xs text-slate-400">JPG, PNG, WEBP — up to 10 MB</p>
      </div>
    </div>
  );
}

/* ─── Main Form ─────────────────────────────────────────────────── */

export function ReportSite() {
  const { id } = useParams<{ id: string }>();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [site, setSite] = useState<SandSite | null>(null);
  const [allSites, setAllSites] = useState<SandSite[]>([]);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState("all");

  const ISSUE_TYPES = [
  { value: "ILLEGAL_MINING", label: "Illegal Mining" },
  { value: "ENVIRONMENTAL_CONCERN", label: "Environmental Damage" }, // Backend uses ENVIRONMENTAL_CONCERN
  { value: "UNSAFE_OPERATIONS", label: "Unsafe Operations" },
  { value: "OTHER", label: "Other Issues" },
];

  const [formData, setFormData] = useState({
    siteId: id || "",
    userName: profile?.name || "",
    phone: "",
    subject: "",
    issueType: "OTHER" as any,
    message: "",
    photoUrl: "",
    category: "GENERAL",
  });

  useEffect(() => {
    // Load sites and existing reports
    const fetchData = async () => {
      try {
        const [sitesData, reportsData] = await Promise.all([
          ApiClient.listSites(),
          ApiClient.listReports()
        ]);
        setAllSites(sitesData);
        setAllReports(reportsData);
        
        if (id) {
          const s = sitesData.find((s: any) => s.id === id);
          if (s) setSite(s);
        }
      } catch (error) {
        console.error("Error fetching data:", error);
      }
    };
    fetchData();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.subject || !formData.message) {
      toast.error("Please fill in required fields");
      return;
    }
    setLoading(true);
    try {
      const photoFile = formData.photoUrl && formData.photoUrl.startsWith("data:") 
        ? dataURLtoFile(formData.photoUrl, "report.jpg") 
        : null;

      await ApiClient.createReport(
        {
          ...formData,
          userName: formData.userName || "Anonymous",
          siteId: formData.siteId || null,           // send null, not empty string
          siteName: formData.siteId                  // will be looked up server-side
            ? allSites.find(s => s.id === formData.siteId)?.name || "Unknown Site"
            : "General Area",
        },
        photoFile,
      );
      toast.success("Feedback submitted. Thank you for your contribution!");
      
      // Clear form except user info
      setFormData(prev => ({
        ...prev,
        subject: "",
        message: "",
        photoUrl: "",
      }));
      
      // Refresh reports
      const reportsData = await ApiClient.listReports();
      setAllReports(reportsData);
    } catch (error) {
      console.error("Failed to submit report:", error);
      toast.error("Failed to submit feedback. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const dataURLtoFile = (dataurl: string, filename: string) => {
    const arr = dataurl.split(",");
    const mime = arr[0].match(/:(.*?);/)?.[1] || "image/jpeg";
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, { type: mime });
  };

  const filteredReports = allReports.filter(r => {
    if (activeTab === "all") return true;
    return r.category?.toLowerCase() === activeTab.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-slate-50/50 py-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Header / Filter Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center bg-white p-2 rounded-3xl border shadow-sm gap-4">
          <div className="flex gap-2">
            {[
              { id: "all", label: "All", count: allReports.length },
              { id: "project", label: "Project", count: allReports.filter(r => r.category === "PROJECT").length },
              { id: "general", label: "General", count: allReports.filter(r => r.category === "GENERAL").length },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2.5 rounded-2xl text-sm font-bold transition-all flex items-center gap-2 ${
                  activeTab === tab.id 
                    ? "bg-sky-100 text-sky-700 shadow-sm ring-1 ring-sky-200" 
                    : "text-slate-500 hover:bg-slate-50"
                }`}
              >
                {tab.label} <span className="opacity-50 text-[10px] bg-slate-200/50 px-1.5 py-0.5 rounded-full">{tab.count}</span>
              </button>
            ))}
          </div>
          <div className="text-xs font-bold text-slate-400 uppercase tracking-widest hidden md:block">
            Makueni County Feedback Portal
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* LEFT: Feed of existing reports */}
          <div className="lg:col-span-7 space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredReports.map((report, idx) => (
                <motion.div
                  key={report.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-white rounded-3xl border border-slate-100 p-6 shadow-sm hover:shadow-md transition-all group"
                >
                  <div className="flex gap-4">
                    <div className="h-10 w-10 rounded-full bg-sky-50 flex items-center justify-center text-sky-600 font-black text-sm border border-sky-100 shrink-0">
                      {report.userName?.[0]?.toUpperCase() || "A"}
                    </div>
                    <div className="flex-grow space-y-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <span className="text-sm font-black text-slate-900">{report.userName}</span>
                          <Badge 
                            className={`rounded-full px-4 py-1 text-[10px] uppercase font-black border-none ${
                              report.status === "RESOLVED" ? "bg-green-100 text-green-700" : 
                              report.status === "IN_PROGRESS" ? "bg-sky-100 text-sky-700" : 
                              "bg-orange-100 text-orange-700"
                            }`}
                          >
                            {report.status}
                          </Badge>
                        <Badge className="bg-amber-100 text-amber-700 border-none rounded-lg text-[10px] font-black uppercase tracking-tighter flex gap-1 items-center">
                          <AlertTriangle className="w-2.5 h-2.5" /> {report.category || "GENERAL"}
                        </Badge>
                        <span className="text-[10px] font-bold text-slate-400 ml-auto uppercase tracking-tighter">
                          {new Date(report.createdAt).toLocaleDateString("en-KE", { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <h4 className="text-base font-black tracking-tight text-slate-800">{report.subject || "No Subject"}</h4>
                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {report.message}
                        </p>
                      </div>

                      {report.photoUrl && (
                        <div className="pt-2">
                          <img 
                            src={ApiClient.getAccessToken() ? `${import.meta.env.VITE_API_BASE_URL}/uploads/reports/${report.photoUrl}` : report.photoUrl} 
                            className="h-32 w-48 object-cover rounded-2xl border" 
                            alt="evidence"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            
            {filteredReports.length === 0 && (
              <div className="text-center py-20 bg-white/50 rounded-3xl border border-dashed border-slate-200">
                <p className="text-slate-400 font-bold text-sm uppercase tracking-widest">No feedback found for this category</p>
              </div>
            )}
          </div>

          {/* RIGHT: Submission Form */}
          <div className="lg:col-span-5 sticky top-8">
            <Card className="rounded-3xl border-none shadow-2xl shadow-sky-900/5 overflow-hidden bg-white">
              <CardHeader className="p-8 pb-4">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 rounded-2xl bg-sky-500 flex items-center justify-center text-white shadow-lg shadow-sky-200">
                    <MessageSquare className="w-5 h-5" />
                  </div>
                  <CardTitle className="text-xl font-black tracking-tighter text-slate-900">
                    Share Your Feedback
                  </CardTitle>
                </div>
                <CardDescription className="text-slate-500 text-sm leading-relaxed font-medium">
                  Share your thoughts on county sand sites or sand mining activities. You may attach a photo or document.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-8 pt-4 space-y-6">
                <form onSubmit={handleSubmit} className="space-y-5">
                  
                  {/* Side-by-side: Name and Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600 uppercase tracking-widest pl-1">Your Name</Label>
                      <Input
                        placeholder="Name (Optional)"
                        value={formData.userName}
                        onChange={e => setFormData({ ...formData, userName: e.target.value })}
                        className="rounded-xl bg-slate-50 border-none h-5 focus:ring-sky-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-bold text-slate-600 uppercase tracking-widest pl-1">Phone / Email</Label>
                      <Input
                        placeholder="Contact (Optional)"
                        value={formData.phone}
                        onChange={e => setFormData({ ...formData, phone: e.target.value })}
                        className="rounded-xl bg-slate-50 border-none h-5 focus:ring-sky-500"
                      />
                    </div>
                  </div>

                  {/* Subject */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-800 uppercase tracking-widest pl-1 flex items-center gap-1">
                      Subject <span className="text-sky-500">*</span>
                    </Label>
                    <Input
                      placeholder="Brief subject"
                      value={formData.subject}
                      onChange={e => setFormData({ ...formData, subject: e.target.value })}
                      className="rounded-xl bg-slate-50 border-none h-6 focus:ring-sky-500 font-bold"
                      required
                    />
                  </div>

                  {/* Message */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-bold text-slate-800 uppercase tracking-widest pl-1 flex items-center gap-1">
                      Message <span className="text-sky-500">*</span>
                    </Label>
                    <Textarea
                      placeholder="Describe your feedback..."
                      className="min-h-[100px] rounded-2xl bg-slate-50 border-none resize-none focus:ring-sky-500 text-slate-700 leading-relaxed"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      required
                    />
                  </div>

                  {/* Specialized Fields (Keeping original site reporting logic) */}
                  <div className="pt-4 border-t border-slate-100 mt-2 space-y-4">
                    <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">Project Details (Optional)</p>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Target Site</Label>
                        <Select
                          onValueChange={(val) => setFormData({ ...formData, siteId: val === 'GENERAL' ? '' : val, category: val && val !== 'GENERAL' ? "PROJECT" : "GENERAL" })}
                          value={formData.siteId}
                        >
                          <SelectTrigger className="h-9 rounded-lg border-slate-200 text-xs">
                            <SelectValue placeholder="Select site" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            <SelectItem value="GENERAL">None (General)</SelectItem>
                            {allSites.map((s) => (
                              <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-[10px] font-bold text-slate-500 uppercase">Issue Category</Label>
                        <Select
                          onValueChange={(val) => setFormData({ ...formData, issueType: val as any })}
                          value={formData.issueType}
                        >
                          <SelectTrigger className="h-9 rounded-lg border-slate-200 text-xs">
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                          <SelectContent className="rounded-xl">
                            {ISSUE_TYPES.map((type) => (
                              <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <Label className="text-[10px] font-bold text-slate-500 uppercase">Evidence Photo</Label>
                      <PhotoInput
                        value={formData.photoUrl}
                        onChange={(url) => setFormData({ ...formData, photoUrl: url })}
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    disabled={loading || !formData.subject || !formData.message}
                    className="w-full h-14 rounded-2xl font-black text-sm uppercase tracking-widest transition-all bg-sky-600 hover:bg-sky-700 text-white shadow-xl shadow-sky-200 hover:shadow-sky-300 disabled:opacity-50"
                  >
                    {loading ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Submitting…
                      </span>
                    ) : (
                      <span className="flex items-center gap-2">
                        Send Feedback <ArrowRight className="w-4 h-4" />
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <div className="mt-4 text-center">
              <button 
                onClick={() => navigate(-1)}
                className="text-xs font-bold text-slate-400 uppercase tracking-widest hover:text-sky-600 transition-colors flex items-center gap-2 mx-auto"
              >
                <ArrowLeft className="w-3 h-3" /> Back to Previous Page
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

