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
 { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard, section: "Main" },
 { href: "/trips", label: "Trip Management", icon: Truck, section: "Operations" },
 { href: "/vehicles", label: "Vehicle Management", icon: Car, section: "Operations" },
 { href: "/drivers", label: "Driver Management", icon: UserCheck, section: "Operations" },
 { href: "/customers", label: "Customer Management",icon: Users, section: "Operations" },
 { href: "/vendors", label: "Vendor Management", icon: Building2, section: "Operations" },
 { href: "/invoices", label: "Invoice Management", icon: Receipt, section: "Finance" },
 { href: "/expenses", label: "Expense Management", icon: DollarSign, section: "Finance" },
 { href: "/income", label: "Income Management", icon: TrendingUp, section: "Finance" },
 { href: "/payments", label: "Payment Management", icon: CreditCard, section: "Finance" },
 { href: "/fleet", label: "Fleet Maintenance", icon: Wrench, section: "Fleet" },
 { href: "/documents", label: "Document Management",icon: FolderOpen, section: "Fleet" },
 { href: "/reports", label: "Reports", icon: BarChart3, section: "Insights" },
 { href: "/settings", label: "Settings", icon: Settings, section: "System" },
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

 return (
 <>
 {/* Mobile backdrop */}
 <AnimatePresence>
 {isOpen && (
 <motion.div
 initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
 className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-30 lg:hidden"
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
 "bg-white",
 "border-r border-[#E5E7EB]",
 "transition-transform duration-300",
 isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
 )}
 >
 {/* Logo */}
 <div className="flex items-center gap-3 px-4 py-5 border-b border-[#E5E7EB]">
 <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-sm shadow-blue-200">
 <Truck className="w-5 h-5 text-white" />
 </div>
 <AnimatePresence mode="wait">
 {!isCollapsed && (
 <motion.div
 initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }}
 className="overflow-hidden"
 >
 <p className="text-[#111827] font-bold text-[15px] leading-tight tracking-tight">TMS ERP</p>
 <p className="text-slate-500 text-[11px] leading-tight font-medium uppercase tracking-wider mt-0.5">Transport System</p>
 </motion.div>
 )}
 </AnimatePresence>
 {/* Close btn on mobile */}
 <button onClick={onClose} className="ml-auto lg:hidden text-slate-400 hover:text-[#111827] p-1 rounded-md hover:bg-slate-100 transition-colors">
 <X className="w-5 h-5" />
 </button>
 </div>

 {/* Navigation */}
 <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-hide space-y-1">
 {sections.map((section) => {
 const items = navItems.filter((i) => i.section === section);
 if (!items.length) return null;
 return (
 <div key={section} className="mb-4 last:mb-0">
 {!isCollapsed && (
 <p className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-0.5">
 {section}
 </p>
 )}
 <div className="space-y-0.5">
 {items.map((item) => {
 const active = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
 return (
 <Link key={item.href} href={item.href} onClick={onClose}>
 <motion.div
 className={cn(
 "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group relative",
 active 
 ? "bg-blue-50 text-blue-700" 
 : "text-slate-600 hover:bg-[#F8FAFC] hover:text-[#111827]",
 isCollapsed && "justify-center px-0 py-3"
 )}
 >
 <item.icon className={cn(
 "w-5 h-5 flex-shrink-0 transition-colors", 
 active ? "text-blue-600" : "text-slate-400 group-hover:text-slate-600"
 )} />
 {!isCollapsed && (
 <span className={cn("truncate text-[13px] font-medium", active && "font-semibold")}>{item.label}</span>
 )}
 {isCollapsed && (
 <div className="absolute left-full ml-3 px-2.5 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-lg opacity-0 group-hover:opacity-100 pointer-events-none whitespace-nowrap z-50 shadow-xl shadow-slate-200">
 {item.label}
 </div>
 )}
 {item.badge && !isCollapsed && (
 <span className={cn(
 "ml-auto text-[10px] font-bold px-2 py-0.5 rounded-full",
 active ? "bg-blue-100 text-blue-700" : "bg-slate-100 text-slate-500"
 )}>{item.badge}</span>
 )}
 </motion.div>
 </Link>
 );
 })}
 </div>
 </div>
 );
 })}
 </nav>

 {/* Collapse toggle (desktop only) */}
 <button
 onClick={onToggleCollapse}
 className="absolute -right-3.5 top-20 w-7 h-7 bg-white rounded-full border border-[#E5E7EB] hidden lg:flex items-center justify-center shadow-sm hover:shadow text-slate-400 hover:text-slate-600 transition-all z-50"
 >
 <ChevronLeft className={cn("w-4 h-4 transition-transform", isCollapsed && "rotate-180")} />
 </button>
 </motion.aside>
 </>
 );
}
