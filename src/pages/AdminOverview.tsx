import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "motion/react";
import { MakueniLogo } from "@/components/MakueniLogo";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  MapPin,
  Map as MapIcon,
} from "lucide-react";
import { useAdmin } from "@/lib/useAdmin";

import { OpenMap } from "@/components/OpenMap";

export function AdminOverview() {
  const { sites, reports } = useAdmin();

  const stats = [
    {
      title: "Total Registered Sites",
      value: sites.length,
      // icon: <MakueniLogo size="sm" className="h-6 w-6" />,
      color: "bg-primary/10",
      textColor: "text-primary",
    },
    {
      title: "Safe Operations",
      value: sites.filter((s) => s.condition === "safe").length,
      // icon: <CheckCircle2 className="h-6 w-6 text-emerald-500" />,
      color: "bg-emerald-100",
      textColor: "text-emerald-500",
    },
    {
      title: "Risky Areas",
      value: sites.filter((s) => s.condition === "risky").length,
      // icon: <AlertTriangle className="h-6 w-6 text-amber-500" />,
      color: "bg-amber-100",
      textColor: "text-amber-500",
    },
    {
      title: "Illegal Activities",
      value: sites.filter((s) => s.condition === "illegal").length,
      // icon: <AlertTriangle className="h-6 w-6 text-red-500" />,
      color: "bg-red-100",
      textColor: "text-red-500",
    },
  ];

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500 mt-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Card className="rounded-2xl border-none shadow-sm hover:shadow-md transition-all bg-white/50 backdrop-blur-sm">
              <CardContent className="p-6 flex items-center gap-4">
                {/* <div className={`p-4 rounded-xl ${stat.color}`}>
                  {stat.icon}
                </div> */}
                <div>
                  <p className="text-sm font-medium text-muted-foreground mb-1">
                    {stat.title}
                  </p>
                  <p className={`text-3xl font-black ${stat.textColor}`}>
                    {stat.value}
                  </p>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white/60 backdrop-blur-xl lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <MapPin className="w-5 h-5 text-primary" /> Sandsites Distribution
              Map
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="h-[400px] w-full relative">
              <OpenMap sites={sites} />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl border-none shadow-sm overflow-hidden bg-white/60 backdrop-blur-xl lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" /> Recent Feedback
              Activity
            </CardTitle>
          </CardHeader>
          <CardContent className="p-6">
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
              {reports
                .flatMap((r) => r.feedbacks || [])
                .sort(
                  (a: any, b: any) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime(),
                )
                .slice(0, 10)
                .map((f: any) => (
                  <div
                    key={f.id}
                    className="flex gap-4 p-4 rounded-2xl bg-white/80 border border-slate-100 hover:shadow-md transition-all"
                  >
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 font-bold text-xs ${f.authorRole === "public" ? "bg-orange-100 text-orange-600" : "bg-primary/10 text-primary"}`}
                    >
                      {f.authorName.charAt(0)}
                    </div>
                    <div className="space-y-1 flex-1">
                      <div className="flex justify-between items-start">
                        <h4 className="text-sm font-bold text-slate-800">
                          {f.authorName}
                        </h4>
                        <span className="text-[10px] text-slate-400 font-medium">
                          {new Date(f.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 line-clamp-2 italic">
                        "{f.message}"
                      </p>
                      <div className="pt-2 flex items-center gap-2">
                        <span
                          className={`text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-tighter ${f.authorRole === "public" ? "bg-slate-100 text-slate-500" : "bg-green-100 text-green-700"}`}
                        >
                          {f.authorRole}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              {reports.flatMap((r) => r.feedbacks || []).length === 0 && (
                <div className="text-center py-20 text-muted-foreground flex flex-col items-center gap-2">
                  <AlertTriangle className="w-8 h-8 opacity-20" />
                  <p className="text-xs font-bold uppercase tracking-widest opacity-50">
                    No recent activity
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}


