"use client";
import { useQuery } from "@tanstack/react-query";
import {
  IndianRupee, TrendingUp, TrendingDown, Wallet, Users, Building2,
  Truck, UserCheck, MapPin, CheckCircle, XCircle, Clock, Fuel,
  AlertCircle, CreditCard, Package, BarChart3,
} from "lucide-react";
import { KPICard, KPICardSkeleton } from "@/components/dashboard/KPICard";
import { RevenueExpenseChart, ProfitTrendChart, ExpenseCategoryChart, TripStatusChart } from "@/components/dashboard/Charts";
import { QuickActions } from "@/components/dashboard/QuickActions";
import api from "@/lib/api";
import { motion } from "framer-motion";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard");
      return data.data;
    },
    refetchInterval: 60000, // refresh every minute
  });

  const kpis = data?.kpis;
  const charts = data?.charts;

  const kpiGroups = [
    {
      title: "Revenue & Profit",
      cards: [
        { title: "Today's Revenue",   value: kpis?.todayRevenue || 0,   icon: IndianRupee, color: "text-blue-600",   bgColor: "bg-blue-50 dark:bg-blue-900/20",   format: "currency" as const },
        { title: "Monthly Revenue",   value: kpis?.monthRevenue || 0,   icon: TrendingUp,  color: "text-emerald-600",bgColor: "bg-emerald-50 dark:bg-emerald-900/20",format: "currency" as const, trend: 12 },
        { title: "Total Revenue",     value: kpis?.totalRevenue || 0,   icon: BarChart3,   color: "text-indigo-600", bgColor: "bg-indigo-50 dark:bg-indigo-900/20", format: "currency" as const },
        { title: "Total Profit",      value: kpis?.totalProfit || 0,    icon: Wallet,      color: "text-green-600",  bgColor: "bg-green-50 dark:bg-green-900/20",  format: "currency" as const, trend: 8 },
      ],
    },
    {
      title: "Expenses",
      cards: [
        { title: "Today's Expenses",  value: kpis?.todayExpenses || 0,  icon: TrendingDown,color: "text-red-500",    bgColor: "bg-red-50 dark:bg-red-900/20",    format: "currency" as const },
        { title: "Monthly Expenses",  value: kpis?.monthExpenses || 0,  icon: CreditCard,  color: "text-orange-500", bgColor: "bg-orange-50 dark:bg-orange-900/20",format: "currency" as const },
        { title: "Pending Payments",  value: kpis?.pendingPayments || 0,icon: Clock,       color: "text-amber-600",  bgColor: "bg-amber-50 dark:bg-amber-900/20",  format: "currency" as const },
        { title: "Outstanding",       value: kpis?.outstandingAmount||0, icon: AlertCircle, color: "text-red-600",   bgColor: "bg-red-50 dark:bg-red-900/20",    format: "currency" as const },
      ],
    },
    {
      title: "Fleet & People",
      cards: [
        { title: "Total Customers",   value: kpis?.totalCustomers || 0, icon: Users,       color: "text-purple-600", bgColor: "bg-purple-50 dark:bg-purple-900/20" },
        { title: "Total Vendors",     value: kpis?.totalVendors || 0,   icon: Building2,   color: "text-cyan-600",   bgColor: "bg-cyan-50 dark:bg-cyan-900/20" },
        { title: "Total Vehicles",    value: kpis?.totalVehicles || 0,  icon: Truck,       color: "text-blue-600",   bgColor: "bg-blue-50 dark:bg-blue-900/20" },
        { title: "Available Vehicles",value: kpis?.availableVehicles||0,icon: CheckCircle, color: "text-emerald-600",bgColor: "bg-emerald-50 dark:bg-emerald-900/20" },
      ],
    },
    {
      title: "Trips Today",
      cards: [
        { title: "Vehicles on Trip",  value: kpis?.vehiclesOnTrip || 0, icon: Package,     color: "text-blue-600",   bgColor: "bg-blue-50 dark:bg-blue-900/20" },
        { title: "Drivers Available", value: kpis?.driversAvailable||0, icon: UserCheck,   color: "text-green-600",  bgColor: "bg-green-50 dark:bg-green-900/20" },
        { title: "Running Trips",     value: kpis?.runningTrips || 0,   icon: MapPin,      color: "text-indigo-600", bgColor: "bg-indigo-50 dark:bg-indigo-900/20" },
        { title: "Completed Trips",   value: kpis?.completedTrips || 0, icon: CheckCircle, color: "text-emerald-600",bgColor: "bg-emerald-50 dark:bg-emerald-900/20" },
      ],
    },
  ];

  const tripStatusData = [
    { label: "Pending",   count: kpis?.todayTrips || 0 },
    { label: "Running",   count: kpis?.runningTrips || 0 },
    { label: "Delivered", count: Math.floor((kpis?.completedTrips || 0) * 0.3) },
    { label: "Completed", count: kpis?.completedTrips || 0 },
    { label: "Cancelled", count: kpis?.cancelledTrips || 0 },
  ];

  const monthlyChartData = (charts?.monthly || []).map((m: { label: string; revenue: number; expenses: number }) => ({
    ...m,
    profit: (m.revenue || 0) - (m.expenses || 0),
  }));

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Dashboard</h1>
          <p className="text-sm text-slate-500 dark:text-gray-400 mt-0.5">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 bg-emerald-50 dark:bg-emerald-900/20 px-3 py-1.5 rounded-full font-medium">
            <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            Live Data
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-gray-800">
        <h2 className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-4">Quick Actions</h2>
        <QuickActions />
      </div>

      {/* KPI Groups */}
      {kpiGroups.map((group, gi) => (
        <div key={group.title}>
          <h2 className="text-sm font-semibold text-slate-500 dark:text-gray-400 uppercase tracking-wider mb-3">{group.title}</h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {isLoading
              ? Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
              : group.cards.map((card, i) => (
                  <KPICard key={card.title} {...card} delay={gi * 0.1 + i * 0.05} />
                ))}
          </div>
        </div>
      ))}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Revenue vs Expenses */}
        <div className="xl:col-span-2 bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-gray-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Revenue vs Expenses</h3>
              <p className="text-xs text-slate-400 dark:text-gray-500">Last 12 months</p>
            </div>
          </div>
          {isLoading ? (
            <div className="skeleton h-64 rounded-xl" />
          ) : (
            <RevenueExpenseChart data={monthlyChartData} />
          )}
        </div>

        {/* Expense by Category */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-gray-800">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Expense Categories</h3>
            <p className="text-xs text-slate-400 dark:text-gray-500">This month</p>
          </div>
          {isLoading ? (
            <div className="skeleton h-52 rounded-xl" />
          ) : (
            <ExpenseCategoryChart data={charts?.expenseByCategory || []} />
          )}
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {/* Profit Trend */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-gray-800">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Profit Trend</h3>
            <p className="text-xs text-slate-400 dark:text-gray-500">Last 12 months</p>
          </div>
          {isLoading ? <div className="skeleton h-52 rounded-xl" /> : <ProfitTrendChart data={monthlyChartData} />}
        </div>

        {/* Trip Analytics */}
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-5 shadow-sm border border-slate-100 dark:border-gray-800">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Trip Analytics</h3>
            <p className="text-xs text-slate-400 dark:text-gray-500">Status breakdown</p>
          </div>
          {isLoading ? <div className="skeleton h-52 rounded-xl" /> : <TripStatusChart data={tripStatusData} />}
        </div>
      </div>
    </div>
  );
}
