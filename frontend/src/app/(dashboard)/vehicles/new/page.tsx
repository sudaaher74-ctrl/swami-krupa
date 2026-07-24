"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, Truck, Calendar, Settings } from "lucide-react";
import { toast } from "sonner";
import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import api from "@/lib/api";

const vehicleSchema = z.object({
  vehicleNumber: z.string().min(1, "Vehicle number is required"),
  ownerName: z.string().optional(),
  ownerType: z.string().optional(),
  vehicleType: z.string().optional(),
  make: z.string().optional(),
  model: z.string().optional(),
  capacity: z.string().optional(),
  status: z.string().optional(),
  insuranceExpiry: z.string().optional(),
  permitExpiry: z.string().optional(),
  fitnessExpiry: z.string().optional(),
  pucExpiry: z.string().optional(),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

export default function CreateVehiclePage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<VehicleFormValues>({
    resolver: zodResolver(vehicleSchema),
    defaultValues: {
      vehicleNumber: "",
      ownerName: "",
      ownerType: "own",
      vehicleType: "truck",
      make: "",
      model: "",
      capacity: "",
      status: "available",
    }
  });

  const onSubmit = async (data: VehicleFormValues) => {
    setIsSubmitting(true);
    try {
      await api.post("/vehicles", data);
      toast.success("Vehicle added successfully!");
      router.push("/vehicles");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to add vehicle");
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
            <h1 className="text-2xl font-bold text-slate-900">Add New Vehicle</h1>
            <p className="text-sm text-slate-500 mt-0.5">Register a new asset to your fleet</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Adding..." : "Add Vehicle"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Basic Details" icon={<Truck className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="vehicleNumber"
              control={control}
              render={({ field }) => (
                <Input label="Vehicle Number *" placeholder="e.g. MH12AB1234" error={errors.vehicleNumber?.message} {...field} />
              )}
            />
            <Controller
              name="vehicleType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Vehicle Type"
                  options={[
                    { label: "Truck", value: "truck" },
                    { label: "Trailer", value: "trailer" },
                    { label: "Container", value: "container" },
                    { label: "Tanker", value: "tanker" },
                    { label: "Tipper", value: "tipper" },
                    { label: "Tempo / LCV", value: "lcv" },
                  ]}
                  {...field}
                />
              )}
            />
            <Controller
              name="ownerType"
              control={control}
              render={({ field }) => (
                <Select
                  label="Owner Type"
                  options={[
                    { label: "Own Fleet", value: "own" },
                    { label: "Attached", value: "attached" },
                    { label: "Market", value: "market" },
                  ]}
                  {...field}
                />
              )}
            />
            <Controller
              name="make"
              control={control}
              render={({ field }) => <Input label="Make / Manufacturer" placeholder="e.g. Tata Motors" {...field} />}
            />
            <Controller
              name="model"
              control={control}
              render={({ field }) => <Input label="Model" placeholder="e.g. Signa 4923.T" {...field} />}
            />
            <Controller
              name="capacity"
              control={control}
              render={({ field }) => <Input label="Capacity" placeholder="e.g. 20 MT" {...field} />}
            />
          </div>
        </DetailCard>

        <DetailCard title="Compliance & Expiry Dates" icon={<Calendar className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Controller
              name="insuranceExpiry"
              control={control}
              render={({ field }) => <Input type="date" label="Insurance Expiry" {...field} />}
            />
            <Controller
              name="permitExpiry"
              control={control}
              render={({ field }) => <Input type="date" label="Permit Expiry" {...field} />}
            />
            <Controller
              name="fitnessExpiry"
              control={control}
              render={({ field }) => <Input type="date" label="Fitness Expiry" {...field} />}
            />
            <Controller
              name="pucExpiry"
              control={control}
              render={({ field }) => <Input type="date" label="PUC Expiry" {...field} />}
            />
          </div>
        </DetailCard>

        <DetailCard title="System Preferences" icon={<Settings className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="ownerName"
              control={control}
              render={({ field }) => <Input label="Registered Owner Name" placeholder="Leave blank if company owned" {...field} />}
            />
            <Controller
              name="status"
              control={control}
              render={({ field }) => (
                <Select
                  label="Initial Status"
                  options={[
                    { label: "Available", value: "available" },
                    { label: "Maintenance", value: "maintenance" },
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
