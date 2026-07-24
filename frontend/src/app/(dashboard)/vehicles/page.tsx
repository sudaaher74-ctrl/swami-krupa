"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Edit2, Trash2, Eye, Phone, Truck, User, AlertTriangle } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, getExpiryStatus, getDaysUntil } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";

interface Vehicle {
  _id: string;
  vehicleNumber: string;
  vehicleType: string;
  ownerType: string;
  make: string;
  model: string;
  capacity: string;
  status: string;
  driverAssigned?: { driverName: string; mobile: string };
  insuranceExpiry?: string;
  permitExpiry?: string;
  fitnessExpiry?: string;
  pucExpiry?: string;
}

const statusConfig: Record<string, { label: string; className: string }> = {
  available:   { label: "Available",   className: "badge-completed" },
  on_trip:     { label: "On Trip",     className: "badge-running" },
  maintenance: { label: "Maintenance", className: "badge-pending" },
  breakdown:   { label: "Breakdown",   className: "badge-cancelled" },
  inactive:    { label: "Inactive",    className: "badge-draft" },
};

function ExpiryBadge({ date, label }: { date?: string; label: string }) {
  if (!date) return null;
  const status = getExpiryStatus(date);
  const days = getDaysUntil(date);
  const colorMap = { expired: "text-red-600 bg-red-50 dark:bg-red-900/20", critical: "text-orange-600 bg-orange-50 dark:bg-orange-900/20", warning: "text-amber-600 bg-amber-50 dark:bg-amber-900/20", ok: "" };
  if (status === "ok") return null;
  return (
    <span className={cn("flex items-center gap-1 text-xs px-2 py-0.5 rounded-full font-medium", colorMap[status])}>
      <AlertTriangle className="w-3 h-3" />
      {label}: {days < 0 ? "Expired" : `${days}d`}
    </span>
  );
}

export default function VehiclesPage() {
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["vehicles", page],
    queryFn: async () => {
      const { data } = await api.get(`/vehicles?page=${page}&limit=15`);
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/vehicles/${id}`),
    onSuccess: () => { toast.success("Vehicle removed"); queryClient.invalidateQueries({ queryKey: ["vehicles"] }); },
  });

  const columns: ColumnDef<Vehicle>[] = [
    {
      accessorKey: "vehicleNumber",
      header: "Vehicle No.",
      cell: ({ row }) => (
        <div>
          <span className="font-bold text-slate-900 dark:text-white font-mono">{row.original.vehicleNumber}</span>
          <div className="flex flex-wrap gap-1 mt-1">
            <ExpiryBadge date={row.original.insuranceExpiry} label="INS" />
            <ExpiryBadge date={row.original.permitExpiry} label="PERMIT" />
            <ExpiryBadge date={row.original.fitnessExpiry} label="FIT" />
            <ExpiryBadge date={row.original.pucExpiry} label="PUC" />
          </div>
        </div>
      ),
    },
    {
      accessorKey: "vehicleType",
      header: "Type",
      cell: ({ row }) => (
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-gray-300 capitalize">{row.original.vehicleType}</p>
          <p className="text-xs text-slate-400">{row.original.make} {row.original.model}</p>
        </div>
      ),
    },
    { accessorKey: "capacity", header: "Capacity", cell: ({ row }) => <span className="text-sm">{row.original.capacity || "—"}</span> },
    {
      accessorKey: "driverAssigned",
      header: "Driver",
      cell: ({ row }) => row.original.driverAssigned ? (
        <div>
          <p className="text-sm font-medium text-slate-700 dark:text-gray-300">{row.original.driverAssigned.driverName}</p>
          <p className="text-xs text-slate-400 flex items-center gap-1"><Phone className="w-3 h-3" />{row.original.driverAssigned.mobile}</p>
        </div>
      ) : <span className="text-slate-400 text-sm">—</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => {
        const cfg = statusConfig[row.original.status] || { label: row.original.status, className: "badge-draft" };
        return <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full capitalize", cfg.className)}>{cfg.label}</span>;
      },
    },
    {
      id: "actions",
      header: "",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/vehicles/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-blue-600 transition-colors"><Eye className="w-4 h-4" /></button>
          </Link>
          <button onClick={() => confirm(`Delete ${row.original.vehicleNumber}?`) && deleteMutation.mutate(row.original._id)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 text-slate-400 hover:text-red-600 transition-colors">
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
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Vehicles</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} vehicles in fleet</p>
        </div>
        <Link href="/vehicles/new">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-sm">
            <Plus className="w-4 h-4" /> Add Vehicle
          </motion.button>
        </Link>
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="vehicleNumber"
        searchPlaceholder="Search by vehicle number..."
        pagination={data?.pagination}
        onPageChange={setPage}
      />
    </div>
  );
}
