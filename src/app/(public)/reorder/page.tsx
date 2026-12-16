"use client";
// Buy again (smart reorder): what this shop orders regularly and when it is due again,
// its last order in one tap, and everything else it buys often.
import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { CalendarClock, Check, Minus, PackageCheck, Plus, RotateCcw, ShoppingBag, Truck } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { isExternalImage } from "@/lib/image-src";

type Status = "DUE" | "SOON" | "LATER" | "ON_THE_WAY" | "OCCASIONAL";
type Item = {
  productId: string;
  name: string;
  slug: string;
  image: string;
  price: number;
  mrp: number;
  brand: string | null;
  generic: string | null;
  available: boolean;
  orders: number;
  usualQty: number;
  lastOrdered: string;
  everyDays: number | null;
  dueInDays: number | null;
  status: Status;
};
type LastOrder = {
  id: string;
  invoiceNo: string;
  orderDate: string;
  status: string;
  items: { productId: string; name: string; slug: string; image: string; price: number; available: boolean; qty: number }[];
};
type Data = { counts: { due: number; soon: number; usual: number }; items: Item[]; lastOrder: LastOrder | null };

const taka = (n: number) => `৳${n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const ago = (iso: string) => {
  const d = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 864e5));
  return d === 0 ? "today" : d === 1 ? "yesterday" : `${d} days ago`;
};

function when(i: Item) {
  if (i.status === "ON_THE_WAY") return { text: "On the way", cls: "bg-sky-100 text-sky-700" };
  if (i.dueInDays === null) return null;
  if (i.dueInDays < 0) return { text: `${-i.dueInDays} day${i.dueInDays === -1 ? "" : "s"} late`, cls: "bg-rose-100 text-rose-700" };
  if (i.dueInDays === 0) return { text: "Due today", cls: "bg-amber-100 text-amber-800" };
  if (i.dueInDays <= 2) return { text: `Due in ${i.dueInDays} day${i.dueInDays === 1 ? "" : "s"}`, cls: "bg-amber-50 text-amber-700" };
  if (i.status === "OCCASIONAL") return null;
  return { text: `In ${i.dueInDays} days`, cls: "bg-gray-100 text-gray-600" };
}

function Stepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="inline-flex items-center rounded-lg border border-gray-200">
      <button type="button" onClick={() => onChange(Math.max(1, value - 1))} className="p-1.5 text-gray-600 hover:bg-gray-50" aria-label="Less">
        <Minus size={14} />
      </button>
      <input
        type="number"
        min={1}
        value={value}
        onChange={(e) => onChange(Math.max(1, Math.floor(Number(e.target.value) || 1)))}
        className="w-12 border-x border-gray-200 py-1 text-center text-sm font-semibold text-gray-900 outline-none"
      />
      <button type="button" onClick={() => onChange(value + 1)} className="p-1.5 text-gray-600 hover:bg-gray-50" aria-label="More">
        <Plus size={14} />
      </button>
    </div>
  );
}

export default function ReorderPage() {
  const { addMany, items: bag } = useCart();
  const [data, setData] = useState<Data | null>(null);
  const [failed, setFailed] = useState(false);
  const [qty, setQty] = useState<Record<string, number>>({});
  const [picked, setPicked] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/me/reorder", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: Data) => {
        setData(d);
        setQty(Object.fromEntries(d.items.map((i) => [i.productId, i.usualQty])));
        // due items are ticked to start with
        setPicked(new Set(d.items.filter((i) => (i.status === "DUE" || i.status === "SOON") && i.available).map((i) => i.productId)));
      })
      .catch(() => setFailed(true));
  }, []);

  const inBag = useMemo(() => new Set(bag.map((b) => b.id)), [bag]);
  const due = data?.items.filter((i) => i.status === "DUE" || i.status === "SOON") ?? [];
  const rest = data?.items.filter((i) => i.status !== "DUE" && i.status !== "SOON") ?? [];
  // bought on 2+ days (or on its way) = a habit; bought once = tucked away
  const usual = rest.filter((i) => i.orders >= 2 || i.status === "ON_THE_WAY");
  const once = rest.filter((i) => !(i.orders >= 2 || i.status === "ON_THE_WAY"));
  const [showOnce, setShowOnce] = useState(false);
  const byId = useMemo(() => new Map((data?.items ?? []).map((i) => [i.productId, i])), [data]);
  const pickedItems = [...picked].map((id) => byId.get(id)).filter((i): i is Item => !!i && i.available);
  const pickedTotal = pickedItems.reduce((s, i) => s + i.price * (qty[i.productId] ?? i.usualQty), 0);

  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  const addPicked = () => {
    addMany(pickedItems.map((i) => ({ product: { id: i.productId, name: i.name, image: i.image, sellPrice: i.price }, quantity: qty[i.productId] ?? i.usualQty })));
    setPicked(new Set());
  };

  const orderAgain = (o: LastOrder) => {
    const ok = o.items.filter((i) => i.available);
    addMany(ok.map((i) => ({ product: { id: i.productId, name: i.name, image: i.image, sellPrice: i.price }, quantity: i.qty })));
  };

  const Row = ({ i }: { i: Item }) => {
    const w = when(i);
    const on = picked.has(i.productId);
    return (
      <li className={`flex items-start gap-3 px-3 py-3 sm:px-4 ${on ? "bg-[#0F9D8F]/5" : ""}`}>
        <button
          type="button"
          disabled={!i.available}
          onClick={() => toggle(i.productId)}
          className={`mt-4 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border-2 transition ${on ? "border-[#0F9D8F] bg-[#0F9D8F] text-white" : "border-gray-300 bg-white"} disabled:opacity-30`}
          aria-label={on ? "Remove from selection" : "Select"}
        >
          {on && <Check size={14} strokeWidth={3} />}
        </button>
        <Link href={`/products/${i.slug}`} className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-gray-50">
          <Image src={i.image} alt={i.name} fill sizes="56px" className="object-contain p-1" unoptimized={isExternalImage(i.image)} />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <Link href={`/products/${i.slug}`} className="line-clamp-2 font-medium leading-snug text-gray-900 hover:text-[#156A98]">
              {i.name}
            </Link>
            {i.available && <span className="shrink-0 text-sm font-semibold text-gray-900">{taka(i.price)}</span>}
          </div>
          <p className="truncate text-xs text-gray-500">{[i.brand, i.generic].filter(Boolean).join(" · ")}</p>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-gray-500">
              {w && <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${w.cls}`}>{w.text}</span>}
              {inBag.has(i.productId) && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">In bag</span>}
              <span>
                {i.everyDays ? `Every ~${i.everyDays} day${i.everyDays > 1 ? "s" : ""} · ` : ""}
                last {ago(i.lastOrdered)}
              </span>
            </div>
            {i.available ? (
              <Stepper value={qty[i.productId] ?? i.usualQty} onChange={(n) => setQty((q) => ({ ...q, [i.productId]: n }))} />
            ) : (
              <span className="text-xs font-medium text-gray-400">Not available now</span>
            )}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-40 md:pb-28">
      <div className="mb-6">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-black">
          <RotateCcw className="text-[#0F9D8F]" /> Buy again
        </h1>
        <p className="mt-1 text-sm text-gray-500">Made from what your shop orders regularly. The amount is what you usually take; change it if you need.</p>
      </div>

      {failed ? (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Could not load. Please try again.</p>
      ) : !data ? (
        <div className="space-y-3">
          {[0, 1, 2].map((k) => (
            <div key={k} className="h-20 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : data.items.length === 0 && !data.lastOrder ? (
        <div className="rounded-2xl bg-white p-10 text-center shadow-sm ring-1 ring-gray-100">
          <ShoppingBag className="mx-auto mb-3 text-gray-300" size={40} />
          <p className="font-medium text-gray-800">Nothing here yet</p>
          <p className="mt-1 text-sm text-gray-500">After a few delivered orders, what you buy regularly shows up here.</p>
          <Link href="/products" className="mt-4 inline-block rounded-lg bg-gradient-to-r from-[#156A98] to-[#0F9D8F] px-5 py-2 text-sm font-medium text-white">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {data.lastOrder && data.lastOrder.items.length > 0 && (
            <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-[#156A98] to-[#0F9D8F] p-5 text-white shadow-md">
              <div>
                <p className="flex items-center gap-1.5 text-sm text-white/80">
                  <PackageCheck size={16} /> Your last order · #{data.lastOrder.invoiceNo}
                </p>
                <p className="mt-0.5 text-lg font-semibold">
                  {data.lastOrder.items.length} item{data.lastOrder.items.length > 1 ? "s" : ""} · {new Date(data.lastOrder.orderDate).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}
                </p>
                {data.lastOrder.items.some((i) => !i.available) && (
                  <p className="text-xs text-white/80">{data.lastOrder.items.filter((i) => !i.available).length} not available now (skipped)</p>
                )}
              </div>
              <button onClick={() => orderAgain(data.lastOrder!)} className="rounded-xl bg-white px-5 py-2.5 font-semibold text-[#156A98] shadow hover:bg-white/90">
                Order the same again
              </button>
            </section>
          )}

          {due.length > 0 && (
            <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-amber-200">
              <div className="flex items-center gap-2 border-b border-amber-100 bg-amber-50 px-4 py-3">
                <CalendarClock size={18} className="text-amber-600" />
                <h2 className="font-semibold text-amber-900">Time to reorder</h2>
                <span className="text-sm text-amber-700">· {due.length}</span>
              </div>
              <ul className="divide-y divide-gray-100">
                {due.map((i) => (
                  <Row key={i.productId} i={i} />
                ))}
              </ul>
            </section>
          )}

          {usual.length > 0 && (
            <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              <div className="flex items-center gap-2 border-b border-gray-100 px-4 py-3">
                <Truck size={18} className="text-[#156A98]" />
                <h2 className="font-semibold text-gray-800">You buy often</h2>
              </div>
              <ul className="divide-y divide-gray-100">
                {usual.map((i) => (
                  <Row key={i.productId} i={i} />
                ))}
              </ul>
            </section>
          )}
          {once.length > 0 && (
            <section className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
              <button onClick={() => setShowOnce((v) => !v)} className="flex w-full items-center justify-between px-4 py-3 text-left">
                <span className="font-semibold text-gray-800">Bought once · {once.length}</span>
                <span className="text-sm text-[#156A98]">{showOnce ? "Hide" : "Show"}</span>
              </button>
              {showOnce && (
                <ul className="divide-y divide-gray-100 border-t border-gray-100">
                  {once.map((i) => (
                    <Row key={i.productId} i={i} />
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      )}

      {pickedItems.length > 0 && (
        <div className="fixed inset-x-0 bottom-20 z-30 px-4 md:bottom-6">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 rounded-2xl bg-gray-900 px-4 py-3 text-white shadow-2xl">
            <div className="text-sm">
              <span className="block font-semibold">{pickedItems.length} selected</span>
              <span className="text-white/70">{taka(Math.round(pickedTotal * 100) / 100)}</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={() => setPicked(new Set())} className="rounded-lg px-3 py-2 text-sm text-white/70 hover:text-white">
                Clear
              </button>
              <button onClick={addPicked} className="flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-gradient-to-r from-[#156A98] to-[#0F9D8F] px-4 py-2 font-semibold">
                <ShoppingBag size={16} /> Add to bag
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
