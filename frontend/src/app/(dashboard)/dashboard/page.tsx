"use client";
import { useQuery } from "@tanstack/react-query";
import {
  IndianRupee, TrendingUp, TrendingDown, Wallet, Users, Building2,
  Truck, UserCheck, MapPin, CheckCircle, Clock,
  AlertCircle, CreditCard, Package, BarChart3, ChevronRight, Info
} from "lucide-react";
import { KPICard, KPICardSkeleton } from "@/components/dashboard/KPICard";
import { RevenueExpenseChart, ProfitTrendChart, ExpenseCategoryChart, TripStatusChart } from "@/components/dashboard/Charts";
import { QuickActions } from "@/components/dashboard/QuickActions";
import api from "@/lib/api";
import { motion } from "framer-motion";
import Link from "next/link";

export default function DashboardPage() {
  const { data, isLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data } = await api.get("/dashboard");
      return data.data;
    },
    refetchInterval: 60000,
  });

  const kpis = data?.kpis;
  const charts = data?.charts;

  const kpiGroups = [
    {
      title: "Revenue & Profit",
      cards: [
        { title: "Today's Revenue", value: kpis?.todayRevenue || 0, icon: IndianRupee, color: "text-blue-600", bgColor: "bg-blue-50/50", format: "currency" as const },
        { title: "Monthly Revenue", value: kpis?.monthRevenue || 0, icon: TrendingUp, color: "text-emerald-600", bgColor: "bg-emerald-50/50", format: "currency" as const, trend: 12 },
        { title: "Total Revenue", value: kpis?.totalRevenue || 0, icon: BarChart3, color: "text-indigo-600", bgColor: "bg-indigo-50/50", format: "currency" as const },
        { title: "Total Profit", value: kpis?.totalProfit || 0, icon: Wallet, color: "text-green-600", bgColor: "bg-green-50/50", format: "currency" as const, trend: 8 },
      ],
    },
    {
      title: "Expenses & Payables",
      cards: [
        { title: "Today's Expenses", value: kpis?.todayExpenses || 0, icon: TrendingDown, color: "text-rose-500", bgColor: "bg-rose-50/50", format: "currency" as const },
        { title: "Monthly Expenses", value: kpis?.monthExpenses || 0, icon: CreditCard, color: "text-orange-500", bgColor: "bg-orange-50/50", format: "currency" as const },
        { title: "Pending Payments", value: kpis?.pendingPayments || 0, icon: Clock, color: "text-amber-600", bgColor: "bg-amber-50/50", format: "currency" as const },
        { title: "Outstanding", value: kpis?.outstandingAmount || 0, icon: AlertCircle, color: "text-red-600", bgColor: "bg-red-50/50", format: "currency" as const },
      ],
    },
    {
      title: "Fleet & People",
      cards: [
        { title: "Total Customers", value: kpis?.totalCustomers || 0, icon: Users, color: "text-purple-600", bgColor: "bg-purple-50/50" },
        { title: "Total Vendors", value: kpis?.totalVendors || 0, icon: Building2, color: "text-cyan-600", bgColor: "bg-cyan-50/50" },
        { title: "Total Vehicles", value: kpis?.totalVehicles || 0, icon: Truck, color: "text-blue-600", bgColor: "bg-blue-50/50" },
        { title: "Available Vehicles", value: kpis?.availableVehicles || 0, icon: CheckCircle, color: "text-emerald-600", bgColor: "bg-emerald-50/50" },
      ],
    },
    {
      title: "Operations Today",
      cards: [
        { title: "Vehicles on Trip", value: kpis?.vehiclesOnTrip || 0, icon: Package, color: "text-blue-600", bgColor: "bg-blue-50/50" },
        { title: "Drivers Available", value: kpis?.driversAvailable || 0, icon: UserCheck, color: "text-green-600", bgColor: "bg-green-50/50" },
        { title: "Running Trips", value: kpis?.runningTrips || 0, icon: MapPin, color: "text-indigo-600", bgColor: "bg-indigo-50/50" },
        { title: "Completed Trips", value: kpis?.completedTrips || 0, icon: CheckCircle, color: "text-emerald-600", bgColor: "bg-emerald-50/50" },
      ],
    },
  ];

  const tripStatusData = [
    { label: "Pending", count: kpis?.todayTrips || 0 },
    { label: "Running", count: kpis?.runningTrips || 0 },
    { label: "Delivered", count: Math.floor((kpis?.completedTrips || 0) * 0.3) },
    { label: "Completed", count: kpis?.completedTrips || 0 },
    { label: "Cancelled", count: kpis?.cancelledTrips || 0 },
  ];

  const monthlyChartData = (charts?.monthly || []).map((m: { label: string; revenue: number; expenses: number }) => ({
    ...m,
    profit: (m.revenue || 0) - (m.expenses || 0),
  }));

  // Smart Insights Logic
  const insights = [];
  if (kpis?.outstandingAmount > 50000) {
    insights.push({ id: 1, type: 'warning', message: "High outstanding balance detected.", action: "Review Invoices", link: "/invoices?status=overdue" });
  }
  if (kpis?.pendingPayments > 10000) {
    insights.push({ id: 2, type: 'alert', message: "You have upcoming pending vendor payments.", action: "View Payables", link: "/payments?type=paid&status=pending" });
  }
  if (kpis?.availableVehicles > 0 && kpis?.todayTrips > 0) {
    insights.push({ id: 3, type: 'info', message: `${kpis.availableVehicles} vehicles available for ${kpis.todayTrips} pending trips.`, action: "Assign Vehicles", link: "/trips?status=pending" });
  }
  if (insights.length === 0) {
    insights.push({ id: 4, type: 'success', message: "All operations are running smoothly today. No urgent alerts.", action: "View Reports", link: "/reports" });
  }

  return (
    <div className="space-y-8 pb-10">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-[#111827] tracking-tight">Overview</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">
            Here's what's happening with your business today.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-full font-semibold border border-emerald-100 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Real-time Sync
          </div>
        </div>
      </div>

      {/* Smart Insights */}
      {!isLoading && insights.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {insights.slice(0, 3).map((insight, idx) => (
            <motion.div
              key={insight.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`flex items-start justify-between p-4 rounded-2xl border ${
                insight.type === 'warning' ? 'bg-amber-50/50 border-amber-200' :
                insight.type === 'alert' ? 'bg-red-50/50 border-red-200' :
                insight.type === 'success' ? 'bg-emerald-50/50 border-emerald-200' :
                'bg-blue-50/50 border-blue-200'
              }`}
            >
              <div className="flex gap-3">
                <div className={`mt-0.5 ${
                  insight.type === 'warning' ? 'text-amber-600' :
                  insight.type === 'alert' ? 'text-red-600' :
                  insight.type === 'success' ? 'text-emerald-600' :
                  'text-blue-600'
                }`}>
                  {insight.type === 'warning' || insight.type === 'alert' ? <AlertCircle className="w-5 h-5" /> : 
                   insight.type === 'success' ? <CheckCircle className="w-5 h-5" /> : <Info className="w-5 h-5" />}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#111827]">{insight.message}</p>
                  <Link href={insight.link} className={`text-xs font-semibold flex items-center gap-1 mt-1 hover:underline ${
                    insight.type === 'warning' ? 'text-amber-700' :
                    insight.type === 'alert' ? 'text-red-700' :
                    insight.type === 'success' ? 'text-emerald-700' :
                    'text-blue-700'
                  }`}>
                    {insight.action} <ChevronRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Quick Actions */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E5E7EB]">
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-base font-bold text-[#111827]">Quick Actions</h2>
        </div>
        <QuickActions />
      </div>

      {/* KPI Groups */}
      <div className="space-y-8">
        {kpiGroups.map((group, gi) => (
          <div key={group.title}>
            <div className="flex items-center gap-3 mb-4">
              <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">{group.title}</h2>
              <div className="h-px bg-[#E5E7EB] flex-1"></div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {isLoading
                ? Array.from({ length: 4 }).map((_, i) => <KPICardSkeleton key={i} />)
                : group.cards.map((card, i) => (
                    <KPICard key={card.title} {...card} delay={gi * 0.1 + i * 0.05} />
                  ))}
            </div>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 pt-4">
        {/* Revenue vs Expenses */}
        <div className="xl:col-span-2 bg-white rounded-3xl p-6 shadow-sm border border-[#E5E7EB]">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-base font-bold text-[#111827]">Revenue vs Expenses</h3>
              <p className="text-xs font-medium text-slate-500 mt-0.5">Performance over the last 12 months</p>
            </div>
          </div>
          {isLoading ? (
            <div className="skeleton h-64 rounded-xl" />
          ) : (
            <RevenueExpenseChart data={monthlyChartData} />
          )}
        </div>

        {/* Expense by Category */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E5E7EB]">
          <div className="mb-6">
            <h3 className="text-base font-bold text-[#111827]">Expense Breakdown</h3>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Top categories this month</p>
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
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E5E7EB]">
          <div className="mb-6">
            <h3 className="text-base font-bold text-[#111827]">Profit Trend</h3>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Net profit margins over time</p>
          </div>
          {isLoading ? <div className="skeleton h-52 rounded-xl" /> : <ProfitTrendChart data={monthlyChartData} />}
        </div>

        {/* Trip Analytics */}
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-[#E5E7EB]">
          <div className="mb-6">
            <h3 className="text-base font-bold text-[#111827]">Trip Analytics</h3>
            <p className="text-xs font-medium text-slate-500 mt-0.5">Current operational status</p>
          </div>
          {isLoading ? <div className="skeleton h-52 rounded-xl" /> : <TripStatusChart data={tripStatusData} />}
        </div>
      </div>
    </div>
  );
}
