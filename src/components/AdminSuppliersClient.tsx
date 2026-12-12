"use client";

import React, { useMemo, useState } from "react";
import { Check, Copy, Factory, Plus, Sparkles, X } from "lucide-react";
import type { Supplier, SupplierStatus } from "@/lib/types";

const SAMPLE_STATUSES: { id: SupplierStatus; label: string }[] = [
  { id: "not_contacted", label: "Not Contacted" },
  { id: "contacted", label: "Contacted" },
  { id: "sample_ordered", label: "Sample Ordered" },
  { id: "approved", label: "Approved Mill" },
];

export function AdminSuppliersClient({ initialSuppliers }: { initialSuppliers: Supplier[] }) {
  const [suppliers, setSuppliers] = useState<Supplier[]>(initialSuppliers);
  const [modalOpen, setModalOpen] = useState(false);

  // RFQ Generator State
  const [rfqProduct, setRfqProduct] = useState("260gsm Boxy Heavyweight Graphic Tee");
  const [rfqHub, setRfqHub] = useState("Guangzhou");
  const [rfqQty, setRfqQty] = useState(150);
  const [rfqTargetCny, setRfqTargetCny] = useState(20);
  const [rfqCustomTags, setRfqCustomTags] = useState(true);
  const [copiedRfq, setCopiedRfq] = useState(false);

  // New Supplier form
  const [name, setName] = useState("");
  const [city, setCity] = useState("Guangzhou");
  const [specialty, setSpecialty] = useState("");
  const [platform, setPlatform] = useState<"Alibaba" | "1688" | "Made-in-China" | "CJdropshipping">("Made-in-China");
  const [moq, setMoq] = useState(50);
  const [cnyMin, setCnyMin] = useState(18);
  const [cnyMax, setCnyMax] = useState(32);
  const [leadDays, setLeadDays] = useState(14);
  const [contact, setContact] = useState("");
  const [notes, setNotes] = useState("");

  const rfqText = useMemo(() => {
    return `Hello Team,

We are PARAGON FALCON Apparel Studio (Karachi, Pakistan) — an online minimalist streetwear label launching our Autumn/Winter Drop 01 across Karachi, Lahore, and Islamabad.

We are sourcing a direct ${rfqHub} factory partner for:
• Product: ${rfqProduct}
• Initial Test Order: ${rfqQty} pcs (split across S / M / L / XL, 2 colorways)
• Repeat Volume: 300–500 pcs/month after successful test sell-through
• Target EXW / FOB Price: ¥${rfqTargetCny} CNY/pc (please share tiered pricing for 100 / 200 / 500 pcs)
${rfqCustomTags ? "• Custom Branding: Woven PARAGON FALCON neck label + satin care tag + frosted zip poly bag" : "• Blank / Private Label ready"}

Please reply with:
1. Fabric GSM specification & real close-up stitching photos/videos
2. Sample cost + express courier lead time to Karachi, Pakistan (or our Guangzhou consolidator warehouse)
3. Exact MOQ per colorway and bulk production days
4. Alibaba Trade Assurance / 1688 factory catalog link

Thank you,
Founder — PARAGON FALCON Apparel Studio (Pakistan)`;
  }, [rfqProduct, rfqHub, rfqQty, rfqTargetCny, rfqCustomTags]);

  const copyRfq = () => {
    navigator.clipboard?.writeText(rfqText);
    setCopiedRfq(true);
    setTimeout(() => setCopiedRfq(false), 1800);
  };

  const updateStatus = async (id: number, sample_status: SupplierStatus) => {
    const res = await fetch("/api/admin/suppliers", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, sample_status }),
    });
    const data = await res.json();
    if (res.ok && data.supplier) {
      setSuppliers((prev) => prev.map((s) => (s.id === id ? data.supplier : s)));
    }
  };

  const addSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/suppliers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        city,
        specialty,
        platform,
        moq_pcs: Number(moq),
        unit_cost_cny_min: Number(cnyMin),
        unit_cost_cny_max: Number(cnyMax),
        lead_time_days: Number(leadDays),
        contact_handle: contact,
        notes,
      }),
    });
    const data = await res.json();
    if (res.ok && data.supplier) {
      setSuppliers((prev) => [...prev, data.supplier]);
      setModalOpen(false);
      setName("");
      setSpecialty("");
      setContact("");
      setNotes("");
    }
  };

  return (
    <div className="space-y-8">
      {/* Suppliers Directory */}
      <div>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <p className="text-xs text-[#5C5B56]">
            Direct Chinese garment hubs (Alibaba, 1688, Made-in-China). Update sample progress as you negotiate.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Factory Lead
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
          {suppliers.map((s) => (
            <div key={s.id} className="border border-[#E5E2DA] bg-white p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Factory className="h-4 w-4 text-[#0F5132]" />
                    <h3 className="text-sm font-semibold text-[#111111]">{s.name}</h3>
                  </div>
                  <p className="mt-0.5 text-[11px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    {s.city}, China · {s.platform}
                  </p>
                </div>

                <select
                  value={s.sample_status}
                  onChange={(e) => updateStatus(s.id, e.target.value as SupplierStatus)}
                  className={`border px-2.5 py-1 text-[11px] font-semibold uppercase tracking-[0.08em] outline-none ${
                    s.sample_status === "approved"
                      ? "border-[#0F5132] bg-[#0F5132]/10 text-[#0F5132]"
                      : s.sample_status === "sample_ordered"
                      ? "border-amber-400 bg-amber-50 text-amber-900"
                      : "border-[#D8D4CA] bg-[#FAFAF8] text-[#111111]"
                  }`}
                >
                  {SAMPLE_STATUSES.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="mt-3 text-xs font-medium text-[#111111]">{s.specialty}</p>
              <p className="mt-1 text-xs text-[#5C5B56]">{s.notes}</p>

              <div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#E5E2DA] pt-3 font-mono text-[11px]">
                <div>
                  <span className="block font-sans text-[10px] uppercase text-[#8E8C84]">MOQ</span>
                  <strong>{s.moq_pcs} pcs</strong>
                </div>
                <div>
                  <span className="block font-sans text-[10px] uppercase text-[#8E8C84]">
                    Unit Cost
                  </span>
                  <strong>
                    ¥{s.unit_cost_cny_min}–¥{s.unit_cost_cny_max}
                  </strong>
                </div>
                <div>
                  <span className="block font-sans text-[10px] uppercase text-[#8E8C84]">
                    Lead Time
                  </span>
                  <strong>{s.lead_time_days} days</strong>
                </div>
              </div>

              <p className="mt-3 bg-[#F3F2EE] px-3 py-1.5 font-mono text-[11px] text-[#5C5B56]">
                {s.contact_handle}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Copy-Ready Alibaba / 1688 / WeChat RFQ Generator */}
      <div className="border border-[#111111] bg-white p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E5E2DA] pb-4">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#0F5132]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Copy-Ready Factory Outreach</span>
            </div>
            <h2 className="mt-1 font-serif text-2xl font-medium text-[#111111]">
              Alibaba / 1688 / WeChat RFQ Generator
            </h2>
          </div>
          <button
            type="button"
            onClick={copyRfq}
            className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white"
          >
            {copiedRfq ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedRfq ? "Copied to Clipboard" : "Copy RFQ Message"}
          </button>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-4">
            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Target Item Spec
              </label>
              <select
                value={rfqProduct}
                onChange={(e) => setRfqProduct(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 text-xs"
              >
                <option value="260gsm Boxy Heavyweight Graphic Tee">260gsm Boxy Heavyweight Graphic Tee</option>
                <option value="420gsm Washed Boxy Pullover Hoodie (Double-Lined Hood)">420gsm Boxy Pullover Hoodie</option>
                <option value="13.5oz Enzyme-Washed Cropped Denim Jacket">13.5oz Washed Denim Jacket</option>
                <option value="310gsm Matte Twill Wide-Leg Cargo Trousers">310gsm Wide-Leg Cargo Trousers</option>
                <option value="6-Panel Brushed Cotton Twill Cap + Woven Labels">6-Panel Caps + Custom Trim</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  China Hub
                </label>
                <select
                  value={rfqHub}
                  onChange={(e) => setRfqHub(e.target.value)}
                  className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 text-xs"
                >
                  <option value="Guangzhou">Guangzhou</option>
                  <option value="Foshan">Foshan</option>
                  <option value="Zhuhai">Zhuhai</option>
                  <option value="Dongguan">Dongguan</option>
                  <option value="Yiwu">Yiwu</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  Test Qty (pcs)
                </label>
                <input
                  type="number"
                  value={rfqQty}
                  onChange={(e) => setRfqQty(Number(e.target.value))}
                  className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                Target Unit Price (CNY ¥)
              </label>
              <input
                type="number"
                value={rfqTargetCny}
                onChange={(e) => setRfqTargetCny(Number(e.target.value))}
                className="w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[#111111]">
              <input
                type="checkbox"
                checked={rfqCustomTags}
                onChange={(e) => setRfqCustomTags(e.target.checked)}
              />
              Include custom PARAGON FALCON woven neck tags &amp; frosted bag
            </label>
          </div>

          <div className="lg:col-span-8">
            <pre className="h-full whitespace-pre-wrap border border-[#E5E2DA] bg-[#FAFAF8] p-5 font-mono text-xs leading-relaxed text-[#111111]">
              {rfqText}
            </pre>
          </div>
        </div>
      </div>

      {/* Add Supplier Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg border border-[#E5E2DA] bg-[#FAFAF8] p-7">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-3">
              <h3 className="font-serif text-2xl font-medium">Add China Supplier Lead</h3>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>
            <form onSubmit={addSupplier} className="mt-5 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="Factory Name *"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="border border-[#D8D4CA] bg-white px-3 py-2"
                />
                <input
                  required
                  placeholder="City (e.g. Guangzhou)"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="border border-[#D8D4CA] bg-white px-3 py-2"
                />
              </div>
              <input
                required
                placeholder="Specialty (e.g. Heavyweight Hoodies & Fleece)"
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-white px-3 py-2"
              />
              <div className="grid grid-cols-4 gap-2">
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as "Alibaba" | "1688" | "Made-in-China" | "CJdropshipping")}
                  className="border border-[#D8D4CA] bg-white px-2 py-2"
                >
                  <option value="Made-in-China">Made-in-China</option>
                  <option value="CJdropshipping">CJdropshipping</option>
                  <option value="Alibaba">Alibaba</option>
                  <option value="1688">1688</option>
                </select>
                <input
                  type="number"
                  placeholder="MOQ"
                  value={moq}
                  onChange={(e) => setMoq(Number(e.target.value))}
                  className="border border-[#D8D4CA] bg-white px-2 py-2 font-mono"
                />
                <input
                  type="number"
                  placeholder="Min ¥"
                  value={cnyMin}
                  onChange={(e) => setCnyMin(Number(e.target.value))}
                  className="border border-[#D8D4CA] bg-white px-2 py-2 font-mono"
                />
                <input
                  type="number"
                  placeholder="Max ¥"
                  value={cnyMax}
                  onChange={(e) => setCnyMax(Number(e.target.value))}
                  className="border border-[#D8D4CA] bg-white px-2 py-2 font-mono"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input
                  required
                  placeholder="WeChat / Alibaba Handle"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className="border border-[#D8D4CA] bg-white px-3 py-2 font-mono"
                />
                <input
                  type="number"
                  placeholder="Lead Time (days)"
                  value={leadDays}
                  onChange={(e) => setLeadDays(Number(e.target.value))}
                  className="border border-[#D8D4CA] bg-white px-3 py-2 font-mono"
                />
              </div>
              <textarea
                rows={2}
                placeholder="Notes (MOQ flexibility, customs agent compatibility...)"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="w-full border border-[#D8D4CA] bg-white px-3 py-2"
              />
              <button
                type="submit"
                className="w-full bg-[#111111] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
              >
                Save Supplier Lead
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
