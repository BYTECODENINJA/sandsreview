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

  return (
    <div className="space-y-6">
      {/* Minimalist Discussion List */}
      <div className="space-y-6 pl-2 border-l-2 border-slate-50">
        {feedback?.map((resp: any) => {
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
        })}
      </div>

      {/* Ultra-Minimalist Reply */}
      <form onSubmit={handleSend} className="pt-4 border-t border-slate-50 space-y-4">
        <div className="flex gap-4 items-start">
          <div className="flex-grow space-y-2">
            <textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Contribute to this thread..."
              className="w-full bg-slate-50/50 border-none rounded-xl p-4 text-xs focus:ring-1 focus:ring-sky-500/10 transition-all resize-none min-h-[60px]"
            />
            
            <AnimatePresence>
              {photoPreview && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="relative inline-block"
                >
                  <img src={photoPreview} className="h-12 w-12 object-cover rounded-lg border-2 border-white shadow-sm" />
                  <button 
                    type="button"
                    onClick={clearPhoto}
                    className="absolute -top-1 -right-1 bg-slate-900 text-white p-0.5 rounded-full"
                  >
                    <X className="w-2 h-2" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="flex flex-col gap-2">
            <input
              type="file"
              id="feedback-photo-mini"
              className="hidden"
              accept="image/*"
              onChange={handleFileChange}
            />
            <label 
              htmlFor="feedback-photo-mini"
              className="p-3 bg-slate-50 rounded-xl text-slate-400 hover:text-sky-600 transition-colors cursor-pointer border border-slate-100"
            >
              <ImageIcon className="w-4 h-4" />
            </label>
            <Button
              type="submit"
              disabled={(!newMessage.trim() && !photoFile) || sending}
              className="rounded-xl w-10 h-10 p-0 bg-slate-900 hover:bg-sky-600 text-white transition-all shadow-lg"
            >
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
