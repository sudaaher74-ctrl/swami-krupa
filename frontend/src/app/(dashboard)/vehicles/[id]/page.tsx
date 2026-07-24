"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Truck, Calendar, MapPin, Wrench, FileText, ChevronRight } from "lucide-react";
import Link from "next/link";
import { DetailCard } from "@/components/ui/DetailCard";
import { cn, getStatusColor, formatCurrency } from "@/lib/utils";
import api from "@/lib/api";

export default function VehicleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const { data: vehicle, isLoading } = useQuery({
    queryKey: ["vehicle", id],
    queryFn: async () => {
      // Mock data for proof of concept since backend endpoint might not exist yet
      return {
        _id: id,
        vehicleNumber: "MH 12 AB 1234",
        vehicleType: "truck",
        status: "available",
        capacity: 15,
        make: "Tata Motors",
        model: "Signa 4923.T",
        year: 2021,
        fitnessExpiry: "2026-10-15",
        insuranceExpiry: "2026-08-20",
        totalTrips: 142,
        totalRevenue: 1250000,
        maintenanceCost: 45000,
        lastLocation: "Mumbai Hub, MH"
      };
    }
  });

  if (isLoading) {
    return <div className="p-8 text-center text-slate-500">Loading vehicle profile...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <button 
          onClick={() => router.back()}
          className="p-2.5 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-slate-900">{vehicle?.vehicleNumber}</h1>
            <span className={cn("text-xs font-medium px-2.5 py-1 rounded-full capitalize", getStatusColor(vehicle?.status || ""))}>
              {vehicle?.status}
            </span>
          </div>
          <p className="text-sm text-slate-500 flex items-center gap-1.5 mt-1">
            <span className="capitalize">{vehicle?.make} {vehicle?.model}</span>
            <span>•</span>
            <span>{vehicle?.capacity} Tons</span>
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Details (Col Span 2) */}
        <div className="lg:col-span-2 space-y-6">
          <DetailCard title="Overview" icon={<Truck className="w-5 h-5 text-slate-600" />}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Type</p>
                <p className="text-sm font-semibold text-slate-900 capitalize">{vehicle?.vehicleType}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Year</p>
                <p className="text-sm font-semibold text-slate-900">{vehicle?.year}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Total Trips</p>
                <p className="text-sm font-semibold text-slate-900">{vehicle?.totalTrips}</p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1 uppercase tracking-wider">Location</p>
                <p className="text-sm font-semibold text-slate-900 flex items-center gap-1">
                  <MapPin className="w-3 h-3 text-slate-400" /> {vehicle?.lastLocation}
                </p>
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Financial Performance" icon={<FileText className="w-5 h-5 text-slate-600" />}>
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="flex-1 p-5 bg-blue-50/50 rounded-2xl border border-blue-100">
                <p className="text-xs font-medium text-blue-600 mb-1 uppercase tracking-wider">Total Revenue Generated</p>
                <p className="text-2xl font-bold text-blue-900">{formatCurrency(vehicle?.totalRevenue || 0)}</p>
              </div>
              <div className="flex-1 p-5 bg-red-50/50 rounded-2xl border border-red-100">
                <p className="text-xs font-medium text-red-600 mb-1 uppercase tracking-wider">Maintenance & Expenses</p>
                <p className="text-2xl font-bold text-red-900">{formatCurrency(vehicle?.maintenanceCost || 0)}</p>
              </div>
            </div>
          </DetailCard>
        </div>

        {/* Sidebar (Col Span 1) */}
        <div className="space-y-6">
          <DetailCard 
            title="Compliance" 
            icon={<Calendar className="w-5 h-5 text-slate-600" />}
            action={<button className="text-sm font-medium text-blue-600 hover:text-blue-700">Update</button>}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                <div>
                  <p className="text-xs font-medium text-emerald-700">Fitness Certificate</p>
                  <p className="text-[10px] text-emerald-600 mt-0.5">Expires {vehicle?.fitnessExpiry}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-emerald-500"></div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-orange-50 border border-orange-100">
                <div>
                  <p className="text-xs font-medium text-orange-700">Insurance Policy</p>
                  <p className="text-[10px] text-orange-600 mt-0.5">Expires {vehicle?.insuranceExpiry}</p>
                </div>
                <div className="w-2 h-2 rounded-full bg-orange-500"></div>
              </div>
            </div>
          </DetailCard>

          <DetailCard title="Recent Maintenance" icon={<Wrench className="w-5 h-5 text-slate-600" />}>
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <Wrench className="w-8 h-8 text-slate-200 mb-3" />
              <p className="text-sm font-medium text-slate-900">No recent maintenance</p>
              <p className="text-xs text-slate-500 mt-1">Vehicle is in good condition.</p>
            </div>
            <button className="w-full mt-4 flex items-center justify-center gap-2 py-2.5 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors">
              Schedule Service <ChevronRight className="w-4 h-4" />
            </button>
          </DetailCard>
        </div>
      </div>
    </div>
  );
}
