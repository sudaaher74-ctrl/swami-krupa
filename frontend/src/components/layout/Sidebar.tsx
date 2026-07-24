"use client";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  LayoutDashboard, Truck, Car, Users, UserCheck, Building2, Receipt,
  DollarSign, TrendingUp, CreditCard, Wrench, FolderOpen,
  BarChart3, Settings, LogOut, ChevronLeft, Package, ArrowLeftRight,
  Fuel, ShieldCheck, X, Menu,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/components/providers/AuthProvider";

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: number;
  section?: string;
}

const navItems: NavItem[] = [
  { href: "/dashboard",  label: "Dashboard",          icon: LayoutDashboard, section: "Main" },
  { href: "/trips",      label: "Trip Management",    icon: Truck,           section: "Operations" },
  { href: "/vehicles",   label: "Vehicle Management", icon: Car,             section: "Operations" },
  { href: "/drivers",    label: "Driver Management",  icon: UserCheck,       section: "Operations" },
  { href: "/customers",  label: "Customer Management",icon: Users,           section: "Operations" },
  { href: "/vendors",    label: "Vendor Management",  icon: Building2,       section: "Operations" },
  { href: "/invoices",   label: "Invoice Management", icon: Receipt,         section: "Finance" },
  { href: "/expenses",   label: "Expense Management", icon: DollarSign,      section: "Finance" },
  { href: "/income",     label: "Income Management",  icon: TrendingUp,      section: "Finance" },
  { href: "/payments",   label: "Payment Management", icon: CreditCard,      section: "Finance" },
  { href: "/fleet",      label: "Fleet Maintenance",  icon: Wrench,          section: "Fleet" },
  { href: "/documents",  label: "Document Management",icon: FolderOpen,      section: "Fleet" },
  { href: "/reports",    label: "Reports",            icon: BarChart3,       section: "Insights" },
  { href: "/settings",   label: "Settings",           icon: Settings,        section: "System" },
];

const sections = ["Main", "Operations", "Finance", "Fleet", "Insights", "System"];

interface SidebarProps {
  isOpen: boolean;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onClose: () => void;
}

export function Sidebar({ isOpen, isCollapsed, onToggleCollapse, onClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile backdrop */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden"
            onClick={onClose}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isCollapsed ? 72 : 260 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className={cn(
          "fixed top-0 left-0 h-full z-40 flex flex-col",
          "bg-[#0F172A] dark:bg-[#050813]",
          "border-r border-white/5",
          "shadow-2xl shadow-black/20",
          "transition-transform duration-300",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5 border-b border-white/10">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/30">
            <Truck className="w-5 h-5 text-white" />
          </div>
          <AnimatePresence mode="wait">
            {!isCollapsed && (
              <motion.div
                initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
                className="overflow-hidden"
              >
                <p className="text-white font-bold text-sm leading-tight">TMS ERP</p>
                <p className="text-slate-400 text-xs leading-tight">Transport System</p>
              </motion.div>
            )}
          </AnimatePresence>
          {/* Close btn on mobile */}
          <button onClick={onClose} className="ml-auto lg:hidden text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 scrollbar-hide space-y-0.5">
          {sections.map((section) => {
            const items = navItems.filter((i) => i.section === section);
            if (!items.length) return null;
            return (
              <div key={section} className="mb-1">
                {!isCollapsed && (
                  <p className="px-3 py-1.5 text-[10px] font-semibold text-slate-500 uppercase tracking-widest">
                    {section}
                  </p>
                )}
                {items.map((item) => {
                  const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
                  return (
                    <Link key={item.href} href={item.href} onClick={onClose}>
                      <motion.div
                        whileHover={{ x: 2 }}
                        className={cn(
                          "sidebar-item group relative",
                          active && "active",
                          isCollapsed && "justify-center px-0 py-2.5"
                        )}
                      >
                        <item.icon className={cn("w-5 h-5 flex-shrink-0", active ? "text-white" : "text-slate-500 group-hover:text-slate-300")} />
                        {!isCollapsed && (
                          <span className="truncate text-[13px]">{item.label}</span>
                        )}
                        {isCollapsed && (
                          <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-gray-900 text-white text-xs rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl">
                            {item.label}
                          </div>
                        )}
                        {item.badge && !isCollapsed && (
                          <span className="ml-auto bg-blue-500/20 text-blue-400 text-xs px-1.5 py-0.5 rounded-full">{item.badge}</span>
                        )}
                      </motion.div>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>

        {/* User + Logout */}
        <div className="border-t border-white/10 p-3 space-y-1">
          {!isCollapsed && user && (
            <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/5 mb-1">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user.name}</p>
                <p className="text-slate-400 text-[10px] capitalize">{user.role}</p>
              </div>
            </div>
          )}
          <button
            onClick={logout}
            className={cn("sidebar-item w-full text-red-400 hover:bg-red-500/10 hover:text-red-300", isCollapsed && "justify-center px-0")}
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!isCollapsed && <span className="text-[13px]">Logout</span>}
          </button>
        </div>

        {/* Collapse toggle (desktop only) */}
        <button
          onClick={onToggleCollapse}
          className="absolute -right-3 top-20 w-6 h-6 bg-white dark:bg-gray-800 rounded-full border border-slate-200 dark:border-gray-700 hidden lg:flex items-center justify-center shadow-sm hover:shadow-md transition-all"
        >
          <ChevronLeft className={cn("w-3 h-3 text-slate-500 transition-transform", isCollapsed && "rotate-180")} />
        </button>
      </motion.aside>
    </>
  );
}
