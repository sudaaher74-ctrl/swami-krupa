"use client";
import { motion } from "framer-motion";
import { ArrowUpRight, ArrowDownRight, Minus } from "lucide-react";
import { cn, formatCurrency } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: number | string;
  icon: React.ElementType;
  color: string;
  bgColor: string;
  format?: "currency" | "number" | "text";
  trend?: number;
  subtitle?: string;
  delay?: number;
}

export function KPICard({
  title, value, icon: Icon, color, bgColor, format = "number", trend, subtitle, delay = 0,
}: KPICardProps) {
  const formattedValue =
    format === "currency" && typeof value === "number"
      ? formatCurrency(value)
      : typeof value === "number"
      ? value.toLocaleString("en-IN")
      : value;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4, ease: "easeOut" }}
      className="kpi-card"
    >
      <div className="flex items-start justify-between">
        <div className={cn("w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0", bgColor)}>
          <Icon className={cn("w-5 h-5", color)} />
        </div>
        {trend !== undefined && (
          <div className={cn("flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-full",
            trend > 0 ? "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/20 dark:text-emerald-400"
            : trend < 0 ? "bg-red-50 text-red-600 dark:bg-red-900/20 dark:text-red-400"
            : "bg-slate-100 text-slate-500 dark:bg-gray-800 dark:text-gray-400"
          )}>
            {trend > 0 ? <ArrowUpRight className="w-3 h-3" /> : trend < 0 ? <ArrowDownRight className="w-3 h-3" /> : <Minus className="w-3 h-3" />}
            {Math.abs(trend)}%
          </div>
        )}
      </div>

      <div className="mt-4">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: delay + 0.2 }}
          className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight"
        >
          {formattedValue}
        </motion.p>
        <p className="text-sm text-slate-500 dark:text-gray-400 mt-0.5 font-medium">{title}</p>
        {subtitle && <p className="text-xs text-slate-400 dark:text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </motion.div>
  );
}

export function KPICardSkeleton() {
  return (
    <div className="kpi-card">
      <div className="flex items-start justify-between">
        <div className="skeleton w-11 h-11 rounded-xl" />
      </div>
      <div className="mt-4 space-y-2">
        <div className="skeleton h-8 w-28 rounded-lg" />
        <div className="skeleton h-4 w-36 rounded-lg" />
      </div>
    </div>
  );
}
