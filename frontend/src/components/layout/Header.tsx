"use client";
import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Bell, Search, ChevronDown, User, Settings, LogOut, X, Clock, Calendar } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";
import { cn, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";
import { useDebounce } from "@/hooks/useDebounce";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, logout } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentTime, setCurrentTime] = useState(new Date());
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000); // update every minute
    return () => clearInterval(timer);
  }, []);

  const debouncedSearch = useDebounce(searchQuery, 300);

  const { data: searchResults } = useQuery({
    queryKey: ["global-search", debouncedSearch],
    queryFn: async () => {
      if (!debouncedSearch || debouncedSearch.length < 2) return null;
      const { data } = await api.get(`/search?q=${debouncedSearch}&limit=4`);
      return data.data;
    },
    enabled: !!debouncedSearch && debouncedSearch.length >= 2,
  });

  const hasResults = searchResults && Object.values(searchResults).some((arr: unknown) => Array.isArray(arr) && (arr as unknown[]).length > 0);

  const handleSearchClose = () => {
    setShowSearch(false);
    setSearchQuery("");
  };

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
              {currentTime.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })}
            </span>
          </div>
          <div className="w-px h-4 bg-slate-200"></div>
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Clock className="w-4 h-4 text-slate-400" />
            <span className="font-medium text-[#111827]">
              {currentTime.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
            </span>
          </div>
        </div>

        {/* Search */}
        <div className="flex-1 max-w-md ml-auto lg:ml-8" ref={searchRef}>
          <div className="relative group">
            <button
              onClick={() => setShowSearch(true)}
              className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-400 bg-[#F8FAFC] border border-transparent rounded-xl hover:bg-slate-100 hover:border-slate-200 transition-all text-left group-hover:shadow-sm"
            >
              <Search className="w-4 h-4 text-slate-400 flex-shrink-0" />
              <span>Search anywhere...</span>
              <kbd className="ml-auto hidden sm:inline-flex px-1.5 py-0.5 text-[10px] font-medium text-slate-400 bg-white rounded border border-slate-200 shadow-sm shadow-slate-100/50">⌘K</kbd>
            </button>
          </div>

          {/* Search Modal */}
          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-slate-900/20 backdrop-blur-sm"
                onClick={handleSearchClose}
              >
                <motion.div
                  initial={{ y: -20, opacity: 0, scale: 0.95 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  exit={{ y: -20, opacity: 0, scale: 0.95 }}
                  transition={{ type: "spring", duration: 0.4, bounce: 0 }}
                  className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-[#E5E7EB]"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Search Input */}
                  <div className="flex items-center gap-3 px-5 py-4 border-b border-[#E5E7EB]">
                    <Search className="w-5 h-5 text-blue-500" />
                    <input
                      autoFocus
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search vehicles, trips, customers, invoices..."
                      className="flex-1 text-base bg-transparent outline-none text-[#111827] placeholder-slate-400 font-medium"
                    />
                    <button onClick={handleSearchClose} className="p-1 rounded-md hover:bg-slate-100 text-slate-400 transition-colors"><X className="w-5 h-5" /></button>
                  </div>

                  {/* Results */}
                  {hasResults && (
                    <div className="max-h-[60vh] overflow-y-auto p-3 space-y-3">
                      {searchResults?.customers?.length > 0 && (
                        <div>
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Customers</p>
                          {searchResults.customers.map((c: any) => (
                            <Link key={c._id} href={`/customers/${c._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] cursor-pointer transition-colors">
                              <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center text-blue-600 text-xs font-bold border border-blue-100">C</div>
                              <div><p className="text-sm font-medium text-[#111827]">{c.customerName}</p><p className="text-xs text-[#6B7280]">{c.phone}</p></div>
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults?.vehicles?.length > 0 && (
                        <div>
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Vehicles</p>
                          {searchResults.vehicles.map((v: any) => (
                            <Link key={v._id} href={`/vehicles/${v._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] cursor-pointer transition-colors">
                              <div className="w-8 h-8 bg-emerald-50 rounded-lg flex items-center justify-center text-emerald-600 text-xs font-bold border border-emerald-100">V</div>
                              <div><p className="text-sm font-medium text-[#111827]">{v.vehicleNumber}</p><p className="text-xs text-[#6B7280] capitalize">{v.vehicleType} • {v.status}</p></div>
                            </Link>
                          ))}
                        </div>
                      )}
                      {searchResults?.trips?.length > 0 && (
                        <div>
                          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider px-3 mb-2">Trips</p>
                          {searchResults.trips.map((t: any) => (
                            <Link key={t._id} href={`/trips/${t._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-[#F8FAFC] cursor-pointer transition-colors">
                              <div className="w-8 h-8 bg-purple-50 rounded-lg flex items-center justify-center text-purple-600 text-xs font-bold border border-purple-100">T</div>
                              <div><p className="text-sm font-medium text-[#111827]">{t.tripNumber}</p><p className="text-xs text-[#6B7280]">{t.loadingPoint} → {t.destination}</p></div>
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                  {searchQuery.length >= 2 && !hasResults && (
                    <div className="p-12 flex flex-col items-center justify-center text-center">
                      <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center mb-4 border border-slate-100">
                        <Search className="w-5 h-5 text-slate-300" />
                      </div>
                      <p className="text-[#111827] font-medium mb-1">No results found</p>
                      <p className="text-sm text-[#6B7280]">We couldn't find anything matching "{searchQuery}"</p>
                    </div>
                  )}
                  {!searchQuery && (
                    <div className="p-8 text-center text-slate-400 text-sm">Start typing to search across your workspace...</div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-3 pl-4">
        {/* Notifications */}
        <button className="relative p-2.5 rounded-xl hover:bg-[#F8FAFC] text-slate-500 hover:text-[#111827] transition-colors group">
          <Bell className="w-5 h-5 group-hover:rotate-12 transition-transform" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 border-2 border-white rounded-full" />
        </button>

        <div className="w-px h-6 bg-slate-200 mx-1 hidden sm:block"></div>

        {/* User Menu */}
        <div className="relative">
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
