import React from "react";
import { useAdmin } from "@/lib/useAdmin";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, Clock, LogIn, LogOut, MapPin, MessageSquare, Power } from "lucide-react";

function formatDuration(seconds?: number | null) {
  if (!seconds) return "Active session";
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  if (hours > 0) return `${hours}h ${minutes}m`;
  return `${Math.max(minutes, 1)}m`;
}

function actionIcon(action: string) {
  if (action === "LOGIN") return <LogIn className="h-4 w-4" />;
  if (action === "LOGOUT") return <LogOut className="h-4 w-4" />;
  if (action === "REPORT_FEEDBACK") return <MessageSquare className="h-4 w-4" />;
  if (action === "SITE_STATUS_UPDATE") return <Power className="h-4 w-4" />;
  return <Activity className="h-4 w-4" />;
}

function actionLabel(action: string) {
  return action
    .toLowerCase()
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

export function AdminOfficerActivity() {
  const { activities, users } = useAdmin();
  const officers = users.filter((user) => user.role === "officer");
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const loginsToday = activities.filter(
    (activity) => activity.action === "LOGIN" && activity.createdAt >= todayStart.getTime(),
  ).length;
  const completedSessions = activities.filter(
    (activity) => activity.action === "LOGOUT" && activity.durationSeconds,
  );
  const totalSeconds = completedSessions.reduce(
    (sum, activity) => sum + (activity.durationSeconds || 0),
    0,
  );

  const stats = [
    { label: "Officers", value: officers.length },
    { label: "Logins Today", value: loginsToday },
    { label: "Actions Logged", value: activities.length },
    { label: "Tracked Site Time", value: formatDuration(totalSeconds) },
  ];

  return (
    <div className="space-y-6 animate-in fade-in zoom-in duration-500 mt-3">
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="rounded-2xl border-none shadow-sm bg-white/70">
            <CardContent className="p-5">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                {stat.label}
              </p>
              <p className="mt-2 text-2xl font-black text-slate-900">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="rounded-3xl border-none shadow-sm bg-white/70 overflow-hidden">
        <CardHeader className="border-b border-slate-100">
          <CardTitle className="flex items-center gap-2 text-xl font-black tracking-tight">
            <Activity className="h-5 w-5 text-primary" />
            Officer Activity
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y divide-slate-100">
            {activities.map((activity) => (
              <div
                key={activity.id}
                className="grid gap-4 p-4 sm:grid-cols-[minmax(0,1fr)_170px] lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_170px] sm:items-center hover:bg-slate-50/80"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                    {actionIcon(activity.action)}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-slate-900 truncate">{activity.userName}</p>
                      <Badge variant="outline" className="rounded-full text-[10px] uppercase">
                        {actionLabel(activity.action)}
                      </Badge>
                    </div>
                    <p className="mt-1 text-sm text-slate-600 line-clamp-2">
                      {activity.details || actionLabel(activity.action)}
                    </p>
                  </div>
                </div>

                <div className="hidden lg:block min-w-0 text-sm text-slate-500">
                  <div className="flex items-center gap-2 truncate">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span className="truncate">{activity.siteName || "No assigned site"}</span>
                  </div>
                  {activity.durationSeconds && (
                    <div className="mt-2 flex items-center gap-2">
                      <Clock className="h-4 w-4 text-slate-400" />
                      <span>{formatDuration(activity.durationSeconds)} on site</span>
                    </div>
                  )}
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-sm font-semibold text-slate-800">
                    {new Date(activity.createdAt).toLocaleDateString()}
                  </p>
                  <p className="text-xs text-slate-400">
                    {new Date(activity.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            ))}
            {activities.length === 0 && (
              <div className="py-16 text-center text-slate-400">
                <Activity className="mx-auto mb-3 h-8 w-8 opacity-40" />
                <p className="text-xs font-bold uppercase tracking-widest">
                  No officer activity recorded yet
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
