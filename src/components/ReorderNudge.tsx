"use client";
// "3 items you usually buy are due" → purchased products on the home page. Shown only when something is due.
import { useEffect, useState } from "react";
import Link from "next/link";
import { RotateCcw, X } from "lucide-react";
import { useSession } from "@/lib/session-client";

export default function ReorderNudge({ className = "" }: { className?: string }) {
  const { data: session } = useSession();
  const [names, setNames] = useState<string[]>([]);
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    if (session?.user?.role !== "SHOP_OWNER") return;
    try {
      // closed today → stay closed until tomorrow
      if (sessionStorage.getItem("reorder-nudge") === new Date().toDateString()) return setHidden(true);
    } catch {}
    fetch("/api/me/reorder", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { items: { name: string; status: string; available: boolean }[] } | null) => {
        if (d) setNames(d.items.filter((i) => i.status === "DUE" && i.available).map((i) => i.name));
      })
      .catch(() => {});
  }, [session]);

  if (hidden || names.length === 0) return null;
  return (
    <div className={`flex items-center gap-3 rounded-2xl bg-amber-50 px-4 py-3 ring-1 ring-amber-200 ${className}`}>
      <RotateCcw className="h-5 w-5 shrink-0 text-amber-600" />
      <p className="min-w-0 flex-1 text-sm text-amber-900">
        <b>Time to reorder:</b> {names.slice(0, 2).join(", ")}
        {names.length > 2 ? ` and ${names.length - 2} more` : ""}
      </p>
      <Link href="/#PURCHASED" className="shrink-0 rounded-lg bg-amber-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-amber-600">
        See products
      </Link>
      <button
        onClick={() => {
          setHidden(true);
          try {
            sessionStorage.setItem("reorder-nudge", new Date().toDateString());
          } catch {}
        }}
        className="shrink-0 text-amber-700/60 hover:text-amber-800"
        aria-label="Hide"
      >
        <X size={16} />
      </button>
    </div>
  );
}
