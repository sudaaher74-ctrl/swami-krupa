"use client";
import { useRouter } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Plus, Trash2, FileText, Truck, Wallet } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import api from "@/lib/api";

const particularSchema = z.object({
  description: z.string().min(1, "Required"),
  weight: z.string().optional(),
  advance: z.number().min(0).optional(),
  amount: z.number().min(0, "Required"),
});

const invoiceSchema = z.object({
  billNo: z.string().min(1, "Required"),
  billDate: z.string().min(1, "Required"),
  beNo: z.string().optional(),
  billToName: z.string().min(1, "Required"),
  billToAddress: z.string().optional(),
  gstPayableBy: z.string().optional(),
  tripDate: z.string().optional(),
  vehicleNumber: z.string().optional(),
  containerNumber: z.string().optional(),
  advance: z.number().min(0),
  particulars: z.array(particularSchema).min(1, "At least one line required"),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

interface InvoiceFormProps {
  defaultValues?: Partial<InvoiceFormValues>;
  invoiceId?: string;
}

export function InvoiceForm({ defaultValues, invoiceId }: InvoiceFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = !!invoiceId;

  const { control, handleSubmit, watch, formState: { errors } } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      billNo: "",
      billDate: new Date().toISOString().split("T")[0],
      beNo: "",
      billToName: "",
      billToAddress: "",
      gstPayableBy: "",
      tripDate: new Date().toISOString().split("T")[0],
      vehicleNumber: "",
      containerNumber: "",
      advance: 0,
      particulars: [{ description: "", weight: "", advance: 0, amount: 0 }],
      ...defaultValues,
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "particulars" });
  const watchedValues = watch();

  const billTotal = watchedValues.particulars?.reduce((sum, p) => sum + (p.amount || 0), 0) || 0;
  const balance = billTotal - (watchedValues.advance || 0);

  const onSubmit = async (data: InvoiceFormValues) => {
    setIsSubmitting(true);
    try {
      if (isEdit) {
        await api.put(`/invoices/${invoiceId}`, data);
        toast.success("PO updated successfully!");
      } else {
        await api.post("/invoices", data);
        toast.success("PO generated successfully!");
      }
      router.push("/invoices");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save PO");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={() => router.back()}
            className="p-2.5 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{isEdit ? "Edit Purchase Order" : "New Purchase Order"}</h1>
            <p className="text-sm text-slate-500 mt-0.5">Fill in the bill details exactly as they should appear on the PO</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Saving..." : isEdit ? "Save Changes" : "Generate PO"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Bill Details" icon={<FileText className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller name="billNo" control={control} render={({ field }) => (
              <Input label="Bill No. *" placeholder="e.g. SKR/ 115/ 2026-27" error={errors.billNo?.message} {...field} />
            )} />
            <Controller name="billDate" control={control} render={({ field }) => (
              <Input type="date" label="Date *" error={errors.billDate?.message} {...field} />
            )} />
            <Controller name="beNo" control={control} render={({ field }) => (
              <Input label="BE No." placeholder="e.g. 2820555 dt.29/07/2026" {...field} />
            )} />
            <div className="md:col-span-2">
              <Controller name="billToName" control={control} render={({ field }) => (
                <Input label="Bill To (M/S.) *" placeholder="Customer / company name" error={errors.billToName?.message} {...field} />
              )} />
            </div>
            <Controller name="gstPayableBy" control={control} render={({ field }) => (
              <Input label="GST Payable By" placeholder="Defaults to Bill To name" {...field} />
            )} />
            <div className="md:col-span-3">
              <Controller name="billToAddress" control={control} render={({ field }) => (
                <Input label="Bill To Address" placeholder="Full billing address" {...field} />
              )} />
            </div>
          </div>
        </DetailCard>

        <DetailCard title="Shipment" icon={<Truck className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller name="tripDate" control={control} render={({ field }) => (
              <Input type="date" label="Trip Date" {...field} />
            )} />
            <Controller name="vehicleNumber" control={control} render={({ field }) => (
              <Input label="Vehicle No." placeholder="e.g. MH46DL7778" {...field} />
            )} />
            <Controller name="containerNumber" control={control} render={({ field }) => (
              <Input label="Container No." placeholder="e.g. CSGU7429240 1X40" {...field} />
            )} />
          </div>
        </DetailCard>

        <DetailCard title="Particulars" icon={<FileText className="w-5 h-5 text-slate-600" />}>
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 pb-2 border-b border-slate-100">
              <div className="col-span-5 text-xs font-medium text-slate-500 uppercase tracking-wider">Description</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider">Weight</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Advance (₹)</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Amount (₹)</div>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-5">
                  <Controller
                    name={`particulars.${index}.description`}
                    control={control}
                    render={({ field }) => <Input placeholder="e.g. ASHTE TO CHAKAN TO SURGE" {...field} />}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name={`particulars.${index}.weight`}
                    control={control}
                    render={({ field }) => <Input placeholder="e.g. FIXED" {...field} />}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name={`particulars.${index}.advance`}
                    control={control}
                    render={({ field }) => <Input type="number" step="0.01" onChange={e => field.onChange(parseFloat(e.target.value) || 0)} value={field.value ?? 0} />}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name={`particulars.${index}.amount`}
                    control={control}
                    render={({ field }) => <Input type="number" step="0.01" onChange={e => field.onChange(parseFloat(e.target.value) || 0)} value={field.value ?? 0} />}
                  />
                </div>
                <div className="col-span-1 flex items-center justify-end">
                  <button type="button" onClick={() => remove(index)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button type="button" onClick={() => append({ description: "", weight: "", advance: 0, amount: 0 })} className="mt-2 flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
              <Plus className="w-4 h-4" /> Add Line
            </button>
          </div>
        </DetailCard>

        <DetailCard title="Summary" icon={<Wallet className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <Controller name="advance" control={control} render={({ field }) => (
              <Input type="number" step="0.01" label="Advance Paid (₹)" onChange={e => field.onChange(parseFloat(e.target.value) || 0)} value={field.value ?? 0} />
            )} />
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Bill Total</p>
              <p className="text-lg font-bold text-slate-900">₹{billTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Balance</p>
              <p className="text-lg font-bold text-slate-900">₹{balance.toLocaleString(undefined, { minimumFractionDigits: 2 })}</p>
            </div>
          </div>
        </DetailCard>
      </form>
    </div>
  );
}
