import React, { useState, useRef, useEffect } from "react";
import { Phone, Mail, MapPin, ChevronDown } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";

export function ContactBar() {
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isOnDashboard =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/officer");
  if (isOnDashboard) return null;

  return (
    <div className="hidden md:block bg-emerald-600 text-white py-2 px-4 md:px-8 relative z-[99999]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        {/* Contact Info */}
        <div className="ml-80 flex items-center gap-6 text-sm flex-wrap">
          {/* Phone */}
          <div className="ml-4 flex items-center gap-2 hover:opacity-80 transition">
            <Phone size={16} />
            <span>+254 708 274061</span>
          </div>

          {/* Email */}
          <div className="flex items-center gap-2 hover:opacity-80 transition cursor-pointer">
            <Mail size={16} />
            <a
              href="mailto:info@makuenisandauthority.go.ke"
              className="hover:underline"
            >
              info@makuenisandauthority.go.ke
            </a>
          </div>

          {/* Address */}
          <div className="flex items-center gap-2 hover:opacity-80 transition">
            <MapPin size={16} />
            <span>P.O BOX 183 - 90300 Makueni</span>
          </div>
        </div>
      </div>
    </div>
  );
}
