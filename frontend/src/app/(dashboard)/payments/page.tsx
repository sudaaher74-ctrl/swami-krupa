"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, formatCurrency, capitalize } from "@/lib/utils";
import api from "@/lib/api";

interface Payment {
  _id: string;
  paymentNumber: string;
  paymentDate: string;
  paymentType: string;
  partyType: string;
  customer?: { customerName: string };
  vendor?: { vendorName: string };
  amount: number;
  paymentMode: string;
  referenceNumber?: string;
  category: string;
}

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["payments", page, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      if (typeFilter) params.append("paymentType", typeFilter);
      const { data } = await api.get(`/payments?${params}`);
      return data;
    },
  });

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "paymentNumber",
      header: "Payment No.",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-slate-700 dark:text-gray-300">{row.original.paymentNumber}</span>,
    },
    {
      accessorKey: "paymentDate",
      header: "Date",
      cell: ({ row }) => <span className="text-sm text-slate-600 dark:text-gray-400">{formatDate(row.original.paymentDate)}</span>,
    },
    {
      id: "type",
      header: "Type",
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          {row.original.paymentType === "received"
            ? <ArrowDownCircle className="w-4 h-4 text-emerald-500" />
            : <ArrowUpCircle className="w-4 h-4 text-red-500" />}
          <span className={cn("text-xs font-semibold", row.original.paymentType === "received" ? "text-emerald-600" : "text-red-600")}>
            {capitalize(row.original.paymentType)}
          </span>
        </div>
      ),
    },
    {
      id: "party",
      header: "Party",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-sm text-slate-900 dark:text-white">
            {row.original.customer?.customerName || row.original.vendor?.vendorName || "—"}
          </p>
          <p className="text-xs text-slate-400 capitalize">{row.original.partyType}</p>
        </div>
      ),
    },
    {
      accessorKey: "amount",
      header: "Amount",
      cell: ({ row }) => (
        <span className={cn("font-bold text-sm", row.original.paymentType === "received" ? "text-emerald-600" : "text-red-600")}>
          {row.original.paymentType === "received" ? "+" : "-"}{formatCurrency(row.original.amount)}
        </span>
      ),
    },
    {
      accessorKey: "paymentMode",
      header: "Mode",
      cell: ({ row }) => (
        <span className="text-xs px-2 py-1 bg-slate-100 dark:bg-gray-800 text-slate-600 dark:text-gray-400 rounded-lg font-medium capitalize">
          {row.original.paymentMode?.replace("_", " ")}
        </span>
      ),
    },
    {
      accessorKey: "referenceNumber",
      header: "Reference",
      cell: ({ row }) => <span className="text-xs font-mono text-slate-500">{row.original.referenceNumber || "—"}</span>,
    },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => <span className="text-xs capitalize text-slate-500">{row.original.category}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Payments</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} transactions</p>
        </div>
        <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm">
          <Plus className="w-4 h-4" /> Record Payment
        </motion.button>
      </div>

      <div className="flex gap-2">
        {["", "received", "paid"].map((t) => (
          <button key={t || "all"} onClick={() => { setTypeFilter(t); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all",
              typeFilter === t ? "bg-blue-600 text-white" : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-400 border border-slate-200 dark:border-gray-700 hover:bg-slate-50")}>
            {t || "All Payments"}
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} searchKey="paymentNumber" searchPlaceholder="Search payments..." pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
}
