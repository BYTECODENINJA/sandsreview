/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { Toaster } from "@/components/ui/sonner";
import { ContactBar } from "@/components/ContactBar";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuthProvider, useAuth } from "@/lib/AuthContext";
import {
  Home,
  Login,
  Dashboard,
  SiteDetails,
  ReportSite,
  AdminDashboard,
  OfficerDashboard,
  Blog,
  BlogDetail,
  Legal,
  Contact,
  ResetPassword,
} from "@/pages";

function ProtectedRoute({
  children,
  adminOnly = false,
  officerOnly = false,
}: {
  children: React.ReactNode;
  adminOnly?: boolean;
  officerOnly?: boolean;
}) {
  const { user, profile, loading, isAdmin, isOfficer } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  if (officerOnly && !isOfficer) return <Navigate to="/" replace />;

  return <>{children}</>;
}

function ForceResetGuard() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, profile, loading } = useAuth();

  React.useEffect(() => {
    if (!loading && user && profile?.forceReset && location.pathname !== '/reset-password') {
      navigate('/reset-password', { replace: true });
    }
  }, [loading, user, profile, location.pathname, navigate]);

  return null;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <ForceResetGuard />
        <div className="min-h-screen bg-background font-sans antialiased flex flex-col">
          <ContactBar />
          <Navbar />
          <main className="flex-grow">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/login" element={<Login />} />
              <Route path="/blog" element={<Blog />} />
              <Route path="/blog/:slug" element={<BlogDetail />} />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/sites/:id" element={<SiteDetails />} />
              <Route path="/report/:id?" element={<ReportSite />} />
              <Route path="/privacy" element={<Legal />} />
              <Route path="/terms" element={<Legal />} />
              <Route path="/contact" element={<Contact />} />
              <Route
                path="/reset-password"
                element={
                  <ProtectedRoute>
                    <ResetPassword />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/officer"
                element={
                  <ProtectedRoute officerOnly>
                    <OfficerDashboard />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <Toaster />
        </div>
      </Router>
    </AuthProvider>
  );
}
