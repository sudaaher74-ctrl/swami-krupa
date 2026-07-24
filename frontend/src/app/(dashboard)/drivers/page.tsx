"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Eye, Trash2, Phone, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, getExpiryStatus, getDaysUntil } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";

interface Driver {
  _id: string;
  driverCode: string;
  driverName: string;
  mobile: string;
  licenseNumber: string;
  licenseExpiry: string;
  status: string;
  salary: number;
  vehicleAssigned?: { vehicleNumber: string };
}

export default function DriversPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["drivers", page],
    queryFn: async () => {
      const { data } = await api.get(`/drivers?page=${page}&limit=15`);
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/drivers/${id}`),
    onSuccess: () => { toast.success("Driver removed"); queryClient.invalidateQueries({ queryKey: ["drivers"] }); },
  });

  const statusConfig: Record<string, string> = {
    available: "badge-completed", on_trip: "badge-running", on_leave: "badge-pending", inactive: "badge-cancelled",
  };

  const columns: ColumnDef<Driver>[] = [
    {
      accessorKey: "driverCode",
      header: "Code",
      cell: ({ row }) => <span className="text-xs font-mono font-medium text-blue-600 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-md">{row.original.driverCode}</span>,
    },
    {
      accessorKey: "driverName",
      header: "Driver",
      cell: ({ row }) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {row.original.driverName.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <p className="font-semibold text-sm text-slate-900 dark:text-white">{row.original.driverName}</p>
            <p className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" />{row.original.mobile}</p>
          </div>
        </div>
      ),
    },
    {
      accessorKey: "licenseNumber",
      header: "License",
      cell: ({ row }) => (
        <div>
          <p className="text-xs font-mono text-slate-700 dark:text-gray-300">{row.original.licenseNumber || "—"}</p>
          {row.original.licenseExpiry && (() => {
            const status = getExpiryStatus(row.original.licenseExpiry);
            const days = getDaysUntil(row.original.licenseExpiry);
            if (status === "ok") return <p className="text-xs text-slate-400">Exp: {formatDate(row.original.licenseExpiry)}</p>;
            return (
              <span className="flex items-center gap-1 text-xs text-red-600">
                <AlertTriangle className="w-3 h-3" /> {days < 0 ? "Expired" : `${days} days left`}
              </span>
            );
          })()}
        </div>
      ),
    },
    {
      accessorKey: "vehicleAssigned",
      header: "Vehicle",
      cell: ({ row }) => row.original.vehicleAssigned
        ? <span className="font-mono text-sm font-medium text-slate-700 dark:text-gray-300">{row.original.vehicleAssigned.vehicleNumber}</span>
        : <span className="text-slate-400 text-sm">Unassigned</span>,
    },
    {
      accessorKey: "salary",
      header: "Salary",
      cell: ({ row }) => <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">₹{row.original.salary?.toLocaleString("en-IN")}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full capitalize", statusConfig[row.original.status] || "badge-draft")}>{row.original.status?.replace("_", " ")}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/drivers/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button>
          </Link>
          <button onClick={() => confirm(`Remove driver ${row.original.driverName}?`) && deleteMutation.mutate(row.original._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Drivers</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} total drivers</p>
        </div>
        <Link href="/drivers/new">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm">
            <Plus className="w-4 h-4" /> Add Driver
          </motion.button>
        </Link>
      </div>
      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} searchKey="driverName" searchPlaceholder="Search drivers..." pagination={data?.pagination} onPageChange={setPage} />
    </div>
  );
}
