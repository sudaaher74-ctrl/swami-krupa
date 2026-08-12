"use client";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { InvoiceForm } from "@/components/forms/InvoiceForm";

export default function EditInvoicePage() {
  const { id } = useParams<{ id: string }>();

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
    <InvoiceForm
      invoiceId={id}
      defaultValues={{
        billNo: data.billNo,
        billDate: data.billDate ? new Date(data.billDate).toISOString().split("T")[0] : "",
        beNo: data.beNo || "",
        billToName: data.billToName,
        billToAddress: data.billToAddress || "",
        gstPayableBy: data.gstPayableBy || "",
        tripDate: data.tripDate ? new Date(data.tripDate).toISOString().split("T")[0] : "",
        vehicleNumber: data.vehicleNumber || "",
        containerNumber: data.containerNumber || "",
        advance: data.advance || 0,
        particulars: data.particulars?.length
          ? data.particulars.map((p: any) => ({ description: p.description, weight: p.weight || "", advance: p.advance || 0, amount: p.amount || 0 }))
          : [{ description: "", weight: "", advance: 0, amount: 0 }],
      }}
    />
  );
}
