import React, { useState } from "react";
import { useAdmin } from "@/lib/useAdmin";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  LayoutDashboard,
  Map,
  Users,
  MessageSquareWarning,
  Newspaper,
  BarChart,
  Activity,
  LogOut,
  Mail,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import { AdminOverview } from "./AdminOverview";
import { AdminManageSites } from "./AdminManageSites";
import { AdminManageOfficers } from "./AdminManageOfficers";
import { AdminManageReports } from "./AdminManageReports";
import { AdminManageBlogs } from "./AdminManageBlogs";
import { AdminManageContacts } from "./AdminManageContacts";
import { AdminAnalytics } from "./AdminAnalytics";
import { AdminOfficerActivity } from "./AdminOfficerActivity";
import { ResetManager } from "@/components/admin/ResetManager";
import { MakueniLogo } from "@/components/MakueniLogo";

export function AdminDashboard() {
  const { reports, contacts, loading } = useAdmin();
  const { profile, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const newReportsCount = reports.filter((r) => r.status === "OPEN").length;
  const newContactsCount = contacts.filter((c) => c.status === "NEW").length;

  if (loading) {
    return (
      <div className="h-screen w-full bg-slate-900 flex justify-center items-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const getTabTitle = () => {
    switch (activeTab) {
      case "overview":
        return "Dashboard";
      case "analytics":
        return "Analytics";
      case "officers":
        return "Team Structure";
      case "activity":
        return "Officer Activity";
      case "sites":
        return "Sandsites Control";
      case "reports":
        return "Incident Reports";
      case "blogs":
        return "Support & Comms";
      case "messages":
        return "Citizen Inquiries";
      default:
        return "Dashboard";
    }
  };

  return (
    <div className="min-h-screen w-full bg-slate-900 flex overflow-hidden font-sans">
      <Tabs
        defaultValue="overview"
        onValueChange={setActiveTab}
        className="flex min-h-screen w-full flex-col lg:flex-row"
      >
        {/* Left Sidebar */}
        <div className="w-full lg:w-[260px] shrink-0 flex flex-col lg:justify-between gap-4 py-4 lg:py-8 px-4 text-white">
          <div>
            <div className="flex items-center gap-3 px-2 lg:px-4 mb-4 lg:mb-10">
              <MakueniLogo size="sm" className="h-8 w-8 text-green-400" />
              <span className="font-bold text-xl tracking-tight text-white leading-none">
                SAND SITES
              </span>
            </div>

            <div className="px-2 lg:px-4 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              Navigation
            </div>

            <TabsList className="flex h-auto w-full flex-row lg:flex-col justify-start gap-2 overflow-x-auto bg-transparent p-0 px-0 lg:px-2 lg:space-y-2 lg:gap-0">
              <TabsTrigger
                value="overview"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <LayoutDashboard className="h-4 w-4 mr-3" /> Dashboard
              </TabsTrigger>
              <TabsTrigger
                value="analytics"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <BarChart className="h-4 w-4 mr-3" /> Analytics
              </TabsTrigger>
              <TabsTrigger
                value="officers"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <Users className="h-4 w-4 mr-3" /> Officers
              </TabsTrigger>
              <TabsTrigger
                value="activity"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <Activity className="h-4 w-4 mr-3" /> Activity
              </TabsTrigger>
              <TabsTrigger
                value="messages"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm relative"
              >
                <Mail className="h-4 w-4 mr-3" /> Inquiries
                {newContactsCount > 0 && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="reports"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm relative"
              >
                <MessageSquareWarning className="h-4 w-4 mr-3" /> Reports
                {newReportsCount > 0 && (
                  <span className="absolute right-4 top-1/2 -translate-y-1/2 w-2 h-2 bg-red-500 rounded-full animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.5)]"></span>
                )}
              </TabsTrigger>
              <TabsTrigger
                value="sites"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <Map className="h-4 w-4 mr-3" /> Sandsites
              </TabsTrigger>
              <TabsTrigger
                value="blogs"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <Newspaper className="h-4 w-4 mr-3" /> Blogs
              </TabsTrigger>
              <TabsTrigger
                value="resets"
                className="justify-start w-auto lg:w-full whitespace-nowrap text-left px-4 py-3 rounded-2xl data-[state=active]:bg-white/10 data-[state=active]:text-white text-slate-400 hover:text-slate-100 transition-all font-medium text-sm"
              >
                <Mail className="h-4 w-4 mr-3" /> Reset Manager
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Bottom Profile Area */}
          <div className="px-0 lg:px-2">
            <div className="px-2 mb-3 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
              User Account
            </div>
            <div className="flex items-center gap-3 px-2 hover:bg-white/5 p-2 rounded-2xl transition-colors cursor-pointer mb-2">
              {/* <div className="w-10 h-10 rounded-full bg-green-500/20 text-green-400 border border-green-400/30 flex items-center justify-center shrink-0">
                <span className="font-black text-sm">
                  {profile?.name?.charAt(0) || "D"}
                </span>
              </div> */}
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold truncate text-white">
                  {profile?.name || "Administrator"}
                </div>
                <div className="text-[10px] text-slate-400 truncate uppercase mt-0.5 tracking-wider">
                  #{profile?.uid?.substring(0, 8) || "dela-1974"}
                </div>
              </div>
            </div>

            <Button
              variant="ghost"
              onClick={logout}
              className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-2xl h-12"
            >
              <LogOut className="h-4 w-4 mr-3" /> Sign Out
            </Button>
          </div>
        </div>

        {/* Main Nested Dashboard Area */}
        <div className="flex-1 bg-slate-50/95 lg:my-3 lg:mr-3 rounded-t-[28px] lg:rounded-[32px] overflow-hidden flex flex-col relative shadow-2xl border border-slate-700/50">
          {/* Scrollable Main Content */}
          <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-10 pb-10 custom-scrollbar">
            <TabsContent value="overview" className="mt-0 outline-none h-full">
              <AdminOverview />
            </TabsContent>
            <TabsContent value="analytics" className="mt-0 outline-none h-full">
              <AdminAnalytics />
            </TabsContent>
            <TabsContent value="officers" className="mt-0 outline-none h-full">
              <AdminManageOfficers />
            </TabsContent>
            <TabsContent value="activity" className="mt-0 outline-none h-full">
              <AdminOfficerActivity />
            </TabsContent>
            <TabsContent value="messages" className="mt-0 outline-none h-full">
              <AdminManageContacts />
            </TabsContent>
            <TabsContent value="sites" className="mt-0 outline-none h-full">
              <AdminManageSites />
            </TabsContent>
            <TabsContent value="reports" className="mt-0 outline-none h-full">
              <AdminManageReports />
            </TabsContent>
            <TabsContent value="blogs" className="mt-0 outline-none h-full">
              <AdminManageBlogs />
            </TabsContent>
            <TabsContent value="resets" className="mt-0 outline-none h-full">
              <ResetManager />
            </TabsContent>
          </div>
        </div>
      </Tabs>
    </div>
  );
}
