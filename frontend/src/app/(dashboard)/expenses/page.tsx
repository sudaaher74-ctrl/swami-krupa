"use client";
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Plus, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { toast } from "sonner";
import { DataTable } from "@/components/tables/DataTable";
import { SlideOver } from "@/components/ui/SlideOver";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { cn, formatDate, formatCurrency } from "@/lib/utils";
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

const expenseSchema = z.object({
  date: z.string().min(1, "Date is required"),
  category: z.string().min(1, "Category is required"),
  amount: z.number().min(1, "Amount must be greater than 0"),
  description: z.string().optional(),
  vehicle: z.string().optional(),
  paymentMode: z.string().min(1, "Payment mode is required"),
});

type ExpenseFormValues = z.infer<typeof expenseSchema>;

const categoryColors: Record<string, string> = {
  diesel: "text-orange-600 bg-orange-50 ",
  repair: "text-red-600 bg-red-50 ",
  tyre: "text-purple-600 bg-purple-50 ",
  toll: "text-blue-600 bg-blue-50 ",
  driver_salary: "text-green-600 bg-green-50 ",
  insurance: "text-indigo-600 bg-indigo-50 ",
};

export default function ExpensesPage() {
  const [page, setPage] = useState(1);
  const [catFilter, setCatFilter] = useState("");
  const [isSlideOverOpen, setIsSlideOverOpen] = useState(false);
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

  const { data: vehicles } = useQuery({
    queryKey: ["vehicles-list"],
    queryFn: async () => {
      const { data } = await api.get("/vehicles?limit=100");
      return data.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(`/expenses/${id}`),
    onSuccess: () => { 
      toast.success("Expense deleted"); 
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["expenses-summary"] });
    },
  });

  const createMutation = useMutation({
    mutationFn: (newExpense: ExpenseFormValues) => api.post("/expenses", newExpense),
    onSuccess: () => {
      toast.success("Expense added successfully");
      setIsSlideOverOpen(false);
      reset();
      queryClient.invalidateQueries({ queryKey: ["expenses"] });
      queryClient.invalidateQueries({ queryKey: ["expenses-summary"] });
    },
    onError: (err: any) => {
      toast.error(err?.response?.data?.message || "Failed to add expense");
    }
  });

  const { control, handleSubmit, reset, formState: { errors } } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      date: new Date().toISOString().split('T')[0],
      category: "diesel",
      amount: 0,
      description: "",
      vehicle: "",
      paymentMode: "cash",
    }
  });

  const columns: ColumnDef<Expense>[] = [
    { accessorKey: "expenseNumber", header: "Exp. No.", cell: ({ row }) => <span className="font-mono text-xs text-slate-500">{row.original.expenseNumber}</span> },
    { accessorKey: "date", header: "Date", cell: ({ row }) => <span className="text-sm text-slate-600 ">{formatDate(row.original.date)}</span> },
    {
      accessorKey: "category",
      header: "Category",
      cell: ({ row }) => (
        <span className={cn("text-xs font-semibold px-2.5 py-1 rounded-full capitalize", categoryColors[row.original.category] || "text-slate-600 bg-slate-100 ")}>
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
          <p className="text-sm text-slate-600 ">{row.original.description || "—"}</p>
          {row.original.vehicle && <p className="text-xs text-slate-400 font-mono">{row.original.vehicle.vehicleNumber}</p>}
        </div>
      ),
    },
    {
      accessorKey: "paymentMode",
      header: "Mode",
      cell: ({ row }) => <span className="text-xs capitalize px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg">{row.original.paymentMode?.replace("_", " ")}</span>,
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
          <h1 className="text-2xl font-bold text-slate-900 ">Expenses</h1>
          <p className="text-sm text-slate-500">Total: {formatCurrency(totalExpenses)}</p>
        </div>
        <motion.button 
          whileTap={{ scale: 0.97 }} 
          onClick={() => setIsSlideOverOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm"
        >
          <Plus className="w-4 h-4" /> Add Expense
        </motion.button>
      </div>

      {summaryData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
          {summaryData.slice(0, 6).map((s: { _id: string; total: number }) => (
            <button key={s._id} onClick={() => setCatFilter(catFilter === s._id ? "" : s._id)}
              className={cn("p-3 rounded-xl border text-left transition-all", catFilter === s._id ? "border-blue-500 bg-blue-50 " : "bg-white border-slate-100 hover:border-slate-200")}>
              <p className="text-xs text-slate-500 capitalize">{s._id?.replace(/_/g, " ")}</p>
              <p className="font-bold text-sm text-slate-900 mt-0.5">{formatCurrency(s.total)}</p>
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

      <SlideOver
        isOpen={isSlideOverOpen}
        onClose={() => setIsSlideOverOpen(false)}
        title="Log New Expense"
      >
        <form className="space-y-5" onSubmit={handleSubmit((d) => createMutation.mutate(d))}>
          <Controller
            name="date"
            control={control}
            render={({ field }) => <Input type="date" label="Expense Date *" error={errors.date?.message} {...field} />}
          />

          <Controller
            name="category"
            control={control}
            render={({ field }) => (
              <Select
                label="Category *"
                options={[
                  { label: "Diesel", value: "diesel" },
                  { label: "FasTag / Toll", value: "toll" },
                  { label: "Repair & Maintenance", value: "repair" },
                  { label: "Driver Salary / Advance", value: "driver_salary" },
                  { label: "Tyre", value: "tyre" },
                  { label: "Insurance", value: "insurance" },
                  { label: "Office Expenses", value: "office_expenses" },
                  { label: "Other", value: "other" },
                ]}
                {...field}
              />
            )}
          />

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
            name="vehicle"
            control={control}
            render={({ field }) => (
              <Select
                label="Reference Vehicle (Optional)"
                options={[{ label: "None", value: "" }, ...(vehicles?.map((v: any) => ({ label: v.vehicleNumber, value: v._id })) || [])]}
                {...field}
              />
            )}
          />

          <Controller
            name="paymentMode"
            control={control}
            render={({ field }) => (
              <Select
                label="Payment Mode *"
                options={[
                  { label: "Cash", value: "cash" },
                  { label: "UPI", value: "upi" },
                  { label: "Bank Transfer", value: "bank_transfer" },
                  { label: "Cheque", value: "cheque" },
                ]}
                {...field}
              />
            )}
          />

          <Controller
            name="description"
            control={control}
            render={({ field }) => <Input label="Description / Notes" placeholder="Additional details..." {...field} />}
          />

          <div className="pt-4 border-t border-slate-100">
            <button 
              type="submit"
              disabled={createMutation.isPending}
              className="w-full text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 focus:ring-4 focus:ring-blue-300 font-medium rounded-xl text-sm px-5 py-3 text-center transition-colors shadow-sm"
            >
              {createMutation.isPending ? "Saving..." : "Log Expense"}
            </button>
          </div>
        </form>
      </SlideOver>
    </div>
  );
}
