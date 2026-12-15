"use client";
// "Cheaper elsewhere?" — the customer tells us a lower price he saw. Only the admin sees it;
// it never changes our price by itself.
import { useState } from "react";
import toast from "react-hot-toast";

export default function CheaperElsewhere({ productId, mrp }: { productId: string; mrp: number }) {
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState("");
  const [seller, setSeller] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    const value = Number(price);
    if (!Number.isFinite(value) || value <= 0 || (mrp > 0 && value > mrp)) {
      toast.error(`Enter a price between 1 and ৳${mrp}`);
      return;
    }
    setBusy(true);
    const r = await fetch(`/api/products/${productId}/market-price`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ price: value, seller }),
    });
    setBusy(false);
    const d = await r.json().catch(() => ({}));
    if (!r.ok) {
      toast.error(d.message || d.error || "Could not send");
      return;
    }
    toast.success("Thank you! We will check this price.");
    setOpen(false);
    setPrice("");
    setSeller("");
  };

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="text-sm text-[#156A98] underline">
        Found it cheaper elsewhere? Tell us
      </button>
    );
  return (
    <div className="rounded-lg border border-gray-200 bg-gray-50 p-3 space-y-2">
      <p className="text-sm text-gray-700">What price did you see?</p>
      <div className="flex flex-wrap gap-2">
        <input
          type="text"
          inputMode="decimal"
          value={price}
          onChange={(e) => setPrice(e.target.value.replace(/[^\d.]/g, ""))}
          placeholder="Price ৳"
          className="w-28 rounded-lg border border-gray-300 px-3 py-2 text-black"
        />
        <input
          value={seller}
          onChange={(e) => setSeller(e.target.value)}
          placeholder="Where? (optional)"
          maxLength={100}
          className="flex-1 min-w-[140px] rounded-lg border border-gray-300 px-3 py-2 text-black"
        />
      </div>
      <div className="flex gap-2">
        <button disabled={busy} onClick={send} className="rounded-lg bg-[#0F9D8F] px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {busy ? "Sending..." : "Send"}
        </button>
        <button onClick={() => setOpen(false)} className="rounded-lg border border-gray-300 px-4 py-2 text-sm text-gray-700">
          Cancel
        </button>
      </div>
    </div>
  );
}
