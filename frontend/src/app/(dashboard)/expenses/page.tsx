"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, formatCurrency, capitalize } from "@/lib/utils";
import api from "@/lib/api";

interface Expense {
  _id: string;
  expenseNumber: string;
  date: string;
  category: string;
  amount: number;
  description: string;
  paymentMode: string;
  vehicle?: { vehicleNumber: string };
  driver?: { driverName: string };
}

const categoryColors: Record<string, string> = {
  diesel: "text-orange-600 bg-orange-50 dark:bg-orange-900/20",
  repair: "text-red-600 bg-red-50 dark:bg-red-900/20",
  tyre: "text-purple-600 bg-purple-50 dark:bg-purple-900/20",
  toll: "text-blue-600 bg-blue-50 dark:bg-blue-900/20",
  driver_salary: "text-green-600 bg-green-50 dark:bg-green-900/20",
  insurance: "text-indigo-600 bg-indigo-50 dark:bg-indigo-900/20",
};

export default function ExpensesPage() {
  const [page, setPage] = useState(1);
  const [catFilter, setCatFilter] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["expenses", page, catFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      if (catFilter) params.append("category", catFilter);
      const { data } = await api.get(`/expenses?${params}`);
      return data;
    },
  });

  const { data: summaryData } = useQuery({
    queryKey: ["expenses-summary"],
    queryFn: async () => {
      const { data } = await api.get("/expenses/summary");
      return data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/expenses/${id}`),
    onSuccess: () => { toast.success("Expense deleted"); queryClient.invalidateQueries({ queryKey: ["expenses"] }); },
  });

  const columns: ColumnDef<Expense>[] = [
    { accessorKey: "expenseNumber", header: "Exp. No.", cell: ({ row }) => <span className="font-mono text-xs text-slate-500">{row.original.expenseNumber}</span> },
    { accessorKey: "date", header: "Date", cell: ({ row }) => <span className="text-sm text-slate-600 dark:text-gray-300">{formatDate(row.original.date)}</span> },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => (
        <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full capitalize", categoryColors[row.original.category] || "text-slate-600 bg-slate-100 dark:bg-gray-800")}>
          {row.original.category?.replace(/_/g, " ")}
        </span>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => <span className="font-bold text-sm text-red-600">{formatCurrency(row.original.amount)}</span>,
    },
    {
      id: "reference",
      header: "Reference",
      cell: ({ row }) => (
        <div>
          <p className="text-sm text-slate-600 dark:text-gray-300">{row.original.description || "—"}</p>
          {row.original.vehicle && <p className="text-xs text-slate-400 font-mono">{row.original.vehicle.vehicleNumber}</p>}
        </div>
      ),
    },
    {
      accessorKey: "paymentMode",
      header: "Mode",
      cell: ({ row }) => <span className="text-xs capitalize px-2 py-0.5 bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400 rounded-lg">{row.original.paymentMode?.replace("_", " ")}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <button onClick={() => confirm("Delete this expense?") && deleteMutation.mutate(row.original._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  const totalExpenses = summaryData?.reduce((sum: number, s: { total: number }) => sum + s.total, 0) || 0;

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Expenses</h1>
          <p className="text-sm text-slate-500">Total: {formatCurrency(totalExpenses)}</p>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm">
          <Plus className="w-4 h-4" /> Add Expense
        </motion.button>
      </div>

      {/* Category Summary */}
      {summaryData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {summaryData.slice(0, 6).map((s: { _id: string; total: number }) => (
            <button key={s._id} onClick={() => setCatFilter(catFilter === s._id ? "" : s._id)}
              className={cn("p-3 rounded-xl border text-left transition-all", catFilter === s._id ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20" : "bg-white dark:bg-gray-900 border-slate-100 dark:border-gray-800 hover:border-slate-200")}>
              <p className="text-xs text-slate-500 capitalize">{s._id?.replace(/_/g, " ")}</p>
              <p className="font-bold text-sm text-slate-900 dark:text-white mt-0.5">{formatCurrency(s.total)}</p>
            </button>
          ))}
        </div>
      )}

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="category"
        searchPlaceholder="Search expenses..."
        pagination={data?.pagination}
        onPageChange={setPage}
        onExport={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/reports/export/excel?type=expenses`, "_blank")}
      />
    </div>
  );
}
