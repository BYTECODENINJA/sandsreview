import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
// import { MakueniLogo } from "@/components/MakueniLogo";
import {
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Briefcase,
  FileText,
  AlertTriangle,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "motion/react";

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, logout, isAdmin, isOfficer } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "unset";
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  const navLinks = [
    { to: "/", label: "HOME" },
    { to: "/dashboard", label: "SITES" },
    { to: "/blog", label: "BLOG" },
    { to: "/report", label: "FEEDBACK" },
    { to: "/contact", label: "Contact us" },
  ];

  const containerVariants = {
    hidden: { x: "100%", opacity: 0.5 },
    show: {
      x: 0,
      opacity: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const, // Custom "out-expo" like curve for smoothness
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
    exit: {
      x: "100%",
      opacity: 0.5,
      transition: {
        duration: 0.5,
        ease: [0.7, 0, 0.84, 0] as const, // Fast out
        staggerChildren: 0.04,
        staggerDirection: -1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: 40, scale: 0.95 },
    show: {
      opacity: 1,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.6,
        ease: [0.16, 1, 0.3, 1] as const,
      },
    },
    exit: {
      opacity: 0,
      x: 20,
      scale: 0.98,
      transition: {
        duration: 0.3,
      },
    },
  };

  // Hide the navbar only when viewing the dedicated dashboards, not on public pages
  const isOnDashboard =
    location.pathname === "/admin" || location.pathname === "/officer";
  if (isOnDashboard) {
    return null;
  }

  return (
    <>
      <header className="sticky top-0 z-50 w-full bg-gray-200 border-b border-slate-100 shadow-sm">
        <div className="container mx-auto flex h-24 items-center justify-between px-4 md:px-8">
          {/* Logo Section */}
          <Link to="/" className="flex items-center gap-3">
            <img
              src="/logos/double-logo.png"
              alt="Makueni Logo"
              className="h-20 w-30 object-contain"
            />
            <span className="font-black text-2xl tracking-tighter text-slate-900">
              SAND SITES
            </span>
          </Link>

          {/* Desktop links */}
          <nav className="hidden lg:flex items-center gap-8 mt-10">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-sm font-bold uppercase tracking-wider transition-colors flex items-center gap-1 pb-2 border-b-2 ${
                  location.pathname === link.to
                    ? "text-secondary border-secondary"
                    : "text-slate-600 hover:text-secondary border-transparent hover:border-secondary"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-3">
            {profile ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="hidden lg:flex h-10 w-10 rounded-full p-0 border border-slate-200 hover:border-primary"
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage alt={profile.name} />
                        <AvatarFallback className="bg-primary/10 text-primary font-bold text-sm">
                          {profile.name[0]}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-52 rounded-xl p-1.5"
                    align="end"
                  >
                    <DropdownMenuLabel className="font-normal px-2 py-1.5">
                      <p className="text-sm font-bold">{profile.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {profile.email}
                      </p>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => navigate("/dashboard")}
                      className="rounded-lg cursor-pointer"
                    >
                      <LayoutDashboard className="mr-2 h-4 w-4" /> Sites
                    </DropdownMenuItem>
                    {isAdmin && (
                      <DropdownMenuItem
                        onClick={() => navigate("/admin")}
                        className="rounded-lg cursor-pointer"
                      >
                        <ShieldCheck className="mr-2 h-4 w-4" /> Admin Panel
                      </DropdownMenuItem>
                    )}
                    {isOfficer && (
                      <DropdownMenuItem
                        onClick={() => navigate("/officer")}
                        className="rounded-lg cursor-pointer"
                      >
                        <Briefcase className="mr-2 h-4 w-4" /> Officer Panel
                      </DropdownMenuItem>
                    )}
                  </DropdownMenuContent>
                </DropdownMenu>
                <Button
                  onClick={logout}
                  variant="outline"
                  size="sm"
                  className="hidden lg:inline-flex font-bold uppercase tracking-widest text-xs border-red-200 text-red-600 hover:bg-red-50"
                >
                  <LogOut className="mr-2 h-4 w-4" /> Sign Out
                </Button>
              </>
            ) : (
              <Button
                onClick={() => navigate("/login")}
                variant="secondary"
                size="sm"
                className="hidden lg:inline-flex h-10 font-bold uppercase tracking-widest text-xs rounded-xl px-6"
              >
                Staff Login
              </Button>
            )}

            {/* Hamburger */}
            <button
              className="flex lg:hidden w-10 h-10 flex-col justify-center items-center gap-[5px]"
              onClick={() => setIsOpen((v) => !v)}
              aria-label="Toggle Menu"
            >
              <motion.span
                animate={isOpen ? { rotate: 45, y: 7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="w-5 h-0.5 bg-slate-600 block origin-center"
              />
              <motion.span
                animate={
                  isOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }
                }
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="w-5 h-0.5 bg-slate-600 block"
              />
              <motion.span
                animate={isOpen ? { rotate: -45, y: -7 } : { rotate: 0, y: 0 }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                className="w-5 h-0.5 bg-slate-600 block origin-center"
              />
            </button>
          </div>
        </div>
      </header>

      {/* Overlay */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeInOut" }}
            className="fixed inset-0 z-[998] bg-black/40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Right Drawer */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="show"
            exit="exit"
            className="fixed top-0 right-0 h-screen w-[85%] max-w-[350px] z-[999] bg-white shadow-2xl flex flex-col"
          >
            {/* Drawer header */}
            <motion.div
              variants={itemVariants}
              className="flex items-center justify-end px-6 py-6"
            >
              <button
                onClick={() => setIsOpen(false)}
                className="w-10 h-10 flex items-center justify-center hover:bg-slate-50 rounded-full transition-colors"
              >
                <X className="h-8 w-8 text-slate-400 stroke-[1.5]" />
              </button>
            </motion.div>

            {/* Nav links */}
            <nav className="flex-1 overflow-y-auto px-10 py-4">
              <div className="flex flex-col gap-8">
                {navLinks.map((link) => (
                  <motion.div key={link.to} variants={itemVariants}>
                    <Link
                      to={link.to}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center justify-between transition-colors group text-sm font-bold uppercase tracking-[0.15em] pb-2 border-b-2 ${
                        location.pathname === link.to
                          ? "text-secondary border-secondary"
                          : "text-slate-700 hover:text-secondary border-transparent hover:border-secondary"
                      }`}
                    >
                      <span>{link.label}</span>
                    </Link>
                  </motion.div>
                ))}

                {/* Role Specific Links in Mobile */}
                {isAdmin && (
                  <motion.div variants={itemVariants}>
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className={`text-sm font-bold uppercase tracking-[0.15em] transition-colors ${
                        location.pathname === "/admin"
                          ? "text-secondary"
                          : "text-slate-700 hover:text-secondary"
                      }`}
                    >
                      ADMIN PANEL
                    </Link>
                  </motion.div>
                )}
                {isOfficer && (
                  <motion.div variants={itemVariants}>
                    <Link
                      to="/officer"
                      onClick={() => setIsOpen(false)}
                      className={`text-sm font-bold uppercase tracking-[0.15em] transition-colors ${
                        location.pathname === "/officer"
                          ? "text-secondary"
                          : "text-slate-700 hover:text-secondary"
                      }`}
                    >
                      OFFICER PANEL
                    </Link>
                  </motion.div>
                )}
              </div>
            </nav>

            {/* Footer */}
            <motion.div
              variants={itemVariants}
              className="px-10 py-10 border-t border-slate-50 space-y-6"
            >
              {profile ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10 border border-slate-200">
                      <AvatarImage alt={profile.name} />
                      <AvatarFallback className="bg-slate-50 text-slate-400">
                        {profile.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-bold text-slate-800">
                        {profile.name}
                      </p>
                      <p className="text-xs text-slate-400">{profile.email}</p>
                    </div>
                  </div>
                  <Button
                    onClick={() => {
                      logout();
                      setIsOpen(false);
                    }}
                    variant="outline"
                    className="w-full h-12 rounded-xl font-bold text-xs uppercase tracking-widest border-slate-200 text-slate-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" /> Sign Out
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={() => {
                    navigate("/login");
                    setIsOpen(false);
                  }}
                  variant="secondary"
                  className="w-full h-12 font-bold text-xs uppercase tracking-widest rounded-xl"
                >
                  Staff Login
                </Button>
              )}
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] text-center">
                © 2026 SAND SITE
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
