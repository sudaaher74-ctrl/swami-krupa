"use client";
import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Building2 } from "lucide-react";
import { Input } from "@/components/ui/Input";
import api from "@/lib/api";
import { toast } from "sonner";

interface CompanyForm {
  jurisdiction: string;
  name: string;
  tagline: string;
  addressLine: string;
  email: string;
  mobile: string;
  pan: string;
  gst: string;
  bankName: string;
  branch: string;
  accountNumber: string;
  ifsc: string;
  terms: string;
  proprietorLabel: string;
}

const emptyForm: CompanyForm = {
  jurisdiction: "", name: "", tagline: "", addressLine: "", email: "", mobile: "",
  pan: "", gst: "", bankName: "", branch: "", accountNumber: "", ifsc: "", terms: "", proprietorLabel: "",
};

export default function SettingsPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState<CompanyForm>(emptyForm);
  const [isSaving, setIsSaving] = useState(false);

  const { data: company } = useQuery({
    queryKey: ["company"],
    queryFn: async () => {
      const { data } = await api.get("/company");
      return data?.data;
    },
  });

  useEffect(() => {
    if (!company) return;
    setForm({
      jurisdiction: company.jurisdiction || "",
      name: company.name || "",
      tagline: company.tagline || "",
      addressLine: company.addressLine || "",
      email: company.email || "",
      mobile: company.mobile || "",
      pan: company.pan || "",
      gst: company.gst || "",
      bankName: company.bank?.bankName || "",
      branch: company.bank?.branch || "",
      accountNumber: company.bank?.accountNumber || "",
      ifsc: company.bank?.ifsc || "",
      terms: (company.terms || []).join("\n"),
      proprietorLabel: company.proprietorLabel || "",
    });
  }, [company]);

  const handleChange = (key: keyof CompanyForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await api.put("/company", {
        jurisdiction: form.jurisdiction,
        name: form.name,
        tagline: form.tagline,
        addressLine: form.addressLine,
        email: form.email,
        mobile: form.mobile,
        pan: form.pan,
        gst: form.gst,
        bank: {
          bankName: form.bankName,
          branch: form.branch,
          accountNumber: form.accountNumber,
          ifsc: form.ifsc,
        },
        terms: form.terms.split("\n").map((t) => t.trim()).filter(Boolean),
        proprietorLabel: form.proprietorLabel,
      });
      toast.success("Company details saved");
      queryClient.invalidateQueries({ queryKey: ["company"] });
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to save");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="page-header">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-500">Company details used on every PO letterhead</p>
        </div>
      </div>

      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-100">
            <Building2 className="w-5 h-5 text-slate-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-slate-900">Company Profile</h3>
            <p className="text-sm text-slate-500">Shown at the top of every generated PO PDF</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Jurisdiction Line" value={form.jurisdiction} onChange={handleChange("jurisdiction")} placeholder="Subject To Navi Mumbai Jurisdiction" />
          <Input label="Company Name" value={form.name} onChange={handleChange("name")} placeholder="SWAMI KRUPA ROADLINES" />
          <Input label="Tagline" value={form.tagline} onChange={handleChange("tagline")} placeholder="FLEET OWNERS & TRANSPORT CONTRACTORS" />
          <Input label="Proprietor Label" value={form.proprietorLabel} onChange={handleChange("proprietorLabel")} placeholder="Proprietor" />
          <div className="sm:col-span-2">
            <Input label="Address" value={form.addressLine} onChange={handleChange("addressLine")} placeholder="Full address as it should appear on the PO" />
          </div>
          <Input label="Email" value={form.email} onChange={handleChange("email")} placeholder="you@example.com" />
          <Input label="Mobile" value={form.mobile} onChange={handleChange("mobile")} placeholder="9987010013 / 8888522803" />
          <Input label="PAN" value={form.pan} onChange={handleChange("pan")} placeholder="CAYPG4986P" />
          <Input label="GSTIN" value={form.gst} onChange={handleChange("gst")} placeholder="Optional" />
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h4 className="text-sm font-bold text-slate-900 mb-3">Bank Details</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input label="Bank Name" value={form.bankName} onChange={handleChange("bankName")} placeholder="IDFC FIRST BANK" />
            <Input label="Branch" value={form.branch} onChange={handleChange("branch")} placeholder="SANPADA-400705." />
            <Input label="Account No." value={form.accountNumber} onChange={handleChange("accountNumber")} placeholder="10172961554" />
            <Input label="IFSC Code" value={form.ifsc} onChange={handleChange("ifsc")} placeholder="IDFB0040144" />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-1.5">
          <label className="text-sm font-medium text-slate-700">Terms & Conditions (one per line)</label>
          <textarea
            value={form.terms}
            onChange={handleChange("terms")}
            rows={4}
            className="w-full bg-white border border-slate-200 text-slate-900 text-sm rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent block p-2.5 outline-none transition-all"
          />
        </div>

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors shadow-sm shadow-blue-500/20"
          >
            {isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}
