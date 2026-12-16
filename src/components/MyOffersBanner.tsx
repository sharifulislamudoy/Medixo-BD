"use client";
// "Special for you": personal offers the office gave this shop (now and coming)
import { useEffect, useState } from "react";
import Link from "next/link";
import { Gift } from "lucide-react";
import { useSession } from "@/lib/session-client";
import type { MyOffer } from "@/lib/tiers";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Dhaka" });
// endsAt = start of the day after the last day
const lastDay = (iso: string) => day(new Date(new Date(iso).getTime() - 1).toISOString());
const taka = (n: number) => `৳${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;

let cache: Promise<MyOffer[]> | null = null;
export const loadMyOffers = () =>
  (cache ??= fetch("/api/me/offers", { cache: "no-store" })
    .then((r) => (r.ok ? r.json() : []))
    .catch(() => ((cache = null), [])));

export function offerText(o: MyOffer) {
  const when = o.status === "UPCOMING" ? `orders placed ${day(o.startsAt)} – ${lastDay(o.endsAt)}` : `orders placed until ${lastDay(o.endsAt)}`;
  return o.kind === "ORDER"
    ? `${o.percent}% off ${o.minAmount ? `orders above ${taka(o.minAmount)}` : "your order"}${o.oneTime ? " (one order)" : ""} · ${when}`
    : `Extra ${o.percent}% off ${o.products.map((p) => p.name).join(", ")} · ${when}`;
}

export default function MyOffersBanner({ className = "" }: { className?: string }) {
  const { data: session } = useSession();
  const [offers, setOffers] = useState<MyOffer[]>([]);
  useEffect(() => {
    if (session?.user?.role === "SHOP_OWNER") loadMyOffers().then(setOffers);
  }, [session]);
  if (!offers.length) return null;
  return (
    <div className={`rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 px-4 py-3 ring-1 ring-emerald-200 ${className}`}>
      <p className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <Gift size={18} className="text-emerald-600" /> Special for you
      </p>
      <ul className="mt-1 space-y-0.5 text-sm text-emerald-900">
        {offers.map((o) => (
          <li key={o.id}>
            {o.status === "UPCOMING" && <span className="mr-1 rounded bg-white px-1.5 text-xs text-emerald-700">soon</span>}
            {o.kind === "PRODUCT" ? (
              <>
                Extra <b>{o.percent}%</b> off{" "}
                {o.products.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && ", "}
                    <Link href={`/products/${p.slug}`} className="font-medium underline decoration-emerald-300 underline-offset-2">
                      {p.name}
                    </Link>
                  </span>
                ))}
                <span className="text-emerald-700"> · {offerText(o).split(" · ")[1]}</span>
              </>
            ) : (
              <>
                <b>{o.percent}%</b> {offerText(o).slice(String(o.percent).length + 1)}
              </>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-1 text-xs text-emerald-700">Applied automatically when your order is processed.</p>
    </div>
  );
}
