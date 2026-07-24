"use client";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Plus, FileText, UserPlus, Building2, Truck, UserCheck,
  DollarSign, CreditCard, Upload, ArrowRightLeft,
} from "lucide-react";

const actions = [
  { label: "Create Trip", icon: Plus, href: "/trips?new=true", color: "text-blue-600", bg: "bg-blue-50/50", hover: "hover:bg-blue-50 hover:border-blue-200", iconBg: "bg-blue-100/50" },
  { label: "Generate Invoice", icon: FileText, href: "/invoices?new=true", color: "text-purple-600", bg: "bg-purple-50/50", hover: "hover:bg-purple-50 hover:border-purple-200", iconBg: "bg-purple-100/50" },
  { label: "Add Customer", icon: UserPlus, href: "/customers?new=true", color: "text-emerald-600", bg: "bg-emerald-50/50", hover: "hover:bg-emerald-50 hover:border-emerald-200", iconBg: "bg-emerald-100/50" },
  { label: "Add Vendor", icon: Building2, href: "/vendors?new=true", color: "text-orange-600", bg: "bg-orange-50/50", hover: "hover:bg-orange-50 hover:border-orange-200", iconBg: "bg-orange-100/50" },
  { label: "Add Vehicle", icon: Truck, href: "/vehicles?new=true", color: "text-cyan-600", bg: "bg-cyan-50/50", hover: "hover:bg-cyan-50 hover:border-cyan-200", iconBg: "bg-cyan-100/50" },
  { label: "Add Driver", icon: UserCheck, href: "/drivers?new=true", color: "text-indigo-600", bg: "bg-indigo-50/50", hover: "hover:bg-indigo-50 hover:border-indigo-200", iconBg: "bg-indigo-100/50" },
  { label: "Record Expense", icon: DollarSign, href: "/expenses?new=true", color: "text-rose-600", bg: "bg-rose-50/50", hover: "hover:bg-rose-50 hover:border-rose-200", iconBg: "bg-rose-100/50" },
  { label: "Receive Payment", icon: CreditCard, href: "/payments?new=true&type=received", color: "text-emerald-600", bg: "bg-emerald-50/50", hover: "hover:bg-emerald-50 hover:border-emerald-200", iconBg: "bg-emerald-100/50" },
  { label: "Vendor Payment", icon: ArrowRightLeft, href: "/payments?new=true&type=paid", color: "text-amber-600", bg: "bg-amber-50/50", hover: "hover:bg-amber-50 hover:border-amber-200", iconBg: "bg-amber-100/50" },
  { label: "Upload Document", icon: Upload, href: "/documents?new=true", color: "text-slate-600", bg: "bg-slate-50/50", hover: "hover:bg-slate-50 hover:border-slate-200", iconBg: "bg-slate-200/50" },
];

export function QuickActions() {
  const router = useRouter();
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
      {actions.map((action, i) => (
        <motion.button
          key={action.label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.04 }}
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => router.push(action.href)}
          className={`flex flex-col items-center gap-3 p-4 rounded-2xl border border-[#E5E7EB] bg-white shadow-sm hover:shadow-md ${action.hover} transition-all duration-300 group cursor-pointer`}
        >
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${action.iconBg} group-hover:scale-110 transition-transform duration-300`}>
            <action.icon className={`w-5 h-5 ${action.color}`} />
          </div>
          <span className="text-xs font-semibold text-slate-700 text-center leading-tight">{action.label}</span>
        </motion.button>
      ))}
    </div>
  );
}
