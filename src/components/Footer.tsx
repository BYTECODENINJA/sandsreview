import React from "react";
import { Link } from "react-router-dom";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Instagram,
  ExternalLink,
} from "lucide-react";
import { MakueniLogo } from "@/components/MakueniLogo";

import { useAuth } from "@/lib/AuthContext";

export function Footer() {
  const { isAdmin, isOfficer } = useAuth();
  if (isAdmin || isOfficer) return null;
  return (
    <footer className="bg-makueni-blue text-slate-300 pt-16 pb-8">
      <div className="container mx-auto px-4 md:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          <div className="space-y-6">
            <Link to="/" className="flex items-center space-x-2 text-white">
              <div className="p-1 rounded-xl shadow-sm overflow-hidden w-14 h-14 flex items-center justify-center">
                <MakueniLogo size="lg" className="h-14 w-14" />
              </div>
              <span className="font-bold text-2xl tracking-tight">
                SAND SITES{" "}
              </span>
            </Link>
            <p className="text-sm leading-relaxed">
              Sustainable sand management platform. Protecting our rivers,
              empowering our people.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Quick Links</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <Link to="/" className="hover:text-primary transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="hover:text-primary transition-colors"
                >
                  Sand Sites
                </Link>
              </li>
              <li>
                <Link
                  to="/blog"
                  className="hover:text-primary transition-colors"
                >
                  Latest News
                </Link>
              </li>
              <li>
                <Link
                  to="/report"
                  className="hover:text-primary transition-colors"
                >
                  Feedback
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Resources</h4>
            <ul className="space-y-4 text-sm">
              <li>
                <a
                  href="http://www.makuenisandauthority.go.ke"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  Makueni Sand Authority <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://makueni.go.ke"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 hover:text-primary transition-colors"
                >
                  County Government of Makueni{" "}
                  <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <Link
                  to="/privacy"
                  className="hover:text-primary transition-colors"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  to="/terms"
                  className="hover:text-primary transition-colors"
                >
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-bold text-lg mb-6">Contact Us</h4>
            <ul className="space-y-4 text-sm">
              <li className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary shrink-0" />
                <span>Wote, Makueni County, Kenya</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="h-5 w-5 text-primary shrink-0" />
                <span>
                  <a
                    href="tel:+254708274061"
                    className="hover:text-primary transition-colors"
                  >
                    +254 708274061
                  </a>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="h-5 w-5 text-primary shrink-0" />
                <span>
                  <a
                    href="mailto:info@makuenisandauthority.go.ke"
                    className="hover:text-primary transition-colors "
                  >
                    info@makuenisandauthority.go.ke
                  </a>
                </span>
              </li>
            </ul>
            <div className="flex gap-4 mt-8">
              <a
                href="#"
                className="p-2 bg-slate-800 rounded-full hover:bg-primary hover:text-slate-900 transition-all"
              >
                <Facebook className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="p-2 bg-slate-800 rounded-full hover:bg-primary hover:text-slate-900 transition-all"
              >
                <Twitter className="h-4 w-4" />
              </a>
              <a
                href="#"
                className="p-2 bg-slate-800 rounded-full hover:bg-primary hover:text-slate-900 transition-all"
              >
                <Instagram className="h-4 w-4" />
              </a>
            </div>
          </div>
        </div>

        <div className="pt-8 border-t border-slate-800 text-center text-xs opacity-50">
          <p>© {new Date().getFullYear()} SAND SITE. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
