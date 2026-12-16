"use client";
// "Add ৳X more to get the 1% offer" under the bag total. The amount and % come from Admin > Settings.
import { useEffect, useState } from "react";
import { Gift } from "lucide-react";

type Terms = { orderOfferMin: number; orderOfferPercent: number };
let cache: Promise<Terms | null> | null = null;

export default function OfferHint({ total }: { total: number }) {
  const [t, setT] = useState<Terms | null>(null);
  useEffect(() => {
    cache ??= fetch("/api/public/settings").then((r) => (r.ok ? r.json() : null)).catch(() => ((cache = null), null));
    cache.then(setT);
  }, []);
  if (!t || t.orderOfferPercent <= 0) return null;
  // the offer needs MORE than the minimum
  const missing = Math.max(0, Math.round((t.orderOfferMin - total) * 100) / 100);
  const reached = total > t.orderOfferMin;
  return (
    <p className={`mt-3 flex items-start gap-2 text-sm ${reached ? "text-green-700" : "text-gray-600"}`}>
      <Gift size={16} className="mt-0.5 shrink-0" />
      {reached ? (
        <span>
          You get the {t.orderOfferPercent}% offer (about ৳{((total * t.orderOfferPercent) / 100).toFixed(2)}) when the order is processed. Products we cannot
          supply never cost you the offer; products you return can.
        </span>
      ) : (
        <span>
          Order above ৳{t.orderOfferMin.toLocaleString("en-IN")} to get {t.orderOfferPercent}% off: add a little more than ৳{missing.toLocaleString("en-IN", { maximumFractionDigits: 2 })}.
        </span>
      )}
    </p>
  );
}
