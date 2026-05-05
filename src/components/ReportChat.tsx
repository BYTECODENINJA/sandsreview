import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "@/lib/AuthContext";
import ApiClient from "@/lib/apiClient";
import { Shield, MessageSquare, Loader2, Send, CheckCircle2, LayoutGrid, Camera, Upload, X, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Report } from "@/types";

interface ReportChatProps {
  report: Report;
  hideAvatars?: boolean;
}

export function ReportChat({ report }: ReportChatProps) {
  const { profile } = useAuth();
  const [feedback, setFeedback] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  useEffect(() => {
    loadFeedback();
  }, [report.id]);

  const loadFeedback = async () => {
    try {
      const data = await ApiClient.getReport(report.id);
      setFeedback(data.feedbacks || []);
    } catch (error) {
      console.error("Failed to load feedback:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setPhotoPreview(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const clearPhoto = () => {
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!newMessage.trim() && !photoFile) || sending) return;

    setSending(true);
    try {
      await ApiClient.addFeedback(report.id, newMessage, photoFile || undefined);
      setNewMessage("");
      clearPhoto();
      await loadFeedback();
      toast.success("Update posted");
    } catch (error) {
      toast.error("Failed to post update");
    } finally {
      setSending(false);
    }
  };

  if (loading) return null;
  const feedbacks = feedback || [];

  return (
    <div className="space-y-6">
      {/* Minimalist Discussion List */}
      <div className="space-y-6 pl-2 border-l-2 border-slate-50">
        {feedbacks.length > 0 ? (
          feedbacks.map((resp: any) => {
            const isOfficial = resp.authorRole === 'admin' || resp.authorRole === 'officer';

            return (
              <motion.div
                key={resp.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-2 relative"
              >
                {/* Dot on the timeline */}
                <div className={`absolute -left-[11px] top-1.5 w-4 h-4 rounded-full border-4 border-white shadow-sm ${
                  isOfficial ? "bg-green-500" : "bg-slate-200"
                }`} />

                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-black uppercase tracking-widest ${
                    isOfficial ? "text-green-600" : "text-slate-400"
                  }`}>
                    {isOfficial ? "OFFICIAL UPDATE" : "PUBLIC INQUIRY"}
                  </span>
                  <span className="text-[8px] font-black text-slate-300 uppercase tracking-widest">
                    • {resp.authorName} • {new Date(resp.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <div className="space-y-3">
                  <p className={`text-sm leading-relaxed font-medium ${isOfficial ? "text-slate-700 italic" : "text-slate-500"}`}>
                    {resp.message}
                  </p>

                  {resp.photoUrl && (
                    <div className="rounded-xl overflow-hidden border border-slate-100 max-w-sm">
                      <img 
                        src={ApiClient.getAssetUrl(resp.photoUrl)}
                        className="w-full h-32 object-cover" 
                        alt="feedback"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            );
          })
        ) : (
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">No official updates yet</p>
        )}
      </div>

      {/* Reply Form - Restricted to Admin/Officer */}
      {(profile?.role === 'admin' || profile?.role === 'officer') && (
        <div className="pt-6 border-t border-slate-100">
          <form onSubmit={handleSend} className="space-y-4">
            <div className="relative">
              <textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Write an official response..."
                className="w-full min-h-[100px] p-4 rounded-2xl bg-slate-50 border-none focus:ring-2 focus:ring-primary/20 text-sm resize-none"
              />
              <div className="absolute bottom-3 right-3 flex items-center gap-2">
                {photoPreview && (
                  <div className="relative w-10 h-10 rounded-lg overflow-hidden border border-white shadow-sm">
                    <img src={photoPreview} className="w-full h-full object-cover" alt="preview" />
                    <button 
                      type="button" 
                      onClick={clearPhoto}
                      className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4 text-white" />
                    </button>
                  </div>
                )}
                <label className="cursor-pointer p-2 hover:bg-white rounded-xl transition-colors">
                  <Camera className="w-4 h-4 text-slate-400" />
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
                <Button 
                  type="submit" 
                  disabled={sending || (!newMessage.trim() && !photoFile)}
                  size="sm"
                  className="rounded-xl px-4 font-bold"
                >
                  {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                </Button>
              </div>
            </div>
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">
              Responses are visible to the public and tagged as official updates
            </p>
          </form>
        </div>
      )}
    </div>
  );
}
