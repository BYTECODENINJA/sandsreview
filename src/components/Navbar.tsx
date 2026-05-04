import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  ShieldCheck,
  LogOut,
  Briefcase,
  X,
  Menu,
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
import { motion, AnimatePresence } from "motion/react";

const NAV_LINKS = [
  { to: "/", label: "Home" },
  { to: "/dashboard", label: "Sites" },
  { to: "/blog", label: "Blog" },
  { to: "/report", label: "Feedback" },
  { to: "/contact", label: "Contact Us" },
];

export function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();
  const { profile, logout, isAdmin, isOfficer } = useAuth();
  const [isOpen, setIsOpen] = useState(false);

  // Close drawer on route change
  useEffect(() => {
    setIsOpen(false);
  }, [location.pathname]);

  // Lock body scroll when drawer is open
  useEffect(() => {
    document.body.style.overflow = isOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  const isOnDashboard =
    location.pathname === "/admin" || location.pathname === "/officer";
  if (isOnDashboard) return null;

  const isActive = (path: string) => location.pathname === path;

  const roleLinks = [
    isAdmin && { to: "/admin", label: "Admin Panel", icon: ShieldCheck },
    isOfficer && { to: "/officer", label: "Officer Panel", icon: Briefcase },
  ].filter(Boolean) as { to: string; label: string; icon: React.ElementType }[];

  return (
    <>
      {/* ── Header ─────────────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full bg-white border-b border-slate-100 shadow-sm">
        <div className="container mx-auto flex h-20 items-center justify-between px-4 md:px-8">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-3 flex-shrink-0">
            <img
              src="/logos/double-logo.png"
              alt="Makueni Logo"
              className="h-16 w-auto object-contain"
            />
            <span className="font-black text-xl tracking-tighter text-slate-900 hidden sm:block uppercase">
              Sand Sites
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-10">
            {NAV_LINKS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className={`relative text-sm font-bold uppercase tracking-widest transition-all duration-200 py-2 group ${
                  isActive(to)
                    ? "text-makueni-blue"
                    : "text-slate-500 hover:text-makueni-blue"
                }`}
              >
                {label}
                {isActive(to) && (
                  <motion.div
                    layoutId="nav-underline"
                    className="absolute -bottom-1 left-0 right-0 h-1.5 bg-makueni-gold"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {!isActive(to) && (
                  <div className="absolute -bottom-1 left-0 right-0 h-1.5 bg-makueni-gold opacity-0 group-hover:opacity-20 transition-opacity" />
                )}
              </Link>
            ))}
          </nav>

          {/* Desktop Right Actions */}
          <div className="hidden lg:flex items-center gap-3">
            {profile ? (
              <>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      className="h-10 w-10 rounded-full p-0 border border-slate-200 hover:border-makueni-blue transition-colors"
                    >
                      <Avatar className="h-10 w-10">
                        <AvatarImage alt={profile.name} />
                        <AvatarFallback className="bg-makueni-blue/10 text-makueni-blue font-bold text-sm">
                          {profile.name[0]}
                        </AvatarFallback>
                      </Avatar>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    className="w-52 rounded-xl p-1.5"
                    align="end"
                  >
                    <DropdownMenuLabel className="px-2 py-1.5">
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
                    {roleLinks.map(({ to, label, icon: Icon }) => (
                      <DropdownMenuItem
                        key={to}
                        onClick={() => navigate(to)}
                        className="rounded-lg cursor-pointer"
                      >
                        <Icon className="mr-2 h-4 w-4" /> {label}
                      </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={async () => {
                        await logout();
                        navigate("/", { replace: true });
                      }}
                      className="rounded-lg cursor-pointer text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" /> Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </>
            ) : (
              <Button
                onClick={() => navigate("/login")}
                className="h-10 font-bold uppercase tracking-widest text-xs rounded-xl px-6 bg-makueni-blue hover:bg-makueni-blue/90 text-white shadow-lg shadow-makueni-blue/20"
              >
                Staff Login
              </Button>
            )}
          </div>

          {/* Hamburger (mobile only) */}
          <button
            className="flex lg:hidden w-10 h-10 items-center justify-center rounded-lg hover:bg-slate-100 transition-colors"
            onClick={() => setIsOpen((v) => !v)}
            aria-label="Toggle Menu"
          >
            <AnimatePresence mode="wait" initial={false}>
              {isOpen ? (
                <motion.span
                  key="close"
                  initial={{ rotate: -90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: 90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <X className="h-5 w-5 text-slate-600" />
                </motion.span>
              ) : (
                <motion.span
                  key="menu"
                  initial={{ rotate: 90, opacity: 0 }}
                  animate={{ rotate: 0, opacity: 1 }}
                  exit={{ rotate: -90, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <Menu className="h-5 w-5 text-slate-600" />
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Makueni Blue Bar - Full Width */}
        <div className="h-1.5 w-full bg-makueni-blue"></div>
      </header>

      {/* ── Mobile Backdrop ──────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* ── Mobile Drawer ────────────────────────────────────────── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="drawer"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{
              type: "spring",
              stiffness: 320,
              damping: 32,
              mass: 0.8,
            }}
            className="fixed top-0 right-0 h-screen w-[80%] max-w-[320px] z-50 bg-white shadow-2xl flex flex-col lg:hidden"
          >
            {/* Drawer Header */}
            <div className="flex items-center justify-between px-6 pt-5 pb-4 border-b border-slate-100">
              <span className="font-black text-lg tracking-tighter text-slate-900">
                SAND SITES
              </span>
              <button
                onClick={() => setIsOpen(false)}
                className="w-9 h-9 flex items-center justify-center hover:bg-slate-50 rounded-full transition-colors"
              >
                <X className="h-5 w-5 text-slate-400" />
              </button>
            </div>

            {/* Nav Links */}
            <nav className="flex-1 overflow-y-auto px-6 py-6 space-y-1">
              {NAV_LINKS.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center h-11 px-3 rounded-lg text-sm font-semibold tracking-wide transition-colors ${
                    isActive(to)
                      ? "bg-secondary/10 text-secondary"
                      : "text-slate-700 hover:bg-slate-50 hover:text-secondary"
                  }`}
                >
                  {label}
                </Link>
              ))}

              {/* Role Links */}
              {roleLinks.length > 0 && (
                <>
                  <div className="pt-4 pb-1 px-3">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                      Staff
                    </p>
                  </div>
                  {roleLinks.map(({ to, label, icon: Icon }) => (
                    <Link
                      key={to}
                      to={to}
                      onClick={() => setIsOpen(false)}
                      className={`flex items-center gap-2 h-11 px-3 rounded-lg text-sm font-semibold transition-colors ${
                        isActive(to)
                          ? "bg-secondary/10 text-secondary"
                          : "text-slate-700 hover:bg-slate-50 hover:text-secondary"
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      {label}
                    </Link>
                  ))}
                </>
              )}

              {/* Login / User — sits right below the last link */}
              <div className="pt-4 space-y-3">
                {profile ? (
                  <>
                    <div className="flex items-center gap-3 px-3">
                      <Avatar className="h-9 w-9 border border-slate-200 flex-shrink-0">
                        <AvatarImage alt={profile.name} />
                        <AvatarFallback className="bg-slate-100 text-slate-500 text-sm font-bold">
                          {profile.name[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-800 truncate">
                          {profile.name}
                        </p>
                        <p className="text-xs text-slate-400 truncate">
                          {profile.email}
                        </p>
                      </div>
                    </div>
                    <Button
                      onClick={async () => {
                        await logout();
                        setIsOpen(false);
                        navigate("/", { replace: true });
                      }}
                      variant="outline"
                      className="w-full h-11 rounded-xl font-bold text-xs uppercase tracking-widest border-red-100 text-red-500 hover:bg-red-50 hover:border-red-200"
                    >
                      <LogOut className="mr-2 h-4 w-4" /> Sign Out
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={() => {
                      navigate("/login");
                      setIsOpen(false);
                    }}
                    variant="secondary"
                    className="w-full h-12 font-bold text-sm uppercase tracking-widest rounded-xl"
                  >
                    Staff Login
                  </Button>
                )}
              </div>
            </nav>

            {/* Footer */}
            <div className="px-6 py-4 border-t border-slate-100">
              <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em] text-center">
                © 2026 Sand Sites
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
