"use client";
import { useState, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, Bell, Sun, Moon, Search, ChevronDown, User, Settings, LogOut, X } from "lucide-react";
import { useTheme } from "next-themes";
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
  const { theme, setTheme } = useTheme();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();
  const searchRef = useRef<HTMLDivElement>(null);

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
    <header className="sticky top-0 z-20 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-slate-200 dark:border-gray-800 flex items-center gap-4 px-4 md:px-6">
      {/* Mobile menu button */}
      <button onClick={onMenuClick} className="lg:hidden p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors">
        <Menu className="w-5 h-5 text-slate-600 dark:text-gray-400" />
      </button>

      {/* Search */}
      <div className="flex-1 max-w-lg" ref={searchRef}>
        <div className="relative">
          <button
            onClick={() => setShowSearch(true)}
            className="flex items-center gap-2 w-full px-3 py-2 text-sm text-slate-400 dark:text-gray-500 bg-slate-100 dark:bg-gray-800 rounded-xl hover:bg-slate-200 dark:hover:bg-gray-700 transition-colors text-left"
          >
            <Search className="w-4 h-4 flex-shrink-0" />
            <span>Search vehicles, trips, customers…</span>
            <kbd className="ml-auto hidden sm:inline-flex px-1.5 py-0.5 text-[10px] bg-white dark:bg-gray-700 rounded border border-slate-200 dark:border-gray-600">⌘K</kbd>
          </button>
        </div>

        {/* Search Modal */}
        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/50 backdrop-blur-sm"
              onClick={handleSearchClose}
            >
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-gray-700"
                onClick={(e) => e.stopPropagation()}
              >
                {/* Search Input */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-slate-100 dark:border-gray-800">
                  <Search className="w-5 h-5 text-slate-400" />
                  <input
                    autoFocus
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search vehicles, trips, customers, invoices..."
                    className="flex-1 text-sm bg-transparent outline-none text-slate-900 dark:text-white placeholder-slate-400"
                  />
                  <button onClick={handleSearchClose}><X className="w-5 h-5 text-slate-400" /></button>
                </div>

                {/* Results */}
                {hasResults && (
                  <div className="max-h-96 overflow-y-auto p-3 space-y-2">
                    {searchResults?.customers?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase px-2 mb-1">Customers</p>
                        {searchResults.customers.map((c: { _id: string; customerCode: string; customerName: string; phone: string }) => (
                          <Link key={c._id} href={`/customers/${c._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 cursor-pointer">
                            <div className="w-7 h-7 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center text-blue-600 text-xs font-bold">C</div>
                            <div><p className="text-sm text-slate-900 dark:text-white">{c.customerName}</p><p className="text-xs text-slate-400">{c.phone}</p></div>
                          </Link>
                        ))}
                      </div>
                    )}
                    {searchResults?.vehicles?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase px-2 mb-1">Vehicles</p>
                        {searchResults.vehicles.map((v: { _id: string; vehicleNumber: string; vehicleType: string; status: string }) => (
                          <Link key={v._id} href={`/vehicles/${v._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 cursor-pointer">
                            <div className="w-7 h-7 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center text-emerald-600 text-xs font-bold">V</div>
                            <div><p className="text-sm text-slate-900 dark:text-white">{v.vehicleNumber}</p><p className="text-xs text-slate-400 capitalize">{v.vehicleType} • {v.status}</p></div>
                          </Link>
                        ))}
                      </div>
                    )}
                    {searchResults?.trips?.length > 0 && (
                      <div>
                        <p className="text-[10px] font-semibold text-slate-400 uppercase px-2 mb-1">Trips</p>
                        {searchResults.trips.map((t: { _id: string; tripNumber: string; loadingPoint: string; destination: string; status: string }) => (
                          <Link key={t._id} href={`/trips/${t._id}`} onClick={handleSearchClose} className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 cursor-pointer">
                            <div className="w-7 h-7 bg-purple-100 dark:bg-purple-900/30 rounded-lg flex items-center justify-center text-purple-600 text-xs font-bold">T</div>
                            <div><p className="text-sm text-slate-900 dark:text-white">{t.tripNumber}</p><p className="text-xs text-slate-400">{t.loadingPoint} → {t.destination}</p></div>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {searchQuery.length >= 2 && !hasResults && (
                  <div className="p-8 text-center text-slate-400 text-sm">No results found for &quot;{searchQuery}&quot;</div>
                )}
                {!searchQuery && (
                  <div className="p-4 text-center text-slate-400 text-sm">Start typing to search...</div>
                )}
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-2">
        {/* Theme Toggle */}
        <button
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
        >
          {theme === "dark" ? (
            <Sun className="w-5 h-5 text-amber-400" />
          ) : (
            <Moon className="w-5 h-5 text-slate-500" />
          )}
        </button>

        {/* Notifications */}
        <button className="relative p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors">
          <Bell className="w-5 h-5 text-slate-500 dark:text-gray-400" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>

        {/* User Menu */}
        <div className="relative">
          <button
            onClick={() => setShowUserMenu(!showUserMenu)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold">
              {user?.name.slice(0, 2).toUpperCase() || "AD"}
            </div>
            <div className="hidden md:block text-left">
              <p className="text-sm font-semibold text-slate-800 dark:text-white leading-tight">{user?.name}</p>
              <p className="text-xs text-slate-400 capitalize">{user?.role}</p>
            </div>
            <ChevronDown className="w-4 h-4 text-slate-400 hidden md:block" />
          </button>

          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                className="absolute right-0 top-full mt-2 w-52 bg-white dark:bg-gray-900 rounded-2xl shadow-xl border border-slate-200 dark:border-gray-700 overflow-hidden z-50"
              >
                <div className="p-3 border-b border-slate-100 dark:border-gray-800">
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{user?.name}</p>
                  <p className="text-xs text-slate-400">{user?.email}</p>
                </div>
                <div className="p-2">
                  <Link href="/settings" onClick={() => setShowUserMenu(false)} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-slate-700 dark:text-gray-300 hover:bg-slate-100 dark:hover:bg-gray-800">
                    <Settings className="w-4 h-4" /> Settings
                  </Link>
                  <button onClick={logout} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 w-full">
                    <LogOut className="w-4 h-4" /> Sign Out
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
