import React, { useState, useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";
import ApiClient from "@/lib/apiClient";
import { Button } from "@/components/ui/button";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "sonner";

export function Login() {
  const { user, profile, loading, isAdmin, isOfficer, login } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetEmail, setResetEmail] = useState("");
  const [isRequestingReset, setIsRequestingReset] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Component returns <Navigate> declaratively below

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  if (user) {
    if (profile?.forceReset) return <Navigate to="/reset-password" replace />;
    if (isAdmin) return <Navigate to="/admin" replace />;
    if (isOfficer) return <Navigate to="/officer" replace />;
    return <Navigate to="/" replace />;
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password");
      return;
    }

    setIsLoggingIn(true);
    try {
      await login(email, password);
      // State update will trigger the useEffect above which handles navigation
    } catch (error: any) {
      toast.error(error.message || "Login failed. Please try again.");
      setIsLoggingIn(false);
    }
  };

  const handleRequestPasswordReset = async () => {
    if (!resetEmail) {
      toast.error("Please enter an email address.");
      return;
    }

    setIsRequestingReset(true);
    try {
      await ApiClient.requestPasswordReset(resetEmail);
      toast.success("If an account exists, a reset request has been queued.");
      setShowResetModal(false);
      setResetEmail("");
    } catch (error: any) {
      toast.error(error.message || "Unable to request password reset.");
    } finally {
      setIsRequestingReset(false);
    }
  };

  return (
    <>
      <div className="relative flex min-h-screen items-center justify-center p-4 overflow-hidden bg-white">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="flex flex-col items-center text-center space-y-8">
          {/* Logos */}
          <div className="flex justify-center gap-12 mb-4">
            <img
              src="/logos/double-logo.png"
              alt="Makueni Logo"
              className="h-24 object-contain"
            />
          </div>

          {/* Heading */}
          <div className="space-y-3">
            <h1 className="text-4xl font-bold text-slate-900">Sign In</h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Access the Makueni Projects Tracking and Monitoring
              <br />
              Portal using your staff email and password.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleLogin} className="w-full space-y-5">
            <div className="space-y-2">
              <label className="text-sm font-semibold text-slate-700 block text-left">
                Email address
              </label>
              <input
                type="email"
                placeholder="staff@makueni.go.ke"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                disabled={isLoggingIn}
                className="w-full h-11 px-4 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-slate-700 block">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="text-xs text-blue-600 hover:text-blue-700 font-medium"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative flex items-center">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoggingIn}
                  className="w-full h-11 px-4 pr-12 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 text-slate-400 hover:text-slate-600 transition-colors cursor-pointer disabled:opacity-50"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  disabled={isLoggingIn}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base font-bold rounded-lg transition-all bg-blue-600 text-white border-none hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isLoggingIn}
            >
              {isLoggingIn ? "Signing in..." : "SIGN IN"}
            </Button>
          </form>
        </div>
      </motion.div>
    </div>

      {showResetModal ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-5 flex items-start justify-between gap-3">
              <div>
                <h2 className="text-xl font-semibold text-slate-900">Forgot password?</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the email on your account and we will queue a reset request.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="text-slate-400 transition hover:text-slate-600"
              >
                Close
              </button>
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-slate-700">Email address</label>
              <input
                type="email"
                value={resetEmail}
                onChange={(e) => setResetEmail(e.target.value)}
                placeholder="staff@makueni.go.ke"
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200"
              />
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <Button
                  type="button"
                  onClick={handleRequestPasswordReset}
                  disabled={isRequestingReset}
                  className="h-11 rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white"
                >
                  {isRequestingReset ? "Requesting..." : "Request reset"}
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      ) : null}
    </>
  );
}
