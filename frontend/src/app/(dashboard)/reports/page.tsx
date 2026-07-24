"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";
import { BarChart3, Download, TrendingUp, AlertTriangle } from "lucide-react";
import { formatCurrency, formatDate } from "@/lib/utils";
import api from "@/lib/api";
import { motion } from "framer-motion";

const COLORS = ["#2563EB", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function ReportsPage() {
  const [reportType, setReportType] = useState<"pl" | "gst" | "outstanding" | "vehicles">("pl");

  const { data: plData, isLoading: plLoading } = useQuery({
    queryKey: ["report-pl"],
    queryFn: async () => {
      const now = new Date();
      const from = new Date(now.getFullYear(), 0, 1).toISOString().split("T")[0];
      const to = now.toISOString().split("T")[0];
      const { data } = await api.get(`/reports/profit-loss?from=${from}&to=${to}`);
      return data.data;
    },
  });

  const { data: gstData, isLoading: gstLoading } = useQuery({
    queryKey: ["report-gst"],
    enabled: reportType === "gst",
    queryFn: async () => {
      const now = new Date();
      const { data } = await api.get(`/reports/gst?month=${now.getMonth() + 1}&year=${now.getFullYear()}`);
      return data.data;
    },
  });

  const { data: outstandingData } = useQuery({
    queryKey: ["report-outstanding"],
    enabled: reportType === "outstanding",
    queryFn: async () => {
      const { data } = await api.get("/reports/outstanding");
      return data.data;
    },
  });

  const { data: vehicleData } = useQuery({
    queryKey: ["report-vehicles"],
    enabled: reportType === "vehicles",
    queryFn: async () => {
      const { data } = await api.get("/reports/vehicle-profitability");
      return data.data;
    },
  });

  const reports = [
    { id: "pl", label: "Profit & Loss", icon: TrendingUp },
    { id: "gst", label: "GST Report", icon: BarChart3 },
    { id: "outstanding", label: "Outstanding", icon: AlertTriangle },
    { id: "vehicles", label: "Vehicle P&L", icon: BarChart3 },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Reports</h1>
          <p className="text-sm text-slate-500">Business insights and analytics</p>
        </div>
        <button
          onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/reports/export/excel`, "_blank")}
          className="flex items-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-medium text-sm transition-colors shadow-sm"
        >
          <Download className="w-4 h-4" /> Export Excel
        </button>
      </div>

      {/* Report Tabs */}
      <div className="flex gap-2 flex-wrap">
        {reports.map((r) => (
          <button
            key={r.id}
            onClick={() => setReportType(r.id as typeof reportType)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${reportType === r.id ? "bg-blue-600 text-white shadow-sm" : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-400 border border-slate-200 dark:border-gray-700 hover:bg-slate-50"}`}
          >
            <r.icon className="w-4 h-4" /> {r.label}
          </button>
        ))}
      </div>

      {/* P&L Report */}
      {reportType === "pl" && plData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-800">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Profit & Loss Summary</h3>
            <div className="space-y-3">
              {[
                { label: "Total Revenue", value: plData.summary?.totalRevenue || 0, color: "text-emerald-600" },
                { label: "Total Expenses", value: plData.summary?.totalExpenses || 0, color: "text-red-600" },
                { label: "Gross Profit", value: plData.summary?.grossProfit || 0, color: (plData.summary?.grossProfit || 0) >= 0 ? "text-blue-600" : "text-red-600" },
                { label: "Net Profit", value: plData.summary?.netProfit || 0, color: (plData.summary?.netProfit || 0) >= 0 ? "text-blue-700 font-bold" : "text-red-700 font-bold" },
              ].map((item) => (
                <div key={item.label} className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-gray-800 last:border-0">
                  <span className="text-sm text-slate-600 dark:text-gray-400">{item.label}</span>
                  <span className={`text-sm font-semibold ${item.color}`}>{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
            <div className="mt-4 p-4 rounded-xl bg-slate-50 dark:bg-gray-800">
              <p className="text-sm text-slate-500">Profit Margin</p>
              <p className={`text-2xl font-bold mt-1 ${plData.summary?.profitMargin >= 0 ? "text-blue-600" : "text-red-600"}`}>
                {plData.summary?.profitMargin?.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-800">
            <h3 className="font-bold text-slate-900 dark:text-white mb-4">Expense Breakdown</h3>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={(plData.expenses || []).slice(0, 5)} cx="50%" cy="50%" innerRadius={55} outerRadius={85} paddingAngle={3} dataKey="total" nameKey="_id">
                  {(plData.expenses || []).slice(0, 5).map((_: unknown, index: number) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
                <Legend wrapperStyle={{ fontSize: 11 }} formatter={(value) => value?.replace(/_/g, " ")} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Outstanding Report */}
      {reportType === "outstanding" && outstandingData && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-slate-100 dark:border-gray-800 overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-gray-800">
            <h3 className="font-bold text-slate-900 dark:text-white">Outstanding Receivables</h3>
            <p className="text-2xl font-bold text-red-600 mt-1">{formatCurrency(outstandingData.totalOutstanding || 0)}</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead>
                <tr>
                  {["Customer", "Total Invoiced", "Total Paid", "Outstanding", "Overdue Invoices"].map(h => <th key={h}>{h}</th>)}
                </tr>
              </thead>
              <tbody>
                {(outstandingData.customers || []).map((c: { customerName: string; totalInvoiced: number; totalPaid: number; outstanding: number; overdueCount: number }, i: number) => (
                  <tr key={i}>
                    <td className="font-medium text-slate-900 dark:text-white">{c.customerName}</td>
                    <td>{formatCurrency(c.totalInvoiced)}</td>
                    <td className="text-emerald-600">{formatCurrency(c.totalPaid)}</td>
                    <td className="font-bold text-red-600">{formatCurrency(c.outstanding)}</td>
                    <td>{c.overdueCount > 0 ? <span className="text-xs px-2 py-0.5 bg-red-100 text-red-600 rounded-full">{c.overdueCount} overdue</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Vehicle Profitability */}
      {reportType === "vehicles" && vehicleData && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-800">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">Vehicle Profitability</h3>
          <ResponsiveContainer width="100%" height={320}>
            <BarChart data={(vehicleData.vehicles || []).slice(0, 10)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="vehicleNumber" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} />
              <Tooltip formatter={(val: any) => formatCurrency(Number(val))} />
              <Bar dataKey="totalRevenue" name="Revenue" fill="#2563EB" radius={[4, 4, 0, 0]} />
              <Bar dataKey="totalExpenses" name="Expenses" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* GST Report */}
      {reportType === "gst" && gstData && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-slate-100 dark:border-gray-800">
          <h3 className="font-bold text-slate-900 dark:text-white mb-4">GST Report</h3>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[
              { label: "Total Taxable", value: gstData.summary?.totalTaxableAmount || 0 },
              { label: "Total Tax Collected", value: gstData.summary?.totalTax || 0 },
              { label: "Total Invoiced", value: gstData.summary?.totalInvoiced || 0 },
            ].map(s => (
              <div key={s.label} className="p-4 bg-slate-50 dark:bg-gray-800 rounded-xl">
                <p className="text-xs text-slate-500">{s.label}</p>
                <p className="text-xl font-bold text-slate-900 dark:text-white mt-1">{formatCurrency(s.value)}</p>
              </div>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full data-table">
              <thead><tr>{["Invoice No.", "Date", "Customer", "Taxable", "IGST", "CGST", "SGST", "Total"].map(h => <th key={h}>{h}</th>)}</tr></thead>
              <tbody>
                {(gstData.invoices || []).map((inv: { invoiceNumber: string; invoiceDate: string; customerName: string; taxableAmount: number; igst: number; cgst: number; sgst: number; total: number }, i: number) => (
                  <tr key={i}>
                    <td className="font-mono text-blue-600">{inv.invoiceNumber}</td>
                    <td>{formatDate(inv.invoiceDate)}</td>
                    <td>{inv.customerName}</td>
                    <td>{formatCurrency(inv.taxableAmount)}</td>
                    <td>{formatCurrency(inv.igst)}</td>
                    <td>{formatCurrency(inv.cgst)}</td>
                    <td>{formatCurrency(inv.sgst)}</td>
                    <td className="font-bold">{formatCurrency(inv.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
