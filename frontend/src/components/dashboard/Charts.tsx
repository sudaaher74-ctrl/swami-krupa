"use client";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
} from "recharts";
import { formatCurrency } from "@/lib/utils";

const COLORS = ["#0F172A", "#3B82F6", "#10B981", "#F59E0B", "#F43F5E", "#8B5CF6", "#06B6D4"];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: any[]; label?: string }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white/95 backdrop-blur-md rounded-xl shadow-lg shadow-slate-200/50 border border-[#E5E7EB] p-3.5 text-sm min-w-[150px]">
      <p className="font-semibold text-slate-500 mb-2.5 text-xs uppercase tracking-wider">{label}</p>
      <div className="space-y-2">
        {payload.map((p) => (
          <div key={p.name} className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full shadow-sm" style={{ backgroundColor: p.color }} />
              <span className="text-slate-600 font-medium capitalize">{p.name}</span>
            </div>
            <span className="font-semibold text-[#111827]">
              {typeof p.value === "number" && p.value > 1000 ? formatCurrency(p.value) : p.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

interface ChartData {
  label: string;
  revenue?: number;
  expenses?: number;
  profit?: number;
  total?: number;
  _id?: string;
}

export function RevenueExpenseChart({ data }: { data: ChartData[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0F172A" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#0F172A" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#F43F5E" stopOpacity={0.15} />
            <stop offset="95%" stopColor="#F43F5E" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} dx={-10} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }} />
        <Legend wrapperStyle={{ fontSize: 12, fontWeight: 500, color: '#475569', paddingTop: '20px' }} iconType="circle" />
        <Area type="monotone" dataKey="revenue" name="Revenue" stroke="#0F172A" strokeWidth={2.5} fill="url(#revGrad)" activeDot={{ r: 6, strokeWidth: 0, fill: '#0F172A' }} />
        <Area type="monotone" dataKey="expenses" name="Expenses" stroke="#F43F5E" strokeWidth={2.5} fill="url(#expGrad)" activeDot={{ r: 6, strokeWidth: 0, fill: '#F43F5E' }} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function ProfitTrendChart({ data }: { data: ChartData[] }) {
  return (
    <ResponsiveContainer width="100%" height={220}>
      <LineChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}k`} dx={-10} />
        <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }} />
        <Line type="monotone" dataKey="profit" name="Profit" stroke="#10B981" strokeWidth={3} dot={false} activeDot={{ r: 6, strokeWidth: 0, fill: '#10B981' }} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ExpenseCategoryChart({ data }: { data: { _id: string; total: number }[] }) {
  const chartData = data.slice(0, 6).map((d) => ({
    name: d._id?.replace(/_/g, " "),
    value: d.total,
  }));
  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie data={chartData} cx="50%" cy="50%" innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" nameKey="name" stroke="none">
          {chartData.map((_, index) => (
            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip content={<CustomTooltip />} />
        <Legend wrapperStyle={{ fontSize: 12, fontWeight: 500, color: '#475569' }} iconType="circle" />
      </PieChart>
    </ResponsiveContainer>
  );
}

export function TripStatusChart({ data }: { data: { label: string; count: number }[] }) {
  return (
    <ResponsiveContainer width="100%" height={200}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
        <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} dy={10} />
        <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b", fontWeight: 500 }} dx={-10} />
        <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F8FAFC' }} />
        <Bar dataKey="count" name="Trips" radius={[4, 4, 0, 0]} barSize={32}>
          {data.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
