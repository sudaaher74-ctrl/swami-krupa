"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ArrowLeft, MapPin, Users, Box, Wallet } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";

import { DetailCard } from "@/components/ui/DetailCard";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import api from "@/lib/api";

const tripSchema = z.object({
  customer: z.string().min(1, "Customer is required"),
  vehicle: z.string().min(1, "Vehicle is required"),
  driver: z.string().min(1, "Driver is required"),
  bookingDate: z.string().min(1, "Booking date is required"),
  loadingPoint: z.string().min(1, "Loading point is required"),
  destination: z.string().min(1, "Destination is required"),
  containerNumber: z.string().optional(),
  containerSize: z.string().optional(),
  material: z.string().optional(),
  weight: z.number().optional(),
  freightAmount: z.number().min(0, "Must be non-negative"),
  dieselAdvance: z.number().min(0, "Must be non-negative"),
  driverAdvance: z.number().min(0, "Must be non-negative"),
});

type TripFormValues = z.infer<typeof tripSchema>;

export default function CreateTripPage() {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: customers } = useQuery({
    queryKey: ["customers"],
    queryFn: async () => {
      const { data } = await api.get("/customers?limit=100");
      return data?.data || [];
    }
  });

  const { data: vehicles } = useQuery({
    queryKey: ["vehicles"],
    queryFn: async () => {
      const { data } = await api.get("/vehicles?limit=100");
      return data?.data || [];
    }
  });

  const { data: drivers } = useQuery({
    queryKey: ["drivers"],
    queryFn: async () => {
      const { data } = await api.get("/drivers?limit=100");
      return data?.data || [];
    }
  });

  const { control, handleSubmit, watch, formState: { errors } } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      bookingDate: new Date().toISOString().split("T")[0],
      containerSize: "",
      freightAmount: 0,
      dieselAdvance: 0,
      driverAdvance: 0,
    }
  });

  const freightAmount = watch("freightAmount") || 0;
  const dieselAdvance = watch("dieselAdvance") || 0;
  const driverAdvance = watch("driverAdvance") || 0;
  const totalAdvances = dieselAdvance + driverAdvance;
  const estimatedProfit = freightAmount - totalAdvances;

  const onSubmit = async (data: TripFormValues) => {
    setIsSubmitting(true);
    try {
      await api.post("/trips", data);
      toast.success("Trip created successfully!");
      router.push("/trips");
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to create trip");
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
            <h1 className="text-2xl font-bold text-slate-900">Create New Trip</h1>
            <p className="text-sm text-slate-500 mt-0.5">Enter details to dispatch a new trip</p>
          </div>
        </div>
        <button
          onClick={handleSubmit(onSubmit)}
          disabled={isSubmitting}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl font-medium text-sm shadow-sm transition-colors"
        >
          {isSubmitting ? "Creating..." : "Create Trip"}
        </button>
      </div>

      <form className="space-y-6">
        <DetailCard title="Parties & Allocation" icon={<Users className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="customer"
              control={control}
              render={({ field }) => (
                <Select
                  label="Customer *"
                  placeholder="Select customer"
                  error={errors.customer?.message}
                  options={customers?.map((c: any) => ({ label: c.customerName, value: c._id })) || []}
                  {...field}
                />
              )}
            />
            <Controller
              name="vehicle"
              control={control}
              render={({ field }) => (
                <Select
                  label="Vehicle *"
                  placeholder="Select vehicle"
                  error={errors.vehicle?.message}
                  options={vehicles?.map((v: any) => ({ label: v.vehicleNumber, value: v._id })) || []}
                  {...field}
                />
              )}
            />
            <Controller
              name="driver"
              control={control}
              render={({ field }) => (
                <Select
                  label="Driver *"
                  placeholder="Select driver"
                  error={errors.driver?.message}
                  options={drivers?.map((d: any) => ({ label: d.driverName, value: d._id })) || []}
                  {...field}
                />
              )}
            />
          </div>
        </DetailCard>

        <DetailCard title="Route & Timing" icon={<MapPin className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="loadingPoint"
              control={control}
              render={({ field }) => (
                <Input label="Loading Point *" placeholder="e.g. Mumbai Port" error={errors.loadingPoint?.message} {...field} />
              )}
            />
            <Controller
              name="destination"
              control={control}
              render={({ field }) => (
                <Input label="Destination *" placeholder="e.g. Delhi Warehouse" error={errors.destination?.message} {...field} />
              )}
            />
            <Controller
              name="bookingDate"
              control={control}
              render={({ field }) => (
                <Input type="date" label="Booking Date *" error={errors.bookingDate?.message} {...field} />
              )}
            />
          </div>
        </DetailCard>

        <DetailCard title="Cargo Details" icon={<Box className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Controller
              name="containerNumber"
              control={control}
              render={({ field }) => (
                <Input label="Container Number" placeholder="e.g. MSKU1234567" {...field} />
              )}
            />
            <Controller
              name="containerSize"
              control={control}
              render={({ field }) => (
                <Select
                  label="Container Size"
                  placeholder="Select size"
                  options={[
                    { label: "20ft", value: "20ft" },
                    { label: "40ft", value: "40ft" },
                    { label: "45ft", value: "45ft" },
                  ]}
                  {...field}
                />
              )}
            />
            <Controller
              name="material"
              control={control}
              render={({ field }) => (
                <Input label="Material" placeholder="e.g. Electronics" {...field} />
              )}
            />
            <Controller
              name="weight"
              control={control}
              render={({ field }) => (
                <Input 
                  type="number" 
                  label="Weight (MT)" 
                  placeholder="0.00" 
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  value={field.value || ""} 
                />
              )}
            />
          </div>
        </DetailCard>

        <DetailCard title="Financials & Advances" icon={<Wallet className="w-5 h-5 text-slate-600" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Controller
              name="freightAmount"
              control={control}
              render={({ field }) => (
                <Input 
                  type="number" 
                  label="Total Freight Amount (₹)" 
                  placeholder="0.00" 
                  error={errors.freightAmount?.message}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  value={field.value} 
                />
              )}
            />
            <Controller
              name="dieselAdvance"
              control={control}
              render={({ field }) => (
                <Input 
                  type="number" 
                  label="Diesel Advance (₹)" 
                  placeholder="0.00" 
                  error={errors.dieselAdvance?.message}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  value={field.value} 
                />
              )}
            />
            <Controller
              name="driverAdvance"
              control={control}
              render={({ field }) => (
                <Input 
                  type="number" 
                  label="Driver Advance (₹)" 
                  placeholder="0.00" 
                  error={errors.driverAdvance?.message}
                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                  value={field.value} 
                />
              )}
            />
          </div>
          <div className="mt-6 p-4 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-8">
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Total Advances</p>
                <p className="text-lg font-bold text-red-600">₹{totalAdvances.toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Est. Gross Profit</p>
                <p className="text-lg font-bold text-emerald-600">₹{estimatedProfit.toLocaleString()}</p>
              </div>
            </div>
            <p className="text-xs text-slate-500 italic">Profit is dynamically calculated based on advances.</p>
          </div>
        </DetailCard>
      </form>
    </div>
  );
}
