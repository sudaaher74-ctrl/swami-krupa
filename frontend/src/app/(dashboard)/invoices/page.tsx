"use client";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Eye, Download, Copy, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { DataTable } from "@/components/tables/DataTable";
import { formatDate, formatCurrency } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";
import { toast } from "sonner";

interface Invoice {
  _id: string;
  billNo: string;
  billDate: string;
  billToName: string;
  vehicleNumber?: string;
  billTotal: number;
  advance: number;
  balance: number;
}

export default function InvoicesPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["invoices", page],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      const { data } = await api.get(`/invoices?${params}`);
      return data;
    },
  });

  const handleDownloadPDF = (id: string, billNo: string) => {
    window.open(`${process.env.NEXT_PUBLIC_API_URL}/invoices/${id}/pdf`, "_blank");
    toast.success(`Downloading ${billNo}.pdf`);
  };

  const handleDuplicate = async (id: string) => {
    try {
      await api.post(`/invoices/${id}/duplicate`);
      toast.success("PO duplicated");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    } catch {}
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this PO?")) return;
    try {
      await api.delete(`/invoices/${id}`);
      toast.success("PO deleted");
      queryClient.invalidateQueries({ queryKey: ["invoices"] });
    } catch {}
  };

  const columns: ColumnDef<Invoice>[] = [
    {
      accessorKey: "billNo",
      header: "Bill No.",
      cell: ({ row }) => (
        <Link href={`/invoices/${row.original._id}`}>
          <span className="text-blue-600 font-mono font-semibold hover:underline">{row.original.billNo}</span>
        </Link>
      ),
    },
    {
      accessorKey: "billDate",
      header: "Date",
      cell: ({ row }) => <span className="text-sm text-slate-600">{formatDate(row.original.billDate)}</span>,
    },
    {
      accessorKey: "billToName",
      header: "Bill To",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-sm text-slate-900">{row.original.billToName || "—"}</p>
          {row.original.vehicleNumber && <p className="text-xs text-slate-400 font-mono">{row.original.vehicleNumber}</p>}
        </div>
      ),
    },
    {
      accessorKey: "billTotal",
      header: "Bill Total",
      cell: ({ row }) => <span className="font-semibold text-sm text-slate-900">{formatCurrency(row.original.billTotal || 0)}</span>,
    },
    {
      accessorKey: "advance",
      header: "Advance",
      cell: ({ row }) => <span className="text-sm text-emerald-600 font-medium">{formatCurrency(row.original.advance || 0)}</span>,
    },
    {
      accessorKey: "balance",
      header: "Balance",
      cell: ({ row }) => <span className="font-semibold text-sm text-red-600">{formatCurrency(row.original.balance || 0)}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/invoices/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button>
          </Link>
          <button onClick={() => handleDownloadPDF(row.original._id, row.original.billNo)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-purple-600">
            <Download className="w-4 h-4" />
          </button>
          <button onClick={() => handleDuplicate(row.original._id)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-amber-600">
            <Copy className="w-4 h-4" />
          </button>
          <button onClick={() => handleDelete(row.original._id)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-red-600">
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Purchase Orders</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} POs</p>
        </div>
        <Link href="/invoices/new">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> New PO
          </motion.button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="billNo"
        searchPlaceholder="Search POs..."
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
