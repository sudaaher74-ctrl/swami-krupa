"use client";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Settings, LogOut, Clock, Calendar } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import Link from "next/link";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setShowUserMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <header className="sticky top-0 z-20 h-[72px] bg-white/90 backdrop-blur-xl border-b border-[#E5E7EB] flex items-center justify-between gap-4 px-4 md:px-8">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile menu button */}
        <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 transition-colors text-slate-600">
          <Menu className="w-5 h-5" />
        </button>

        {/* Date & Time (Desktop only) */}
        <div className="hidden lg:flex items-center gap-6">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Calendar className="w-4 h-4 text-slate-400" />
            <span className="font-medium text-[#111827]">
              {currentTime.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}
            </span>
          </div>
          <div className="w-px h-4 bg-slate-200"></div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="font-medium text-[#111827]">
              {currentTime.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
            </span>
          </div>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 pl-4">
        <div className="relative" ref={menuRef}>
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-3 pl-2 pr-1 py-1.5 rounded-full hover:bg-[#F8FAFC] transition-colors border border-transparent hover:border-slate-200"
          >
            <div className="hidden md:block text-right">
              <p className="text-sm font-semibold text-[#111827] leading-tight">{user?.name}</p>
              <p className="text-xs text-[#6B7280] capitalize font-medium">{user?.role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-900 flex items-center justify-center text-white text-sm font-bold shadow-sm">
              {user?.name.slice(0, 2).toUpperCase() || "AD"}
            </div>
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.15 }}
                className="absolute right-0 top-full mt-2 w-56 bg-white rounded-2xl shadow-xl border border-[#E5E7EB] overflow-hidden z-50 p-2"
              >
                <div className="px-3 py-3 border-b border-slate-100 mb-2">
                  <p className="text-sm font-semibold text-[#111827] truncate">{user?.name}</p>
                  <p className="text-xs text-[#6B7280] truncate mt-0.5">{user?.email}</p>
                </div>
                <div className="space-y-1">
                  <Link href="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-[#F8FAFC] hover:text-[#111827] transition-colors">
                    <Settings className="w-4 h-4 text-slate-400" /> Settings
                  </Link>
                  <button onClick={logout} className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors">
                    <LogOut className="w-4 h-4 text-red-500" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
