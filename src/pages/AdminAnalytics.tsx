import React from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { useAdmin } from "@/lib/useAdmin";
import { motion } from "motion/react";
import {
  TrendingUp,
  Users,
  Activity,
  BarChart3,
  PieChart as PieChartIcon,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

export function AdminAnalytics() {
  const { sites, reports } = useAdmin();

  // Fake Monthly Data for Growth
  const monthlyData = [
    { name: "Jan", newSites: 2, resolvedReports: 4 },
    { name: "Feb", newSites: 5, resolvedReports: 8 },
    { name: "Mar", newSites: 3, resolvedReports: 12 },
    { name: "Apr", newSites: 8, resolvedReports: 16 },
    { name: "May", newSites: 5, resolvedReports: 10 },
    { name: "Jun", newSites: 12, resolvedReports: 25 },
  ];

  // Site Status Data
  const activeCount = sites.filter((s) => s.status === "ACTIVE").length;
  const closedCount = sites.filter((s) => s.status === "CLOSED").length;
  const pendingCount = sites.filter((s) => s.status === "REVIEW").length;

  const siteStatusData = [
    { name: "Active", value: activeCount, color: "#3b82f6" }, // blue-500
    { name: "Pending", value: pendingCount, color: "#f97316" }, // orange-500
    { name: "Closed", value: closedCount, color: "#22c55e" }, // green-500
  ];

  // Feedback insights
  const issueTypes = reports.reduce(
    (acc, r) => {
      acc[r.issueType] = (acc[r.issueType] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  const feedbackData = Object.keys(issueTypes).map((key) => ({
    name: key.replace("_", " "),
    count: issueTypes[key],
  }));

  const totalSites = sites.length || 1; // Prevent div by zero
  const activePercent = Math.round((activeCount / totalSites) * 100);

  return (
    <div className="space-y-8 animate-in fade-in zoom-in duration-500 mt-3">
      {/* Top Value Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="rounded-3xl border-none shadow-sm bg-gradient-to-br from-blue-700 to-blue-800 text-white hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4 opacity-80">
              <Activity className="w-5 h-5" />
              <span>Operational Health</span>
            </div>
            <div className="text-4xl font-black mb-1">{activePercent}%</div>
            <div className="text-sm opacity-90">
              of all registered sites are currently active
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl border-none shadow-sm bg-gradient-to-br from-green-500 to-emerald-600 text-white hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4 opacity-80">
              <TrendingUp className="w-5 h-5" />
              <span>Growth Metric</span>
            </div>
            <div className="text-4xl font-black mb-1">+24%</div>
            <div className="text-sm opacity-90">
              increase in site registrations this month
            </div>
          </CardContent>
        </Card>
        <Card className="rounded-3xl border-none shadow-sm bg-gradient-to-br from-yellow-300 to-yellow-600 text-white hover:shadow-lg transition-all">
          <CardContent className="p-6">
            <div className="flex justify-between items-center mb-4 opacity-80">
              <Users className="w-5 h-5" />
              <span>Citizen Engagement</span>
            </div>
            <div className="text-4xl font-black mb-1">{reports.length}</div>
            <div className="text-sm opacity-90">
              total feedback reports processed
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Growth Chart */}
        <Card className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" /> Sandsite
              Registration & Compliance Growth
            </CardTitle>
            <CardDescription>
              Metrics spanning the last 6 months
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyData}
                margin={{ top: 10, right: 10, left: -20, bottom: 16 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b" }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#64748b" }}
                />
                <RechartsTooltip
                  cursor={{ fill: "#f1f5f9" }}
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend iconType="circle" />
                <Bar
                  dataKey="newSites"
                  name="New Sites"
                  fill="#e4cd05"
                  radius={[4, 4, 0, 0]}
                  className="mt-30 p-10"
                />
                <Bar
                  dataKey="resolvedReports"
                  name="Resolved Issues"
                  fill="#0f52ba"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Status Pie Chart */}
        <Card className="rounded-3xl border-none shadow-sm bg-white/60 backdrop-blur-xl">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-primary" /> Current
              Operations Breakdown
            </CardTitle>
            <CardDescription>
              Aggregate status of all {sites.length} sites
            </CardDescription>
          </CardHeader>
          <CardContent className="h-[300px] w-full flex justify-center items-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={siteStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {siteStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={{
                    borderRadius: "12px",
                    border: "none",
                    boxShadow: "0 4px 6px -1px rgb(0 0 0 / 0.1)",
                  }}
                />
                <Legend verticalAlign="bottom" height={36} iconType="circle" />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
