"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus, FileText, UserPlus, Building2, Truck, UserCheck,
  DollarSign, CreditCard, Upload, ArrowRightLeft,
} from "lucide-react";

const actions = [
  { label: "Create Trip",       icon: Plus,          href: "/trips?new=true",     color: "text-blue-600",   bg: "bg-blue-50 dark:bg-blue-900/20",    hover: "hover:bg-blue-100 dark:hover:bg-blue-900/30" },
  { label: "Generate Invoice",  icon: FileText,      href: "/invoices?new=true",  color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-900/20", hover: "hover:bg-purple-100 dark:hover:bg-purple-900/30" },
  { label: "Add Customer",      icon: UserPlus,      href: "/customers?new=true", color: "text-emerald-600",bg: "bg-emerald-50 dark:bg-emerald-900/20",hover: "hover:bg-emerald-100 dark:hover:bg-emerald-900/30" },
  { label: "Add Vendor",        icon: Building2,     href: "/vendors?new=true",   color: "text-orange-600", bg: "bg-orange-50 dark:bg-orange-900/20",  hover: "hover:bg-orange-100 dark:hover:bg-orange-900/30" },
  { label: "Add Vehicle",       icon: Truck,         href: "/vehicles?new=true",  color: "text-cyan-600",   bg: "bg-cyan-50 dark:bg-cyan-900/20",    hover: "hover:bg-cyan-100 dark:hover:bg-cyan-900/30" },
  { label: "Add Driver",        icon: UserCheck,     href: "/drivers?new=true",   color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-900/20", hover: "hover:bg-indigo-100 dark:hover:bg-indigo-900/30" },
  { label: "Record Expense",    icon: DollarSign,    href: "/expenses?new=true",  color: "text-red-600",    bg: "bg-red-50 dark:bg-red-900/20",      hover: "hover:bg-red-100 dark:hover:bg-red-900/30" },
  { label: "Receive Payment",   icon: CreditCard,    href: "/payments?new=true&type=received", color: "text-green-600",  bg: "bg-green-50 dark:bg-green-900/20",  hover: "hover:bg-green-100 dark:hover:bg-green-900/30" },
  { label: "Vendor Payment",    icon: ArrowRightLeft,href: "/payments?new=true&type=paid",     color: "text-amber-600",  bg: "bg-amber-50 dark:bg-amber-900/20",  hover: "hover:bg-amber-100 dark:hover:bg-amber-900/30" },
  { label: "Upload Document",   icon: Upload,        href: "/documents?new=true", color: "text-slate-600",  bg: "bg-slate-50 dark:bg-slate-800",     hover: "hover:bg-slate-100 dark:hover:bg-slate-700" },
];

export function QuickActions() {
  const router = useRouter();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
      {actions.map((action, i) => (
        <motion.button
          key={action.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => router.push(action.href)}
          className={`flex flex-col items-center gap-2.5 p-4 rounded-2xl border border-transparent ${action.bg} ${action.hover} transition-all duration-200 cursor-pointer group`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white dark:bg-gray-900 shadow-sm group-hover:shadow-md transition-shadow`}>
            <action.icon className={`w-5 h-5 ${action.color}`} />
          </div>
          <span className="text-xs font-semibold text-slate-700 dark:text-gray-300 text-center leading-tight">{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
