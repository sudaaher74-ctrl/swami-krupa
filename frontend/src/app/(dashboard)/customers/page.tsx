"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Edit2, Trash2, Eye, Phone, Mail, Building2 } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { CustomerForm } from "@/components/forms/CustomerForm";
import { formatCurrency, formatDate, cn } from "@/lib/utils";
import api from "@/lib/api";
import Link from "next/link";

interface Customer {
  _id: string;
  customerCode: string;
  customerName: string;
  companyName: string;
  phone: string;
  email: string;
  gst: string;
  outstandingBalance: number;
  creditLimit: number;
  customerType: "individual" | "corporate" | "government" | "msme";
  isActive: boolean;
  createdAt: string;
}

export default function CustomersPage() {
  const [showForm, setShowForm] = useState(false);
  const [editCustomer, setEditCustomer] = useState<Customer | null>(null);
  const [page, setPage] = useState(1);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["customers", page],
    queryFn: async () => {
      const { data } = await api.get(`/customers?page=${page}&limit=15`);
      return data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/customers/${id}`),
    onSuccess: () => {
      toast.success("Customer deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["customers"] });
    },
  });

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
      deleteMutation.mutate(id);
    }
  };

  const columns: ColumnDef<Customer>[] = [
    {
      accessorKey: "customerCode",
      header: "Code",
      cell: ({ row }) => (
        <span className="text-xs font-mono font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded-md">
          {row.original.customerCode}
        </span>
      ),
    },
    {
      accessorKey: "customerName",
      header: "Customer",
      cell: ({ row }) => (
        <div>
          <p className="font-semibold text-slate-900 dark:text-white text-sm">{row.original.customerName}</p>
          {row.original.companyName && (
            <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
              <Building2 className="w-3 h-3" /> {row.original.companyName}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "phone",
      header: "Contact",
      cell: ({ row }) => (
        <div className="space-y-0.5">
          <p className="text-sm text-slate-700 dark:text-gray-300 flex items-center gap-1.5">
            <Phone className="w-3 h-3 text-slate-400" /> {row.original.phone}
          </p>
          {row.original.email && (
            <p className="text-xs text-slate-400 flex items-center gap-1.5">
              <Mail className="w-3 h-3" /> {row.original.email}
            </p>
          )}
        </div>
      ),
    },
    {
      accessorKey: "gst",
      header: "GST No.",
      cell: ({ row }) => (
        <span className="text-xs font-mono text-slate-600 dark:text-gray-300">{row.original.gst || "—"}</span>
      ),
    },
    {
      accessorKey: "outstandingBalance",
      header: "Outstanding",
      cell: ({ row }) => (
        <span className={cn("font-semibold text-sm", row.original.outstandingBalance > 0 ? "text-red-600" : "text-emerald-600")}>
          {formatCurrency(row.original.outstandingBalance || 0)}
        </span>
      ),
    },
    {
      accessorKey: "isActive",
      header: "Status",
      cell: ({ row }) => (
        <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full", row.original.isActive ? "badge-completed" : "badge-cancelled")}>
          {row.original.isActive ? "Active" : "Inactive"}
        </span>
      ),
    },
    {
      id: "actions",
      header: "Actions",
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <Link href={`/customers/${row.original._id}`}>
            <button className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors text-slate-500 hover:text-blue-600">
              <Eye className="w-4 h-4" />
            </button>
          </Link>
          <button
            onClick={() => { setEditCustomer(row.original); setShowForm(true); }}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors text-slate-500 hover:text-amber-600"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(row.original._id, row.original.customerName)}
            className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors text-slate-500 hover:text-red-600"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Customers</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} total customers</p>
        </div>
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={() => { setEditCustomer(null); setShowForm(true); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm transition-colors shadow-sm shadow-blue-200 dark:shadow-blue-900/30"
        >
          <Plus className="w-4 h-4" /> Add Customer
        </motion.button>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Customers", value: data?.pagination?.total || 0, color: "text-blue-600" },
          { label: "Active", value: "—", color: "text-emerald-600" },
          { label: "Total Outstanding", value: formatCurrency(0), color: "text-red-600" },
          { label: "Credit Limit", value: formatCurrency(0), color: "text-purple-600" },
        ].map((stat) => (
          <div key={stat.label} className="bg-white dark:bg-gray-900 rounded-2xl p-4 shadow-sm border border-slate-100 dark:border-gray-800">
            <p className="text-xs text-slate-500 dark:text-gray-400">{stat.label}</p>
            <p className={`text-xl font-bold mt-1 ${stat.color}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Table */}
      <DataTable
        columns={columns}
        data={data?.data || []}
        isLoading={isLoading}
        searchKey="customerName"
        searchPlaceholder="Search customers..."
        pagination={data?.pagination}
        onPageChange={setPage}
        onExport={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/reports/export/excel?type=customers`, "_blank")}
      />

      {/* Form Modal */}
      {showForm && (
        <CustomerForm
          customer={editCustomer}
          onClose={() => { setShowForm(false); setEditCustomer(null); }}
          onSuccess={() => {
            setShowForm(false);
            setEditCustomer(null);
            queryClient.invalidateQueries({ queryKey: ["customers"] });
          }}
        />
      )}
    </div>
  );
}
