import React, { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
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
  Shield,
  Clock,
  CheckCircle2,
  LayoutGrid,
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
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [allSites, setAllSites] = useState<SandSite[]>([]);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState("all");

  const ISSUE_TYPES_LIST = [
    { value: "ILLEGAL_MINING", label: "Illegal Mining" },
    { value: "ENVIRONMENTAL_CONCERN", label: "Environmental Damage" },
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
    const fetchData = async () => {
      try {
        const [sitesData, reportsData] = await Promise.all([
          ApiClient.listSites(),
          ApiClient.listReports(),
        ]);
        setAllSites(sitesData);
        setAllReports(reportsData);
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
      const photoFile =
        formData.photoUrl && formData.photoUrl.startsWith("data:")
          ? dataURLtoFile(formData.photoUrl, "report.jpg")
          : null;

      await ApiClient.createReport(
        {
          ...formData,
          userName: formData.userName || "Anonymous",
          siteId:
            formData.siteId === "GENERAL" || !formData.siteId
              ? null
              : formData.siteId,
          siteName:
            formData.siteId && formData.siteId !== "GENERAL"
              ? allSites.find((s) => s.id === formData.siteId)?.name ||
                "Unknown Site"
              : "General Area",
        },
        photoFile || undefined,
      );
      toast.success("Feedback submitted. Thank you!");

      setFormData((prev) => ({
        ...prev,
        subject: "",
        message: "",
        photoUrl: "",
      }));

      const reportsData = await ApiClient.listReports();
      setAllReports(reportsData);
    } catch (error) {
      console.error("Failed to submit report:", error);
      toast.error("Failed to submit feedback.");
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

  const filteredReports = allReports.filter((r) => {
    if (activeTab === "all") return true;
    return r.category?.toLowerCase() === activeTab.toLowerCase();
  });

  return (
    <div className="min-h-screen bg-slate-50/50 py-12 px-4 md:px-8">
      <div className=" mx-auto space-y-8">
        {/* Header & Filter */}
        <div className="flex flex-col md:flex-row justify-between items-center gap-6 bg-white p-3 rounded-[2rem] border border-slate-100 shadow-sm">
          <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl">
            {[
              { id: "all", label: "All Feedback", count: allReports.length },
              {
                id: "SITE",
                label: "Site Reports",
                count: (allReports || []).filter((r) => r.category === "SITE")
                  .length,
              },
              {
                id: "general",
                label: "General Inquiries",
                count: (allReports || []).filter(
                  (r) => r.category === "GENERAL",
                ).length,
              },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`px-6 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest transition-all flex items-center gap-3 ${
                  activeTab === tab.id
                    ? "bg-white text-makueni-blue shadow-sm ring-1 ring-slate-200"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                {tab.label}{" "}
                <span className="opacity-40 text-[9px] bg-slate-200/50 px-2 py-0.5 rounded-full">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
          <div className="text-[10px] font-black text-slate-300 uppercase tracking-[0.3em] pr-6">
            Makueni Sand Authority Public Oversight Portal
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* LEFT: Feed of existing reports */}
          <div className="lg:col-span-7 space-y-6 max-h-[calc(100vh-200px)] overflow-y-auto pr-6 custom-scrollbar">
            <AnimatePresence mode="popLayout">
              {filteredReports.map((report, idx) => {
                const reportSite = report.siteId
                  ? allSites.find((s) => s.id === report.siteId)
                  : null;
                const feedbacks = report.feedbacks || [];
                const hasOfficialResponse = feedbacks.some(
                  (f: any) =>
                    f.authorRole === "admin" || f.authorRole === "officer",
                );
                const officialResponses = feedbacks.filter(
                  (f: any) =>
                    f.authorRole === "admin" || f.authorRole === "officer",
                );

                return (
                  <motion.div
                    key={report.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden"
                  >
                    <div className="p-10 space-y-8">
                      {/* 1. Header: Avatar, Name, Badges */}
                      <div className="flex items-start gap-5">
                        <div className="w-14 h-14 rounded-full bg-slate-50 flex items-center justify-center text-slate-400 font-black text-xl shadow-inner border border-slate-100 shrink-0">
                          {report.userName
                            ? report.userName.charAt(0).toUpperCase()
                            : "A"}
                        </div>
                        <div className="flex-grow">
                          <div className="flex items-center gap-3 mb-1">
                            <h3 className="text-lg font-black text-slate-900 tracking-tight">
                              {report.userName}
                            </h3>
                            {hasOfficialResponse && (
                              <div className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-green-100">
                                <CheckCircle2 className="w-3 h-3" /> Responded
                              </div>
                            )}
                            <div className="px-3 py-1 bg-makueni-blue/10 text-makueni-blue rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5 border border-makueni-blue/20">
                              <LayoutGrid className="w-3 h-3" />{" "}
                              {report.category || "SITE"}
                            </div>
                          </div>
                          <div className="flex items-center gap-2 text-slate-400 text-[11px] font-black uppercase tracking-widest">
                            <Clock className="w-3.5 h-3.5" />
                            {new Date(report.createdAt).toLocaleDateString(
                              "en-GB",
                              {
                                day: "numeric",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                            ,{" "}
                            {new Date(report.createdAt).toLocaleTimeString(
                              "en-GB",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              },
                            )}
                          </div>
                        </div>
                      </div>

                      {/* 2. Site Context Box (Makueni Blue Border) */}
                      {reportSite && (
                        <div className="bg-makueni-blue/5 border-l-[6px] border-makueni-blue rounded-2xl p-8 space-y-5">
                          <div className="flex items-center gap-2 text-[10px] font-black text-makueni-blue uppercase tracking-[0.2em]">
                            <LayoutGrid className="w-4 h-4" /> Site Reference
                          </div>
                          <div className="space-y-4">
                            <Link
                              to={`/sites/${reportSite.id}`}
                              className="text-xl font-black text-slate-900 hover:text-makueni-blue transition-colors flex items-center gap-2 tracking-tight"
                            >
                              {reportSite.name}{" "}
                              <ArrowRight className="w-5 h-5 -rotate-45" />
                            </Link>
                            <div className="flex flex-wrap items-center gap-4">
                              <div className="px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-600"></div>{" "}
                                Active Oversight
                              </div>
                              <div className="text-[11px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                <Shield className="w-3.5 h-3.5" />{" "}
                                {reportSite.location} • Makueni
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* 3. Report Content */}
                      <div className="space-y-4 px-2">
                        <h4 className="text-lg font-black text-slate-900 uppercase tracking-tight">
                          {report.subject || "Community Feedback"}
                        </h4>
                        <p className="text-base text-slate-500 leading-relaxed font-medium">
                          {report.message}
                        </p>
                      </div>

                      {/* 4. Official Response (Green Border) */}
                      {officialResponses.length > 0 && (
                        <div className="bg-green-50/50 border-l-[6px] border-green-600 rounded-2xl p-8 space-y-5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-[10px] font-black text-green-800 uppercase tracking-[0.2em]">
                              <ArrowLeft className="w-4 h-4 rotate-90" />{" "}
                              Official Response
                            </div>
                          </div>
                          <div className="space-y-6 text-slate-600 text-base leading-relaxed font-medium">
                            {officialResponses.map((resp: any) => (
                              <div key={resp.id} className="space-y-4">
                                <p>{resp.message}</p>
                                {resp.photoUrl && (
                                  <div className="rounded-2xl overflow-hidden border-4 border-white shadow-xl ring-1 ring-slate-100 max-w-lg">
                                    <img
                                      src={ApiClient.getAssetUrl(resp.photoUrl)}
                                      className="w-full h-64 object-cover"
                                      alt="feedback"
                                    />
                                  </div>
                                )}
                                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                                  — {resp.authorName}, {resp.authorRole}
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* 5. Citizen Reports Assets (If any) */}
                      {report.photoUrl && (
                        <div className="rounded-[2.5rem] overflow-hidden border-8 border-white shadow-2xl ring-1 ring-slate-100">
                          <img
                            src={ApiClient.getAssetUrl(report.photoUrl)}
                            className="w-full h-96 object-cover"
                            alt="evidence"
                          />
                        </div>
                      )}
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>

            {(filteredReports || []).length === 0 && (
              <div className="text-center py-24 bg-white/40 rounded-[3rem] border-2 border-dashed border-slate-200">
                <p className="text-slate-400 font-black text-xs uppercase tracking-[0.2em]">
                  No feedback entries found in this sector
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: Submission Form */}
          <div className="lg:col-span-5 sticky top-28 max-h-[calc(100vh-140px)] overflow-y-auto custom-scrollbar pr-2">
            <Card className="rounded-[2.5rem] border-none shadow-2xl shadow-makueni-blue/10 overflow-hidden bg-white">
              <CardHeader className="p-10 pb-6 bg-slate-50/50 border-b border-slate-50">
                <div className="flex items-center gap-4 mb-3">
                  <div className="w-12 h-12 rounded-2xl bg-makueni-blue flex items-center justify-center text-white shadow-xl shadow-makueni-blue/20">
                    <MessageSquare className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-2xl font-black tracking-tighter text-slate-900 uppercase">
                      Share Feedback
                    </CardTitle>
                    <p className="text-[10px] font-black text-makueni-blue uppercase tracking-widest">
                      Public Contribution
                    </p>
                  </div>
                </div>
                <CardDescription className="text-slate-500 text-sm leading-relaxed font-medium">
                  Contribute to the transparency of sand harvesting in Makueni.
                  Share your observations or concerns.
                </CardDescription>
              </CardHeader>

              <CardContent className="p-10 space-y-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1 flex items-center gap-2">
                      Subject{" "}
                      <span className="text-makueni-blue font-black">*</span>
                    </Label>
                    <Input
                      placeholder="Brief subject"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData({ ...formData, subject: e.target.value })
                      }
                      className="rounded-2xl bg-slate-50 border-none h-14 focus:ring-makueni-blue font-black text-slate-900 px-5 shadow-inner uppercase tracking-tight"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                        Your Name
                      </Label>
                      <Input
                        placeholder="Optional"
                        value={formData.userName}
                        onChange={(e) =>
                          setFormData({ ...formData, userName: e.target.value })
                        }
                        className="rounded-2xl bg-slate-50 border-none h-12 focus:ring-makueni-blue font-black text-slate-900 px-5 shadow-inner"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1">
                        Phone Number
                      </Label>
                      <Input
                        placeholder="Optional"
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        className="rounded-2xl bg-slate-50 border-none h-12 focus:ring-makueni-blue font-black text-slate-900 px-5 shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-[10px] font-black text-slate-800 uppercase tracking-widest ml-1 flex items-center gap-2">
                      Message{" "}
                      <span className="text-makueni-blue font-black">*</span>
                    </Label>
                    <Textarea
                      placeholder="Describe your feedback..."
                      className="min-h-[140px] rounded-[1.5rem] bg-slate-50 border-none resize-none focus:ring-makueni-blue text-slate-700 leading-relaxed p-5 font-medium shadow-inner"
                      value={formData.message}
                      onChange={(e) =>
                        setFormData({ ...formData, message: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="pt-4 space-y-4">
                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                        Related Site (Optional)
                      </Label>
                      <Select
                        onValueChange={(val) =>
                          setFormData({
                            ...formData,
                            siteId: val === "GENERAL" ? "" : val,
                            category:
                              val && val !== "GENERAL" ? "SITE" : "GENERAL",
                          })
                        }
                        value={formData.siteId}
                      >
                        <SelectTrigger className="h-12 rounded-2xl border-slate-100 bg-slate-50 shadow-inner text-xs font-bold uppercase tracking-widest">
                          <SelectValue placeholder="General Area" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-slate-100 shadow-2xl">
                          <SelectItem value="GENERAL">General/None</SelectItem>
                          {allSites.map((s) => (
                            <SelectItem key={s.id} value={s.id}>
                              {s.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">
                        Photo Evidence
                      </Label>
                      <PhotoInput
                        value={formData.photoUrl}
                        onChange={(url) =>
                          setFormData({ ...formData, photoUrl: url })
                        }
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading || !formData.subject || !formData.message}
                    className="w-full h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] transition-all bg-makueni-blue hover:bg-makueni-blue/90 text-white shadow-2xl shadow-makueni-blue/20 hover:scale-[1.02] active:scale-[0.98]"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin mx-auto" />
                    ) : (
                      <span className="flex items-center gap-3 justify-center">
                        Submit Feedback <ArrowRight className="w-5 h-5" />
                      </span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>

        {/*  <div className="text-center pt-8">
         <button
            onClick={() => navigate(-1)}
            className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] hover:text-makueni-blue transition-all flex items-center gap-3 mx-auto group"
          >
            <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />{" "}
            Back to Dashboard
          </button>
        </div> */}
      </div>
    </div>
  );
}
