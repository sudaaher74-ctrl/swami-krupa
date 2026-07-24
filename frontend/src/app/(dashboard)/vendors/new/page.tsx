"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Building2, Phone, Wallet } from "lucide-react";
import { toast } from "sonner";
import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import api from "@/lib/api";

const vendorSchema = z.object({
  vendorName: z.string().min(1, "Vendor name is required"),
  companyName: z.string().optional(),
  vendorType: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  phone: z.string().min(10, "Valid phone number required"),
  address: z.string().optional(),
  gstNumber: z.string().optional(),
  panNumber: z.string().optional(),
});

type VendorFormValues = z.infer<typeof vendorSchema>;

export default function CreateVendorPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<VendorFormValues>({
    resolver: zodResolver(vendorSchema),
    defaultValues: {
      vendorName: "",
      companyName: "",
      vendorType: "transporter",
      email: "",
      phone: "",
      address: "",
      gstNumber: "",
      panNumber: "",
    }
  });

  const onSubmit = async (data: VendorFormValues) => {
    setIsSubmitting(true);
    try {
      await api.post("/vendors", data);
      toast.success("Vendor added successfully!");
      router.push("/vendors");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to add vendor");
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
            <h1 className="text-2xl font-bold text-slate-900">Add New Vendor</h1>
            <p className="text-sm text-slate-500 mt-0.5">Register a supplier, broker, or service provider</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Adding..." : "Add Vendor"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Company Information" icon={<Building2 className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="vendorName"
              control={control}
              render={({ field }) => (
                <Input label="Primary Contact Name *" placeholder="e.g. John Doe" error={errors.vendorName?.message} {...field} />
              )}
            />
            <Controller
              name="companyName"
              control={control}
              render={({ field }) => (
                <Input label="Company Name" placeholder="e.g. Acme Transporters" {...field} />
              )}
            />
            <Controller
              name="vendorType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Vendor Type"
                  options={[
                    { label: "Transporter / Broker", value: "transporter" },
                    { label: "Fuel Pump", value: "fuel_pump" },
                    { label: "Mechanic / Garage", value: "mechanic" },
                    { label: "Spare Parts Supplier", value: "parts_supplier" },
                    { label: "Other", value: "other" },
                  ]}
                  {...field}
                />
              )}
            />
          </div>
        </DetailCard>

        <DetailCard title="Contact Details" icon={<Phone className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="phone"
              control={control}
              render={({ field }) => (
                <Input label="Phone Number *" placeholder="10-digit number" error={errors.phone?.message} {...field} />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => <Input type="email" label="Email Address" placeholder="contact@company.com" error={errors.email?.message} {...field} />}
            />
            <Controller
              name="address"
              control={control}
              render={({ field }) => <Input label="Billing Address" placeholder="Full address" {...field} />}
            />
          </div>
        </DetailCard>

        <DetailCard title="Financial & Tax Details" icon={<Wallet className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controller
              name="gstNumber"
              control={control}
              render={({ field }) => <Input label="GST Number" placeholder="15-character GSTIN" {...field} />}
            />
            <Controller
              name="panNumber"
              control={control}
              render={({ field }) => <Input label="PAN Number" placeholder="10-character PAN" {...field} />}
            />
          </div>
        </DetailCard>
      </form>
    </div>
  );
}
