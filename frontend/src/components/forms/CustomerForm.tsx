"use client";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { X, Save, Loader2 } from "lucide-react";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import api from "@/lib/api";

const customerSchema = z.object({
  customerName: z.string().min(2, "Name must be at least 2 characters"),
  companyName: z.string().optional(),
  customerType: z.enum(["individual", "corporate", "government", "msme"]),
  gst: z.string().optional(),
  pan: z.string().optional(),
  contactPerson: z.string().optional(),
  phone: z.string().min(10, "Enter a valid phone number"),
  alternatePhone: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  "address.line1": z.string().optional(),
  "address.city": z.string().optional(),
  "address.state": z.string().optional(),
  "address.pincode": z.string().optional(),
  paymentTerms: z.number().min(0).default(30),
  creditLimit: z.number().min(0).default(0),
  openingBalance: z.number().default(0),
  notes: z.string().optional(),
});

type CustomerFormData = z.infer<typeof customerSchema>;

interface CustomerFormProps {
  customer?: Partial<CustomerFormData & { _id: string }> | null;
  onClose: () => void;
  onSuccess: () => void;
}

const INDIAN_STATES = [
  "Andhra Pradesh","Arunachal Pradesh","Assam","Bihar","Chhattisgarh","Goa","Gujarat","Haryana",
  "Himachal Pradesh","Jharkhand","Karnataka","Kerala","Madhya Pradesh","Maharashtra","Manipur",
  "Meghalaya","Mizoram","Nagaland","Odisha","Punjab","Rajasthan","Sikkim","Tamil Nadu","Telangana",
  "Tripura","Uttar Pradesh","Uttarakhand","West Bengal","Delhi","Jammu & Kashmir","Ladakh",
];

function FormField({ label, error, children, required, className }: { label: string; error?: string; children: React.ReactNode; required?: boolean; className?: string }) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-sm font-medium text-slate-700 dark:text-gray-300">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      {children}
      {error && <p className="text-xs text-red-500">{error}</p>}
    </div>
  );
}

const inputClass = "w-full px-3.5 py-2.5 text-sm bg-slate-50 dark:bg-gray-800 border border-slate-200 dark:border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all text-slate-900 dark:text-white placeholder-slate-400";

export function CustomerForm({ customer, onClose, onSuccess }: CustomerFormProps) {
  const isEdit = !!customer?._id;

  const { register, handleSubmit, formState: { errors } } = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema) as any,
    defaultValues: {
      customerType: "corporate",
      paymentTerms: 30,
      creditLimit: 0,
      openingBalance: 0,
      ...customer as any,
    },
  });

  const mutation = useMutation({
    mutationFn: (data: CustomerFormData) =>
      isEdit ? api.put(`/customers/${customer._id}`, data) : api.post("/customers", data),
    onSuccess: () => {
      toast.success(isEdit ? "Customer updated!" : "Customer created!");
      onSuccess();
    },
  });

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-start justify-center p-4 pt-16 overflow-y-auto"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ y: -20, opacity: 0, scale: 0.97 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: -20, opacity: 0, scale: 0.97 }}
          className="w-full max-w-2xl bg-white dark:bg-gray-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-gray-700 overflow-hidden"
        >
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-gray-800">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">{isEdit ? "Edit Customer" : "Add New Customer"}</h2>
              <p className="text-sm text-slate-400 mt-0.5">Fill in the customer details below</p>
            </div>
            <button onClick={onClose} className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-gray-800 transition-colors">
              <X className="w-5 h-5 text-slate-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit((data: any) => mutation.mutate(data))} className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
            {/* Basic Info */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-4">Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Customer Name" error={errors.customerName?.message} required>
                  <input {...register("customerName")} placeholder="Full name" className={inputClass} />
                </FormField>
                <FormField label="Company Name" error={errors.companyName?.message}>
                  <input {...register("companyName")} placeholder="Company / Business name" className={inputClass} />
                </FormField>
                <FormField label="Customer Type" required>
                  <select {...register("customerType")} className={inputClass}>
                    <option value="corporate">Corporate</option>
                    <option value="individual">Individual</option>
                    <option value="government">Government</option>
                    <option value="msme">MSME</option>
                  </select>
                </FormField>
                <FormField label="Contact Person">
                  <input {...register("contactPerson")} placeholder="Contact person name" className={inputClass} />
                </FormField>
                <FormField label="GST Number">
                  <input {...register("gst")} placeholder="27AABCU9603R1ZX" className={`${inputClass} uppercase`} />
                </FormField>
                <FormField label="PAN Number">
                  <input {...register("pan")} placeholder="AABCU9603R" className={`${inputClass} uppercase`} />
                </FormField>
              </div>
            </div>

            {/* Contact */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-4">Contact Details</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Phone" error={errors.phone?.message} required>
                  <input {...register("phone")} placeholder="+91 98765 43210" className={inputClass} />
                </FormField>
                <FormField label="Alternate Phone">
                  <input {...register("alternatePhone")} placeholder="+91 87654 32109" className={inputClass} />
                </FormField>
                <FormField label="Email" error={errors.email?.message} className="sm:col-span-2">
                  <input {...register("email")} type="email" placeholder="customer@example.com" className={inputClass} />
                </FormField>
              </div>
            </div>

            {/* Address */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-4">Address</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <FormField label="Address Line">
                    <input {...register("address.line1")} placeholder="Street, area, locality" className={inputClass} />
                  </FormField>
                </div>
                <FormField label="City">
                  <input {...register("address.city")} placeholder="City" className={inputClass} />
                </FormField>
                <FormField label="State">
                  <select {...register("address.state")} className={inputClass}>
                    <option value="">Select State</option>
                    {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </FormField>
                <FormField label="Pincode">
                  <input {...register("address.pincode")} placeholder="400001" className={inputClass} />
                </FormField>
              </div>
            </div>

            {/* Financial */}
            <div>
              <h3 className="text-sm font-semibold text-slate-700 dark:text-gray-300 mb-4">Financial Settings</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <FormField label="Payment Terms (days)">
                  <input {...register("paymentTerms", { valueAsNumber: true })} type="number" placeholder="30" className={inputClass} />
                </FormField>
                <FormField label="Credit Limit (₹)">
                  <input {...register("creditLimit", { valueAsNumber: true })} type="number" placeholder="0" className={inputClass} />
                </FormField>
                <FormField label="Opening Balance (₹)">
                  <input {...register("openingBalance", { valueAsNumber: true })} type="number" placeholder="0" className={inputClass} />
                </FormField>
              </div>
            </div>

            {/* Notes */}
            <FormField label="Notes">
              <textarea {...register("notes")} rows={2} placeholder="Additional notes..." className={`${inputClass} resize-none`} />
            </FormField>

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <button type="button" onClick={onClose} className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-gray-700 text-sm font-medium text-slate-600 dark:text-gray-400 hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors">
                Cancel
              </button>
              <button
                type="submit"
                disabled={mutation.isPending}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors disabled:opacity-60"
              >
                {mutation.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {isEdit ? "Update Customer" : "Add Customer"}
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
