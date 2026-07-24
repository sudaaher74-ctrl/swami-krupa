import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { format } from "date-fns";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number, currency = "INR"): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatDate(date: string | Date, fmt = "dd MMM yyyy"): string {
  if (!date) return "—";
  return format(new Date(date), fmt);
}

export function formatDateTime(date: string | Date): string {
  if (!date) return "—";
  return format(new Date(date), "dd MMM yyyy, hh:mm a");
}

export function getStatusColor(status: string): string {
  const map: Record<string, string> = {
    pending:   "badge-pending",
    running:   "badge-running",
    delivered: "badge-delivered",
    completed: "badge-completed",
    cancelled: "badge-cancelled",
    draft:     "badge-draft",
    sent:      "badge-sent",
    paid:      "badge-paid",
    partial:   "badge-partial",
    overdue:   "badge-overdue",
    available: "badge-completed",
    on_trip:   "badge-running",
    maintenance: "badge-pending",
    inactive:  "badge-cancelled",
  };
  return map[status] || "badge-draft";
}

export function capitalize(str: string): string {
  return str.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

export function getInitials(name: string): string {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function getDaysUntil(date: string | Date): number {
  const diff = new Date(date).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
}

export function getExpiryStatus(date: string | Date): "expired" | "critical" | "warning" | "ok" {
  const days = getDaysUntil(date);
  if (days < 0) return "expired";
  if (days <= 7) return "critical";
  if (days <= 30) return "warning";
  return "ok";
}

export function numberWithCommas(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export function truncate(str: string, len = 30): string {
  return str.length > len ? str.slice(0, len) + "…" : str;
}
