"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, User, FileText, Wallet, Calendar } from "lucide-react";
import { toast } from "sonner";
import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import api from "@/lib/api";

const driverSchema = z.object({
  driverName: z.string().min(1, "Name is required"),
  mobile: z.string().min(10, "Valid mobile number required"),
  alternateMobile: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  licenseNumber: z.string().optional(),
  licenseType: z.string().optional(),
  licenseExpiry: z.string().optional(),
  aadhaarNumber: z.string().optional(),
  salary: z.number().min(0).optional(),
  status: z.string().optional(),
});

type DriverFormValues = z.infer<typeof driverSchema>;

export default function CreateDriverPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<DriverFormValues>({
    resolver: zodResolver(driverSchema),
    defaultValues: {
      driverName: "",
      mobile: "",
      alternateMobile: "",
      email: "",
      licenseNumber: "",
      licenseType: "HMV",
      licenseExpiry: "",
      aadhaarNumber: "",
      salary: 0,
      status: "available",
    }
  });

  const onSubmit = async (data: DriverFormValues) => {
    setIsSubmitting(true);
    try {
      await api.post("/drivers", data);
      toast.success("Driver added successfully!");
      router.push("/drivers");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to add driver");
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
            <h1 className="text-2xl font-bold text-slate-900">Add New Driver</h1>
            <p className="text-sm text-slate-500 mt-0.5">Register a driver to your workforce</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Adding..." : "Add Driver"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Personal Details" icon={<User className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controller
              name="driverName"
              control={control}
              render={({ field }) => (
                <Input label="Full Name *" placeholder="e.g. Ramesh Kumar" error={errors.driverName?.message} {...field} />
              )}
            />
            <Controller
              name="mobile"
              control={control}
              render={({ field }) => (
                <Input label="Mobile Number *" placeholder="10-digit number" error={errors.mobile?.message} {...field} />
              )}
            />
            <Controller
              name="alternateMobile"
              control={control}
              render={({ field }) => <Input label="Alternate Mobile" placeholder="Optional" {...field} />}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => <Input type="email" label="Email Address" placeholder="Optional" error={errors.email?.message} {...field} />}
            />
          </div>
        </DetailCard>

        <DetailCard title="Identity & Documents" icon={<FileText className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Controller
              name="licenseNumber"
              control={control}
              render={({ field }) => <Input label="Driving License No." placeholder="e.g. MH1220110001234" {...field} />}
            />
            <Controller
              name="licenseType"
              control={control}
              render={({ field }) => (
                <Select
                  label="License Type"
                  options={[
                    { label: "Heavy Motor Vehicle (HMV)", value: "HMV" },
                    { label: "Light Motor Vehicle (LMV)", value: "LMV" },
                    { label: "Hazardous Goods", value: "Hazardous" },
                  ]}
                  {...field}
                />
              )}
            />
            <Controller
              name="licenseExpiry"
              control={control}
              render={({ field }) => <Input type="date" label="License Expiry" {...field} />}
            />
            <Controller
              name="aadhaarNumber"
              control={control}
              render={({ field }) => <Input label="Aadhaar Number" placeholder="12-digit number" {...field} />}
            />
          </div>
        </DetailCard>

        <DetailCard title="Employment Details" icon={<Wallet className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Controller
              name="salary"
              control={control}
              render={({ field }) => (
                <Input 
                  type="number" 
                  label="Monthly Salary (₹)" 
                  placeholder="0.00" 
                  onChange={(e) => field.onChange(parseFloat(e.target.value) || 0)}
                  value={field.value} 
                />
              )}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  label="Initial Status"
                  options={[
                    { label: "Available", value: "available" },
                    { label: "On Leave", value: "on_leave" },
                    { label: "Inactive", value: "inactive" },
                  ]}
                  {...field}
                />
              )}
            />
          </div>
        </DetailCard>
      </form>
    </div>
  );
}
