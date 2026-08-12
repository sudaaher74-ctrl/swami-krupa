"use client";
import { useParams, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Download, Pencil } from "lucide-react";
import Link from "next/link";
import api from "@/lib/api";
import { DetailCard } from "@/components/ui/DetailCard";
import { formatDate, formatCurrency } from "@/lib/utils";
import { FileText, Truck, Wallet } from "lucide-react";

export default function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ["invoice", id],
    queryFn: async () => {
      const { data } = await api.get(`/invoices/${id}`);
      return data?.data;
    },
  });

  if (isLoading || !data) {
    return (
      <div className="flex items-center justify-center py-24">
        <div className="w-8 h-8 border-3 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2.5 bg-white rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors shadow-sm">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-slate-900 font-mono">{data.billNo}</h1>
            <p className="text-sm text-slate-500 mt-0.5">{formatDate(data.billDate)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/invoices/${id}/edit`}>
            <button className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-xl font-medium text-sm shadow-sm">
              <Pencil className="w-4 h-4" /> Edit
            </button>
          </Link>
          <button
            onClick={() => window.open(`${process.env.NEXT_PUBLIC_API_URL}/invoices/${id}/pdf`, "_blank")}
            className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium text-sm shadow-sm"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
      </div>

      <DetailCard title="Bill Details" icon={<FileText className="w-5 h-5 text-slate-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Bill To</p>
            <p className="font-semibold text-slate-900">{data.billToName}</p>
            {data.billToAddress && <p className="text-slate-500 mt-1">{data.billToAddress}</p>}
          </div>
          <div className="space-y-2">
            {data.beNo && (
              <div className="flex justify-between"><span className="text-slate-500">BE No.</span><span className="font-medium text-slate-900">{data.beNo}</span></div>
            )}
            {data.gstPayableBy && (
              <div className="flex justify-between"><span className="text-slate-500">GST Payable By</span><span className="font-medium text-slate-900">{data.gstPayableBy}</span></div>
            )}
          </div>
        </div>
      </DetailCard>

      <DetailCard title="Shipment" icon={<Truck className="w-5 h-5 text-slate-600" />}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Trip Date</p><p className="font-medium text-slate-900">{data.tripDate ? formatDate(data.tripDate) : "—"}</p></div>
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Vehicle No.</p><p className="font-medium text-slate-900 font-mono">{data.vehicleNumber || "—"}</p></div>
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Container No.</p><p className="font-medium text-slate-900 font-mono">{data.containerNumber || "—"}</p></div>
        </div>
      </DetailCard>

      <DetailCard title="Particulars" icon={<FileText className="w-5 h-5 text-slate-600" />}>
        <div className="space-y-2">
          <div className="grid grid-cols-12 gap-4 pb-2 border-b border-slate-100 text-xs font-medium text-slate-500 uppercase tracking-wider">
            <div className="col-span-6">Description</div>
            <div className="col-span-2">Weight</div>
            <div className="col-span-2 text-right">Advance</div>
            <div className="col-span-2 text-right">Amount</div>
          </div>
          {(data.particulars || []).map((p: any, i: number) => (
            <div key={i} className="grid grid-cols-12 gap-4 text-sm py-1.5">
              <div className="col-span-6 font-medium text-slate-900">{p.description}</div>
              <div className="col-span-2 text-slate-500">{p.weight || "—"}</div>
              <div className="col-span-2 text-right text-slate-500">{p.advance ? formatCurrency(p.advance) : "—"}</div>
              <div className="col-span-2 text-right font-semibold text-slate-900">{formatCurrency(p.amount || 0)}</div>
            </div>
          ))}
        </div>
      </DetailCard>

      <DetailCard title="Summary" icon={<Wallet className="w-5 h-5 text-slate-600" />}>
        <div className="grid grid-cols-3 gap-6">
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Bill Total</p><p className="text-lg font-bold text-slate-900">{formatCurrency(data.billTotal || 0)}</p></div>
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Advance</p><p className="text-lg font-bold text-emerald-600">{formatCurrency(data.advance || 0)}</p></div>
          <div><p className="text-xs font-medium text-slate-500 uppercase tracking-wider mb-1">Balance</p><p className="text-lg font-bold text-red-600">{formatCurrency(data.balance || 0)}</p></div>
        </div>
      </DetailCard>
    </div>
  );
}
