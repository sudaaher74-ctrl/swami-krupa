"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Eye, Trash2, MapPin, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { cn, formatDate, formatCurrency, getStatusColor } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";

interface Trip {
  _id: string;
  tripNumber: string;
  bookingDate: string;
  status: string;
  loadingPoint: string;
  destination: string;
  freightAmount: number;
  customer?: { customerName: string; companyName: string };
  vehicle?: { vehicleNumber: string };
  driver?: { driverName: string };
  containerNumber?: string;
}

export default function TripsPage() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["trips", page, statusFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      if (statusFilter) params.append("status", statusFilter);
      const { data } = await api.get(`/trips?${params}`);
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/trips/${id}`),
    onSuccess: () => { toast.success("Trip deleted"); queryClient.invalidateQueries({ queryKey: ["trips"] }); },
  });

  const columns: ColumnDef<Trip>[] = [
    {
      accessorKey: "tripNumber",
      header: "Trip No.",
      cell: ({ row }) => (
        <Link href={`/trips/${row.original._id}`}>
          <span className="text-blue-600 dark:text-blue-400 font-mono font-semibold hover:underline">{row.original.tripNumber}</span>
        </Link>
      ),
    },
    {
      accessorKey: "bookingDate",
      header: "Date",
      cell: ({ row }) => <span className="text-sm text-slate-600 dark:text-gray-300">{formatDate(row.original.bookingDate)}</span>,
    },
    {
      accessorKey: "customer",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <p className="font-medium text-sm text-slate-900 dark:text-white">{row.original.customer?.customerName || "—"}</p>
          {row.original.containerNumber && <p className="text-xs text-slate-400 font-mono">{row.original.containerNumber}</p>}
        </div>
      ),
    },
    {
      id: "route",
      header: "Route",
      cell: ({ row }) => (
        <div className="flex items-center gap-1.5 text-sm">
          <MapPin className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
          <span className="text-slate-600 dark:text-gray-300 truncate max-w-[80px]">{row.original.loadingPoint || "—"}</span>
          <ArrowRight className="w-3 h-3 text-slate-400 flex-shrink-0" />
          <span className="text-slate-600 dark:text-gray-300 truncate max-w-[80px]">{row.original.destination || "—"}</span>
        </div>
      ),
    },
    {
      accessorKey: "vehicle",
      header: "Vehicle",
      cell: ({ row }) => <span className="font-mono text-sm font-medium text-slate-700 dark:text-gray-300">{row.original.vehicle?.vehicleNumber || "—"}</span>,
    },
    {
      accessorKey: "freightAmount",
      header: "Freight",
      cell: ({ row }) => <span className="font-semibold text-sm text-slate-900 dark:text-white">{formatCurrency(row.original.freightAmount || 0)}</span>,
    },
    {
      accessorKey: "status",
      header: "Status",
      cell: ({ row }) => <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full capitalize", getStatusColor(row.original.status))}>{row.original.status}</span>,
    },
    {
      id: "actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/trips/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 text-slate-400 hover:text-blue-600"><Eye className="w-4 h-4" /></button>
          </Link>
          {!["running", "completed"].includes(row.original.status) && (
            <button onClick={() => confirm("Delete this trip?") && deleteMutation.mutate(row.original._id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-600">
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  const statuses = ["", "pending", "running", "delivered", "completed", "cancelled"];

  return (
    <div className="space-y-6">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Trips</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} total trips</p>
        </div>
        <Link href="/trips/new">
          <motion.button whileTap={{ scale: 0.97 }} className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm">
            <Plus className="w-4 h-4" /> Create Trip
          </motion.button>
        </Link>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-2 flex-wrap">
        {statuses.map((s) => (
          <button
            key={s || "all"}
            onClick={() => { setStatusFilter(s); setPage(1); }}
            className={cn(
              "px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all",
              statusFilter === s
                ? "bg-blue-600 text-white shadow-sm"
                : "bg-white dark:bg-gray-900 text-slate-600 dark:text-gray-400 border border-slate-200 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-gray-800"
            )}
          >
            {s || "All Trips"}
          </button>
        ))}
      </div>

      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="tripNumber"
        searchPlaceholder="Search trips, containers..."
        pagination={data?.pagination}
        onPageChange={setPage}
        onExport={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/reports/export/excel?type=trips`, "_blank")}
      />
    </div>
  );
}
