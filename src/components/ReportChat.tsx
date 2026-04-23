import React, { useState, useEffect, useCallback } from "react";
import { Report, FeedbackResponse } from "@/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/lib/AuthContext";
import { ApiClient } from "@/lib/apiClient";
import { Send, Shield, Briefcase, User } from "lucide-react";
import { toast } from "sonner";
import { motion } from "motion/react";

interface ReportChatProps {
  report: Report;
}

export function ReportChat({ report }: ReportChatProps) {
  const { profile } = useAuth();
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [feedback, setFeedback] = useState<any[]>([]);
  const fetchFeedback = useCallback(async () => {
    try {
      const reportData = await ApiClient.getReport(report.id);
      setFeedback(reportData.feedbacks || []); // Note: schema says 'feedbacks'
    } catch (error) {
      console.error("Failed to fetch feedback:", error);
    }
  }, [report.id]);

  useEffect(() => {
    fetchFeedback();

    const interval = setInterval(fetchFeedback, 10000); // 10s polling for chat
    return () => clearInterval(interval);
  }, [fetchFeedback]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !newMessage.trim()) return;

    setSending(true);
    try {
      await ApiClient.addFeedback(report.id, newMessage.trim());
      setNewMessage("");
      toast.success("Response sent");

      // Refresh feedback
      const reportData = await ApiClient.getReport(report.id);
      setFeedback(reportData.feedback || []);
    } catch (error) {
      console.error("Failed to send feedback:", error);
      toast.error("Failed to send response");
    } finally {
      setSending(false);
    }
  };

  const getRoleIcon = (role: string) => {
    if (role === "admin") return <Shield className="h-3 w-3 text-primary" />;
    if (role === "officer")
      return <Briefcase className="h-3 w-3 text-accent" />;
    return <User className="h-3 w-3 text-muted-foreground" />;
  };

  return (
    <div className="flex flex-col h-full max-h-[600px] bg-slate-50 rounded-3xl overflow-hidden border shadow-inner">
      <div className="p-4 border-b bg-white flex items-center justify-between">
        <h3 className="font-black tracking-tighter uppercase text-sm">
          Feedback History
        </h3>
        <div className="flex gap-2">
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <Shield className="h-3 w-3" /> Admin
          </div>
          <div className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            <Briefcase className="h-3 w-3" /> Officer
          </div>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto p-4 space-y-4">
        {/* Original Report Message */}
        <div className="flex gap-3 max-w-[85%]">
          <Avatar className="h-8 w-8 border">
            <AvatarFallback className="text-[10px]">
              {report.userName[0]}
            </AvatarFallback>
          </Avatar>
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold">{report.userName}</span>
              <span className="text-[10px] text-muted-foreground">
                {new Date(report.createdAt).toLocaleString()}
              </span>
            </div>
            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border text-sm">
              {report.message}
            </div>
          </div>
        </div>

        {/* Responses */}
        {feedback?.map((resp: any) => (
          <div
            key={resp.id}
            className={`flex gap-3 max-w-[85%] ${resp.authorId === profile?.uid ? "ml-auto flex-row-reverse" : ""}`}
          >
            <Avatar
              className={`h-8 w-8 border ${(resp.authorRole as string) !== "officer" && (resp.authorRole as string) !== "user" ? "ring-2 ring-primary/20" : ""}`}
            >
              <AvatarFallback className="text-[10px]">
                {resp.authorName[0]}
              </AvatarFallback>
            </Avatar>
            <div
              className={`space-y-1 ${resp.authorId === profile?.uid ? "text-right" : ""}`}
            >
              <div
                className={`flex items-center gap-2 ${resp.authorId === profile?.uid ? "flex-row-reverse" : ""}`}
              >
                <span className="text-xs font-bold flex items-center gap-1">
                  {resp.authorName}
                  {getRoleIcon(resp.authorRole)}
                </span>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(resp.createdAt).toLocaleString()}
                </span>
              </div>
              <div
                className={`p-3 rounded-2xl shadow-sm border text-sm ${
                  resp.authorId === profile?.uid
                    ? "bg-primary text-slate-900 rounded-tr-none"
                    : "bg-white rounded-tl-none"
                }`}
              >
                {resp.message}
              </div>
            </div>
          </div>
        ))}
      </div>

      {profile ? (
        <form
          onSubmit={handleSendMessage}
          className="p-4 bg-white border-t flex gap-2"
        >
          <Input
            placeholder="Type your response..."
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            className="rounded-full bg-slate-50 border-none px-6"
            disabled={sending}
          />
          <Button
            type="submit"
            size="icon"
            className="rounded-full btn-sand bg-primary text-slate-900 shrink-0"
            disabled={sending || !newMessage.trim()}
          >
            <Send className="h-4 w-4" />
          </Button>
        </form>
      ) : (
        <div className="p-4 bg-slate-100 text-center text-xs font-bold text-muted-foreground uppercase tracking-widest">
          Sign in to participate in the discussion
        </div>
      )}
    </div>
  );
}
