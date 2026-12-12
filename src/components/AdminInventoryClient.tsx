"use client";

import React, { useState } from "react";
import { Check, Plus, Save, X } from "lucide-react";
import { calcSavingsPct, formatPKR } from "@/lib/constants";
import type { Category, GarmentType, Product } from "@/lib/types";

export function AdminInventoryClient({ initialProducts }: { initialProducts: Product[] }) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [edits, setEdits] = useState<
    Record<number, { price_pkr: number; stock: Record<string, number> }>
  >({});
  const [savedId, setSavedId] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // New Product form
  const [newName, setNewName] = useState("");
  const [newSku, setNewSku] = useState("ALQ-02-");
  const [newCat, setNewCat] = useState<Category>("unisex");
  const [newType, setNewType] = useState<GarmentType>("Graphic Tee");
  const [newPrice, setNewPrice] = useState(1650);
  const [newLama, setNewLama] = useState(2150);
  const [newCny, setNewCny] = useState(21);
  const [newLanded, setNewLanded] = useState(840);
  const [newOrigin, setNewOrigin] = useState("Guangzhou, China");
  const [newFabric, setNewFabric] = useState("260gsm 100% Combed Ring-Spun Cotton");
  const [newDesc, setNewDesc] = useState("");
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState("");

  const getEditState = (p: Product) =>
    edits[p.id] ?? { price_pkr: p.price_pkr, stock: { ...p.stock } };

  const updatePrice = (p: Product, price_pkr: number) => {
    const cur = getEditState(p);
    setEdits((prev) => ({ ...prev, [p.id]: { ...cur, price_pkr } }));
  };

  const updateStock = (p: Product, size: string, qty: number) => {
    const cur = getEditState(p);
    setEdits((prev) => ({
      ...prev,
      [p.id]: { ...cur, stock: { ...cur.stock, [size]: Math.max(0, qty) } },
    }));
  };

  const saveProduct = async (p: Product) => {
    const cur = getEditState(p);
    const res = await fetch(`/api/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        price_pkr: cur.price_pkr,
        stock: cur.stock,
      }),
    });
    const data = await res.json();
    if (res.ok && data.product) {
      setProducts((prev) => prev.map((x) => (x.id === p.id ? data.product : x)));
      setSavedId(p.id);
      setTimeout(() => setSavedId(null), 1500);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    setCreateErr("");
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          sku: newSku,
          category: newCat,
          item_type: newType,
          price_pkr: Number(newPrice),
          lama_benchmark_pkr: Number(newLama),
          unit_cost_cny: Number(newCny),
          landed_cost_pkr: Number(newLanded),
          origin_city: newOrigin,
          fabric_spec: newFabric,
          description: newDesc,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateErr(data.error || "Failed to add product.");
      } else {
        setProducts((prev) => [data.product, ...prev]);
        setModalOpen(false);
        setNewName("");
        setNewSku("ALQ-02-");
        setNewDesc("");
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-[#5C5B56]">
          Edit live PKR pricing or per-size warehouse stock below. Changes immediately update the customer storefront.
        </p>
        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 bg-[#111111] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-white hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Add New Drop Piece
        </button>
      </div>

      <div className="mt-6 space-y-4">
        {products.map((p) => {
          const cur = getEditState(p);
          const marginPkr = cur.price_pkr - p.landed_cost_pkr;
          const marginPct = Math.round((marginPkr / Math.max(1, cur.price_pkr)) * 100);
          const undercut = calcSavingsPct(cur.price_pkr, p.lama_benchmark_pkr);
          const totalUnits = Object.values(cur.stock).reduce((a, b) => a + b, 0);

          return (
            <div
              key={p.id}
              className="grid grid-cols-1 items-center gap-5 border border-[#E5E2DA] bg-white p-5 lg:grid-cols-12"
            >
              <div className="flex items-center gap-4 lg:col-span-4">
                <img
                  src={p.images[0] || "/images/prod-graphic-tee.jpg"}
                  alt={p.name}
                  className="h-20 w-16 shrink-0 bg-[#F3F2EE] object-cover object-top"
                />
                <div>
                  <p className="font-mono text-[10px] text-[#8E8C84]">
                    {p.sku} · {p.origin_city.split(",")[0]}
                  </p>
                  <p className="text-sm font-semibold text-[#111111]">{p.name}</p>
                  <p className="mt-0.5 text-[11px] text-[#5C5B56]">
                    Landed: <span className="font-mono">{formatPKR(p.landed_cost_pkr)}</span> (¥{p.unit_cost_cny}) · Margin{" "}
                    <span className="font-mono font-semibold text-[#0F5132]">{marginPct}%</span>
                  </p>
                </div>
              </div>

              {/* Price Input */}
              <div className="lg:col-span-2">
                <label className="block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  Retail Price (PKR)
                </label>
                <input
                  type="number"
                  value={cur.price_pkr}
                  onChange={(e) => updatePrice(p, Number(e.target.value))}
                  className="mt-1 w-full border border-[#D8D4CA] bg-[#FAFAF8] px-3 py-2 font-mono text-xs font-semibold outline-none focus:border-[#111111]"
                />
                <p className="mt-1 text-[10px] text-[#0F5132]">
                  {undercut}% under Lama ({formatPKR(p.lama_benchmark_pkr)})
                </p>
              </div>

              {/* Stock Per Size */}
              <div className="lg:col-span-4">
                <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  <span>Warehouse Stock By Size</span>
                  <span className="font-mono font-semibold text-[#111111]">
                    Total: {totalUnits} pcs
                  </span>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {p.sizes.map((sz) => (
                    <div key={sz} className="flex items-center border border-[#D8D4CA] bg-[#FAFAF8]">
                      <span className="border-r border-[#D8D4CA] bg-[#F3F2EE] px-2 py-1.5 font-mono text-[10px] font-semibold">
                        {sz}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={cur.stock[sz] ?? 0}
                        onChange={(e) => updateStock(p, sz, Number(e.target.value))}
                        className="w-12 bg-transparent px-2 py-1.5 text-center font-mono text-xs outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Save Button */}
              <div className="flex justify-end lg:col-span-2">
                <button
                  type="button"
                  onClick={() => saveProduct(p)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    savedId === p.id
                      ? "bg-[#0F5132] text-white"
                      : "bg-[#111111] text-white hover:opacity-90"
                  }`}
                >
                  {savedId === p.id ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Saved
                    </>
                  ) : (
                    <>
                      <Save className="h-3.5 w-3.5" />
                      Save
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto border border-[#E5E2DA] bg-[#FAFAF8] p-7 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E5E2DA] pb-4">
              <h2 className="font-serif text-2xl font-medium">Add New Drop SKU</h2>
              <button type="button" onClick={() => setModalOpen(false)}>
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Product Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Heavyweight Zip Hoodie"
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    SKU *
                  </label>
                  <input
                    type="text"
                    required
                    value={newSku}
                    onChange={(e) => setNewSku(e.target.value)}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs outline-none focus:border-[#111111]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Category
                  </label>
                  <select
                    value={newCat}
                    onChange={(e) => setNewCat(e.target.value as Category)}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none"
                  >
                    <option value="unisex">Unisex</option>
                    <option value="men">Men</option>
                    <option value="women">Women</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Garment Type
                  </label>
                  <select
                    value={newType}
                    onChange={(e) => setNewType(e.target.value as GarmentType)}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none"
                  >
                    <option value="Outerwear">Outerwear</option>
                    <option value="Shacket">Shacket</option>
                    <option value="Denim Jacket">Denim Jacket</option>
                    <option value="Knitwear">Knitwear</option>
                    <option value="Hoodie">Hoodie</option>
                    <option value="Shirt">Shirt</option>
                    <option value="Polo">Polo</option>
                    <option value="Dress">Dress</option>
                    <option value="Graphic Tee">Graphic Tee</option>
                    <option value="Oversize Tee">Oversize Tee</option>
                    <option value="Trousers">Trousers</option>
                    <option value="Cargo Pants">Cargo Pants</option>
                    <option value="Bag">Bag</option>
                    <option value="Footwear">Footwear</option>
                    <option value="Cap">Cap</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    ALQASMI Price (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newPrice}
                    onChange={(e) => setNewPrice(Number(e.target.value))}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Lama Benchmark (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newLama}
                    onChange={(e) => setNewLama(Number(e.target.value))}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    China Unit Cost (CNY ¥)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newCny}
                    onChange={(e) => setNewCny(Number(e.target.value))}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Est. Landed Cost (PKR)
                  </label>
                  <input
                    type="number"
                    required
                    value={newLanded}
                    onChange={(e) => setNewLanded(Number(e.target.value))}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 font-mono text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    China Factory City
                  </label>
                  <input
                    type="text"
                    value={newOrigin}
                    onChange={(e) => setNewOrigin(e.target.value)}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                    Fabric GSM Spec
                  </label>
                  <input
                    type="text"
                    value={newFabric}
                    onChange={(e) => setNewFabric(e.target.value)}
                    className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-[10px] uppercase tracking-[0.14em] text-[#5C5B56]">
                  Description *
                </label>
                <textarea
                  rows={3}
                  required
                  minLength={10}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Describe the silhouette, GSM fabric weight, and finish..."
                  className="w-full border border-[#D8D4CA] bg-white px-3 py-2 text-xs outline-none focus:border-[#111111]"
                />
              </div>

              {createErr && <p className="text-xs text-red-700">{createErr}</p>}

              <button
                type="submit"
                disabled={creating}
                className="w-full bg-[#111111] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
              >
                {creating ? "Publishing to Storefront..." : "Publish New SKU Live"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
