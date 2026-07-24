"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Eye, Download, FileText, Copy } from "lucide-react";
import { motion } from "framer-motion";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, formatCurrency, getStatusColor, capitalize } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";
import { toast } from "sonner";

interface Invoice {
  _id: string;
  invoiceNumber: string;
  invoiceDate: string;
  dueDate?: string;
  customer?: { customerName: string; companyName: string };
  vehicleNumber: string;
  totalAmount: number;
  balanceDue: number;
  totalPaid: number;
  status: string;
}

export default function InvoicesPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["invoices", page, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      if (statusFilter) params.append("status", statusFilter);
      const { data } = await api.get(`/invoices?${params}`);
      return data;
    },
  });

  const handleDownloadPDF = (id: string, invoiceNumber: string) => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/invoices/${id}/pdf`, "_blank");
    toast.success(`Downloading ${invoiceNumber}.pdf`);
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(`/invoices/${id}/duplicate`);
      toast.success("Invoice duplicated");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    } catch {}
  };

  const columns: ColumnDef<Invoice>[] = [
    {
      accessorKey: "invoiceNumber",
      header: "Invoice No.",
      cell: ({ row }) => (
        <Link href={`/invoices/${row.original._id}`}>
          <span className="text-blue-600 dark:text-blue-400 font-mono font-semibold hover:underline">{row.original.invoiceNumber}</span>
        </Link>
      ),
    },
    {
      accessorKey: "invoiceDate",
      header: "Date",
      cell: ({ row }) => <span className="text-sm text-slate-600 dark:text-gray-300">{formatDate(row.original.invoiceDate)}</span>,
    },
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-sm text-slate-900 dark:text-white">{row.original.customer?.customerName || "—"}</p>
          {row.original.vehicleNumber && <p className="text-xs text-slate-400 font-mono">{row.original.vehicleNumber}</p>}
        </div>
      ),
    },
    {
      accessorKey: "totalAmount",
      header: "Amount",
      cell: ({ row }) => <span className="font-semibold text-sm text-slate-900 dark:text-white">{formatCurrency(row.original.totalAmount || 0)}</span>,
    },
    {
      accessorKey: "totalPaid",
      header: "Paid",
      cell: ({ row }) => <span className="text-sm text-emerald-600 font-medium">{formatCurrency(row.original.totalPaid || 0)}</span>,
    },
    {
      accessorKey: "balanceDue",
      header: "Balance",
      cell: ({ row }) => (
        <span className={cn("font-semibold text-sm", row.original.balanceDue > 0 ? "text-red-600" : "text-emerald-600")}>
          {formatCurrency(row.original.balanceDue || 0)}
        </span>
      ),
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", getStatusColor(row.original.status))}>{capitalize(row.original.status)}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/invoices/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button>
          </Link>
          <button onClick={() => handleDownloadPDF(row.original._id, row.original.invoiceNumber)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-purple-600">
            <Download className="w-4 h-4" />
          </button>
          <button onClick={() => handleDuplicate(row.original._id)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-amber-600">
            <Copy className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  const statuses = ["", "draft", "sent", "partial", "paid", "overdue", "cancelled"];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Invoices</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} invoices</p>
        </div>
        <Link href="/invoices/new">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> New Invoice
          </motion.button>
        </Link>
      </div>

      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <button key={s || "all"} onClick={() => { setStatusFilter(s); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all",
              statusFilter === s ? "bg-blue-600 text-white" : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-400 border border-slate-200 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-gray-800")}>
            {s || "All"}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="invoiceNumber"
        searchPlaceholder="Search invoices..."
        pagination={data?.pagination}
        onPageChange={setPage}
        onExport={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/reports/export/excel?type=invoices`, "_blank")}
      />
    </div>
  );
}
