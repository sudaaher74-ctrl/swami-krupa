"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, ArrowDownCircle, ArrowUpCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { SlideOver } from "@/components/ui/SlideOver";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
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

const paymentSchema = z.object({
  paymentType: z.enum(["received", "paid"]),
  partyType: z.enum(["customer", "vendor"]),
  customer: z.string().optional(),
  vendor: z.string().optional(),
  amount: z.number().min(1, "Amount must be greater than 0"),
  paymentMode: z.string().min(1, "Payment mode is required"),
  referenceNumber: z.string().optional(),
  category: z.string().optional(),
});

type PaymentFormValues = z.infer<typeof paymentSchema>;

export default function PaymentsPage() {
  const [page, setPage] = useState(1);
  const [typeFilter, setTypeFilter] = useState("");
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["payments", page, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams({ page: String(page), limit: "15" });
      if (typeFilter) params.append("paymentType", typeFilter);
      const { data } = await api.get(`/payments?${params}`);
      return data;
    },
  });

  const { data: customers } = useQuery({
    queryKey: ["customers-list"],
    queryFn: async () => {
      const { data } = await api.get("/customers?limit=100");
      return data.data;
    },
  });

  const { data: vendors } = useQuery({
    queryKey: ["vendors-list"],
    queryFn: async () => {
      const { data } = await api.get("/vendors?limit=100");
      return data.data;
    },
  });

  const { control, handleSubmit, watch, reset, setValue, formState: { errors } } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentType: "received",
      partyType: "customer",
      amount: 0,
      paymentMode: "bank_transfer",
      category: "partial",
      referenceNumber: "",
      customer: "",
      vendor: "",
    }
  });

  const watchPaymentType = watch("paymentType");

  const createMutation = useMutation({
    mutationFn: (newPayment: PaymentFormValues) => api.post("/payments", newPayment),
    onSuccess: () => {
      toast.success("Payment recorded successfully");
      setIsSlideOverOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["payments"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to record payment");
    }
  });

  const columns: ColumnDef<Payment>[] = [
    {
      accessorKey: "paymentNumber",
      header: "Payment No.",
      cell: ({ row }) => <span className="font-mono text-sm font-semibold text-slate-700 ">{row.original.paymentNumber}</span>,
    },
    {
      accessorKey: "paymentDate",
      header: "Date",
      cell: ({ row }) => <span className="text-sm text-slate-600 ">{formatDate(row.original.paymentDate)}</span>,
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
          <p className="font-medium text-sm text-slate-900 ">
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
        <span className="text-xs px-2 py-1 bg-slate-100 text-slate-600 rounded-lg font-medium capitalize">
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
          <h1 className="text-2xl font-bold text-slate-900 ">Payments</h1>
          <p className="text-sm text-slate-500 mt-0.5">{data?.pagination?.total || 0} transactions</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={() => setIsSlideOverOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" /> Record Payment
        </motion.button>
      </div>

      <div className="flex gap-2">
        {["", "received", "paid"].map((t) => (
          <button key={t || "all"} onClick={() => { setTypeFilter(t); setPage(1); }}
            className={cn("px-3 py-1.5 rounded-xl text-xs font-medium capitalize transition-all",
              typeFilter === t ? "bg-blue-600 text-white" : "bg-white text-slate-600 border border-slate-200 hover:bg-slate-50")}>
            {t || "All Payments"}
          </button>
        ))}
      </div>

      <DataTable columns={columns} data={data?.data || []} isLoading={isLoading} searchKey="paymentNumber" searchPlaceholder="Search payments..." pagination={data?.pagination} onPageChange={setPage} />

      <SlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        title="Record New Payment"
      >
        <form className="space-y-5" onSubmit={handleSubmit((d) => createMutation.mutate(d))}>
          <Controller
            name="paymentType"
            control={control}
            render={({ field }) => (
              <Select
                label="Payment Type"
                options={[
                  { label: "Received (from Customer)", value: "received" },
                  { label: "Paid (to Vendor)", value: "paid" },
                ]}
                {...field}
                onChange={(e) => {
                  field.onChange(e);
                  setValue("partyType", e.target.value === "received" ? "customer" : "vendor");
                  setValue("customer", "");
                  setValue("vendor", "");
                }}
              />
            )}
          />

          {watchPaymentType === "received" ? (
             <Controller
              name="customer"
              control={control}
              render={({ field }) => (
                <Select
                  label="Customer"
                  options={customers?.map((c: any) => ({ label: c.customerName, value: c._id })) || []}
                  {...field}
                />
              )}
            />
          ) : (
            <Controller
              name="vendor"
              control={control}
              render={({ field }) => (
                <Select
                  label="Vendor"
                  options={vendors?.map((v: any) => ({ label: v.vendorName, value: v._id })) || []}
                  {...field}
                />
              )}
            />
          )}

          <Controller
            name="amount"
            control={control}
            render={({ field }) => (
              <Input 
                type="number" 
                label="Amount (₹) *" 
                placeholder="0.00" 
                error={errors.amount?.message}
                onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                value={field.value || ""}
              />
            )}
          />

          <Controller
            name="paymentMode"
            control={control}
            render={({ field }) => (
              <Select
                label="Payment Mode"
                options={[
                  { label: "Bank Transfer", value: "bank_transfer" },
                  { label: "UPI", value: "upi" },
                  { label: "Cash", value: "cash" },
                  { label: "Cheque", value: "cheque" },
                  { label: "NEFT / RTGS", value: "neft" },
                ]}
                {...field}
              />
            )}
          />

          <Controller
            name="referenceNumber"
            control={control}
            render={({ field }) => <Input label="Reference Number" placeholder="UTR / Cheque No." {...field} />}
          />

          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                label="Payment Category"
                options={[
                  { label: "Advance", value: "advance" },
                  { label: "Partial", value: "partial" },
                  { label: "Full Settlement", value: "full" },
                ]}
                {...field}
              />
            )}
          />

          <div className="pt-4 border-t border-slate-100">
            <button 
              type="submit"
              disabled={createMutation.isPending}
              className="w-full text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 focus:ring-4 focus:ring-blue-300 font-medium rounded-xl text-sm px-5 py-3 text-center transition-colors shadow-sm"
            >
              {createMutation.isPending ? "Saving..." : "Save Payment"}
            </button>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
