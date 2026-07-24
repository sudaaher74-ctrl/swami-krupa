"use client";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Phone, Building2, Eye, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { DataTable } from "@/components/tables/DataTable";
import { formatCurrency, cn } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

interface Vendor {
  _id: string; vendorCode: string; vendorName: string; companyName: string;
  mobile: string; email: string; gst: string; outstandingBalance: number; isActive: boolean;
}

export default function VendorsPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["vendors", page],
    queryFn: async () => { const { data } = await api.get(`/vendors?page=${page}&limit=15`); return data; },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/vendors/${id}`),
    onSuccess: () => { toast.success("Vendor removed"); queryClient.invalidateQueries({ queryKey: ["vendors"] }); },
  });

  const columns: ColumnDef<Vendor>[] = [
    { accessorKey: "vendorCode", header: "Code", cell: ({ row }) => <span className="text-xs font-mono font-medium text-purple-600 bg-purple-50 dark:bg-purple-900/20 px-2 py-0.5 rounded-md">{row.original.vendorCode}</span> },
    { accessorKey: "vendorName", header: "Vendor", cell: ({ row }) => (
      <div>
        <p className="font-semibold text-sm text-slate-900 dark:text-white">{row.original.vendorName}</p>
        {row.original.companyName && <p className="text-xs text-slate-400 flex items-center gap-1"><Building2 className="w-3 h-3" />{row.original.companyName}</p>}
      </div>
    )},
    { accessorKey: "mobile", header: "Contact", cell: ({ row }) => <p className="text-sm flex items-center gap-1.5"><Phone className="w-3 h-3 text-slate-400" />{row.original.mobile}</p> },
    { accessorKey: "gst", header: "GST No.", cell: ({ row }) => <span className="text-xs font-mono text-slate-600 dark:text-gray-300">{row.original.gst || "—"}</span> },
    { accessorKey: "outstandingBalance", header: "Payable", cell: ({ row }) => <span className={cn("font-semibold text-sm", row.original.outstandingBalance > 0 ? "text-red-600" : "text-emerald-600")}>{formatCurrency(row.original.outstandingBalance || 0)}</span> },
    { accessorKey: "isActive", header: "Status", cell: ({ row }) => <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", row.original.isActive ? "badge-completed" : "badge-cancelled")}>{row.original.isActive ? "Active" : "Inactive"}</span> },
    { id: "actions", cell: ({ row }) => (
      <div className="flex gap-1">
        <Link href={`/vendors/${row.original._id}`}><button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button></Link>
        <button onClick={() => confirm("Remove vendor?") && deleteMutation.mutate(row.original._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600"><Trash2 className="w-4 h-4" /></button>
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div><h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vendors</h1><p className="text-sm text-slate-500">{data?.pagination?.total || 0} vendors</p></div>
        <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm"><Plus className="w-4 h-4" /> Add Vendor</motion.button>
      </div>
      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} searchKey="vendorName" searchPlaceholder="Search vendors..." pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
}
