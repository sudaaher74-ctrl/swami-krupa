"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Receipt, Plus, Trash2, Calculator, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import api from "@/lib/api";

const lineItemSchema = z.object({
  description: z.string().min(1, "Required"),
  quantity: z.number().min(1, "Required"),
  rate: z.number().min(0, "Required"),
});

const invoiceSchema = z.object({
  customer: z.string().min(1, "Customer is required"),
  invoiceDate: z.string().min(1, "Required"),
  dueDate: z.string().min(1, "Required"),
  
  freight: z.number().min(0, "Must be positive"),
  loadingCharges: z.number().min(0),
  unloadingCharges: z.number().min(0),
  detentionCharges: z.number().min(0),
  otherCharges: z.number().min(0),
  
  cgst: z.number().min(0),
  sgst: z.number().min(0),
  igst: z.number().min(0),
  
  lineItems: z.array(lineItemSchema).min(1, "At least one item required"),
});

type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export default function CreateInvoicePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const { data } = await api.get("/customers?limit=100");
      return data?.data || [];
    }
  });

  const { control, handleSubmit, watch, formState: { errors } } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: {
      invoiceDate: new Date().toISOString().split("T")[0],
      dueDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      freight: 0,
      loadingCharges: 0,
      unloadingCharges: 0,
      detentionCharges: 0,
      otherCharges: 0,
      cgst: 0,
      sgst: 0,
      igst: 0,
      lineItems: [{ description: "Transport Charges", quantity: 1, rate: 0 }]
    }
  });

  const { fields, append, remove } = useFieldArray({
    control,
    name: "lineItems"
  });

  const watchedValues = watch();

  // Dynamic calculations
  const itemsSubtotal = watchedValues.lineItems?.reduce((sum, item) => sum + (item.quantity * item.rate), 0) || 0;
  const extraCharges = (watchedValues.freight || 0) + (watchedValues.loadingCharges || 0) + 
                       (watchedValues.unloadingCharges || 0) + (watchedValues.detentionCharges || 0) + 
                       (watchedValues.otherCharges || 0);
                       
  const totalTax = (watchedValues.cgst || 0) + (watchedValues.sgst || 0) + (watchedValues.igst || 0);
  const totalAmount = itemsSubtotal + extraCharges + totalTax;

  const onSubmit = async (data: InvoiceFormValues) => {
    setIsSubmitting(true);
    try {
      // Map form data to backend schema structure
      const payload = {
        ...data,
        subtotal: itemsSubtotal + extraCharges,
        totalTax,
        totalAmount,
        lineItems: data.lineItems.map(item => ({
          ...item,
          amount: item.quantity * item.rate
        }))
      };
      await api.post("/invoices", payload);
      toast.success("Invoice generated successfully!");
      router.push("/invoices");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to generate invoice");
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
            <h1 className="text-2xl font-bold text-slate-900">Create New Invoice</h1>
            <p className="text-sm text-slate-500 mt-0.5">Generate a professional invoice for your customers</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Generating..." : "Generate Invoice"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Invoice Details" icon={<Users className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="customer"
              control={control}
              render={({ field }) => (
                <Select
                  label="Customer *"
                  placeholder="Select customer to bill"
                  error={errors.customer?.message}
                  options={customers?.map((c: any) => ({ label: c.customerName, value: c._id })) || []}
                  {...field}
                />
              )}
            />
            <Controller
              name="invoiceDate"
              control={control}
              render={({ field }) => (
                <Input type="date" label="Invoice Date *" error={errors.invoiceDate?.message} {...field} />
              )}
            />
            <Controller
              name="dueDate"
              control={control}
              render={({ field }) => (
                <Input type="date" label="Due Date *" error={errors.dueDate?.message} {...field} />
              )}
            />
          </div>
        </DetailCard>

        <DetailCard title="Line Items" icon={<Receipt className="w-5 h-5 text-slate-600" />}>
          <div className="space-y-4">
            <div className="grid grid-cols-12 gap-4 pb-2 border-b border-slate-100">
              <div className="col-span-6 text-xs font-medium text-slate-500 uppercase tracking-wider">Description</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider text-center">Qty / MT</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Rate (₹)</div>
              <div className="col-span-2 text-xs font-medium text-slate-500 uppercase tracking-wider text-right">Amount (₹)</div>
            </div>

            {fields.map((field, index) => (
              <div key={field.id} className="grid grid-cols-12 gap-4 items-center">
                <div className="col-span-6">
                  <Controller
                    name={`lineItems.${index}.description`}
                    control={control}
                    render={({ field }) => <Input placeholder="Item description..." {...field} />}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name={`lineItems.${index}.quantity`}
                    control={control}
                    render={({ field }) => <Input type="number" step="0.01" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />}
                  />
                </div>
                <div className="col-span-2">
                  <Controller
                    name={`lineItems.${index}.rate`}
                    control={control}
                    render={({ field }) => <Input type="number" step="0.01" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />}
                  />
                </div>
                <div className="col-span-2 flex items-center justify-end gap-3">
                  <span className="font-semibold text-slate-900">
                    {((watchedValues.lineItems?.[index]?.quantity || 0) * (watchedValues.lineItems?.[index]?.rate || 0)).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                  </span>
                  <button type="button" onClick={() => remove(index)} className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}

            <button type="button" onClick={() => append({ description: "", quantity: 1, rate: 0 })} className="mt-2 flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors">
              <Plus className="w-4 h-4" /> Add Item
            </button>
          </div>
        </DetailCard>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <DetailCard title="Extra Charges" icon={<Calculator className="w-5 h-5 text-slate-600" />}>
            <div className="grid grid-cols-2 gap-4">
              <Controller name="freight" control={control} render={({ field }) => <Input type="number" label="Freight" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
              <Controller name="loadingCharges" control={control} render={({ field }) => <Input type="number" label="Loading" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
              <Controller name="unloadingCharges" control={control} render={({ field }) => <Input type="number" label="Unloading" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
              <Controller name="detentionCharges" control={control} render={({ field }) => <Input type="number" label="Detention" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
            </div>
          </DetailCard>

          <DetailCard title="Taxes & Summary" icon={<Calculator className="w-5 h-5 text-slate-600" />}>
            <div className="grid grid-cols-3 gap-4 mb-6">
              <Controller name="cgst" control={control} render={({ field }) => <Input type="number" label="CGST" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
              <Controller name="sgst" control={control} render={({ field }) => <Input type="number" label="SGST" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
              <Controller name="igst" control={control} render={({ field }) => <Input type="number" label="IGST" onChange={e => field.onChange(parseFloat(e.target.value))} value={field.value} />} />
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-100">
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Items Subtotal</span>
                <span>₹{itemsSubtotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Extra Charges</span>
                <span>₹{extraCharges.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex items-center justify-between text-sm text-slate-600">
                <span>Total Tax</span>
                <span>₹{totalTax.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
              <div className="flex items-center justify-between text-lg font-bold text-slate-900 pt-2 border-t border-slate-100">
                <span>Total Amount</span>
                <span>₹{totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
              </div>
            </div>
          </DetailCard>
        </div>
      </form>
    </div>
  );
}
