"use client";
// /orders/<invoice no>: the page the barcode on a printed invoice opens. Shows that order to the shop that
// placed it (anyone else, or a wrong number, sees "not found").
import ResponsiveTable from "@/components/ui/ResponsiveTable";
import { use, useEffect, useState } from "react";
import Link from "next/link";
import { FileText, History, MapPin, Phone, Store, Truck } from "lucide-react";

type Invoice = {
  invoiceNo: string;
  orderDate: string;
  status: string;
  customer: { shop: string | null; name: string; phone: string; address: string; area: string | null; route: string | null };
  deliveryMan: { name: string; phone: string } | null;
  lines: { name: string; generic: string | null; mrp: number; qty: number; value: number; discount: number; net: number }[];
  totals: { qty: number; value: number; discount: number; subTotal: number; offerPercent: number; offerDiscount?: number; bonusPercent: number; bonusDiscount?: number; personalPercent?: number; personalDiscount?: number; personalOn?: number; special: number; round: number; payable: number };
  previousDue: number;
};

const tk = (n: number) => `৳${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const STATUS: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800",
  PROCESSING: "bg-blue-100 text-blue-800",
  SHIPPED: "bg-indigo-100 text-indigo-800",
  DELIVERED: "bg-green-100 text-green-800",
  CANCELLED: "bg-red-100 text-red-800",
  RETURNED: "bg-gray-200 text-gray-800",
};

export default function OrderByInvoice({ params }: { params: Promise<{ invoiceNo: string }> }) {
  const { invoiceNo } = use(params);
  const [inv, setInv] = useState<Invoice | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/me/orders/by-invoice/${encodeURIComponent(invoiceNo)}`, { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 404) throw new Error("We could not find this order in your account. Check that you are signed in with the shop that ordered it.");
        if (!r.ok) throw new Error("Could not load the order. Please try again.");
        setInv(await r.json());
      })
      .catch((e) => setError(e instanceof Error ? e.message : "Could not load the order."));
  }, [invoiceNo]);

  if (error)
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <FileText className="mx-auto mb-3 text-gray-400" size={40} />
        <h1 className="text-xl font-semibold text-gray-800">Invoice {invoiceNo}</h1>
        <p className="mt-2 text-gray-600">{error}</p>
        <Link href="/history" className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0F9D8F] px-5 py-2.5 font-medium text-white">
          <History size={18} /> My orders
        </Link>
      </div>
    );
  if (!inv) return <div className="mx-auto mt-8 h-96 max-w-3xl animate-pulse rounded-xl bg-gray-100" />;

  const t = inv.totals;
  const pct = t.offerPercent + t.bonusPercent;
  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6 pb-28 text-black md:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Invoice #{inv.invoiceNo}</h1>
          <p className="text-sm text-gray-600">
            {new Date(inv.orderDate).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Asia/Dhaka" })}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-sm font-semibold ${STATUS[inv.status] ?? "bg-gray-100 text-gray-800"}`}>{inv.status}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-1.5 rounded-xl border border-gray-200 bg-white p-4 text-sm">
          <h2 className="mb-1 font-semibold text-[#156A98]">Delivery details</h2>
          <p className="flex gap-2">
            <Store size={16} className="mt-0.5 shrink-0 text-gray-500" /> {inv.customer.shop || inv.customer.name}
          </p>
          <p className="flex gap-2">
            <Phone size={16} className="mt-0.5 shrink-0 text-gray-500" /> {inv.customer.phone}
          </p>
          <p className="flex gap-2">
            <MapPin size={16} className="mt-0.5 shrink-0 text-gray-500" /> {inv.customer.address}
            {inv.customer.area ? `, ${inv.customer.area}` : ""}
          </p>
          {inv.deliveryMan && (
            <p className="flex gap-2">
              <Truck size={16} className="mt-0.5 shrink-0 text-gray-500" /> {inv.deliveryMan.name} ·{" "}
              <a className="text-[#0F9D8F] underline" href={`tel:${inv.deliveryMan.phone}`}>
                {inv.deliveryMan.phone}
              </a>
            </p>
          )}
        </div>
        <div className="space-y-1 rounded-xl border border-gray-200 bg-white p-4 text-sm">
          <h2 className="mb-1 font-semibold text-[#156A98]">Amount</h2>
          <Row label="Total value (MRP)" value={tk(t.value)} />
          <Row label="Discount" value={`− ${tk(t.discount)}`} />
          <Row label="Total" value={tk(t.subTotal)} strong />
          {/* order offer → personal offer on what is left → monthly offer */}
          {(t.offerDiscount ?? 0) > 0 && <Row label={`Order discount (${t.offerPercent}%)`} value={`− ${tk(t.offerDiscount ?? 0)}`} />}
          {(t.personalDiscount ?? 0) > 0 && (
            <Row
              label={`Your special offer (${t.personalPercent}%${(t.offerDiscount ?? 0) > 0 && t.personalOn ? ` of ${tk(t.personalOn)}` : ""})`}
              value={`− ${tk(t.personalDiscount ?? 0)}`}
            />
          )}
          {(t.bonusDiscount ?? 0) > 0 && <Row label={`Monthly offer (${t.bonusPercent}%)`} value={`− ${tk(t.bonusDiscount ?? 0)}`} />}
          {t.special > 0 && t.offerDiscount === undefined && <Row label={`Special discount${pct ? ` (${pct}%)` : ""}`} value={`− ${tk(t.special)}`} />}
          {t.round !== 0 && <Row label="Round" value={`${t.round > 0 ? "+" : "−"} ${tk(Math.abs(t.round))}`} />}
          <div className="mt-1 flex justify-between border-t border-gray-300 pt-2 text-base font-bold">
            <span>Net payable</span>
            <span>{tk(t.payable)}</span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-gray-200 bg-white">
        <ResponsiveTable className="w-full min-w-[560px] text-sm">
          <thead className="bg-gray-50 text-xs uppercase text-gray-500">
            <tr>
              <th className="px-3 py-2 text-left">Product</th>
              <th className="px-3 py-2 text-right">MRP</th>
              <th className="px-3 py-2 text-center">Qty</th>
              <th className="px-3 py-2 text-right">Value</th>
              <th className="px-3 py-2 text-right">Disc</th>
              <th className="px-3 py-2 text-right">Net pay</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {inv.lines.map((l, i) => (
              <tr key={i}>
                <td className="px-3 py-2">
                  {l.name}
                  {l.generic && <div className="text-xs text-gray-500">{l.generic}</div>}
                </td>
                <td className="px-3 py-2 text-right">{tk(l.mrp)}</td>
                <td className="px-3 py-2 text-center">{l.qty}</td>
                <td className="px-3 py-2 text-right">{tk(l.value)}</td>
                <td className="px-3 py-2 text-right text-emerald-700">{tk(l.discount)}</td>
                <td className="px-3 py-2 text-right font-medium">{tk(l.net)}</td>
              </tr>
            ))}
            <tr className="bg-gray-50 font-semibold">
              <td className="px-3 py-2">Total ({inv.lines.length} items)</td>
              <td />
              <td className="px-3 py-2 text-center">{t.qty}</td>
              <td className="px-3 py-2 text-right">{tk(t.value)}</td>
              <td className="px-3 py-2 text-right text-emerald-700">{tk(t.discount)}</td>
              <td className="px-3 py-2 text-right">{tk(t.subTotal)}</td>
            </tr>
          </tbody>
        </ResponsiveTable>
      </div>

      {inv.previousDue > 0 && (
        <div className="flex flex-wrap justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <span>
            Previous due: <b>{tk(inv.previousDue)}</b>
          </span>
          <span>
            With this invoice: <b>{tk(inv.previousDue + t.payable)}</b>
          </span>
        </div>
      )}

      <Link href="/history" className="inline-flex items-center gap-2 text-sm font-medium text-[#0F9D8F] hover:underline">
        <History size={16} /> All my orders
      </Link>
    </div>
  );
}

function Row({ label, value, strong }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`flex justify-between ${strong ? "font-semibold" : "text-gray-700"}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
