"use client";
// The newest special notice, under the navbar on every page until the customer closes it.
// An edited notice shows again.
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Info, X } from "lucide-react";
import { useSession } from "@/lib/session-client";
import { useNotices } from "@/lib/notices";

const KEY = "notices_closed";

export default function NoticeBar() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { notices } = useNotices(!!session);
  const [closed, setClosed] = useState<string[] | null>(null);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "[]");
      setClosed(Array.isArray(saved) ? saved : []);
    } catch {
      setClosed([]);
    }
  }, []);

  if (!notices || !closed || pathname === "/notices") return null;
  const key = (n: { id: string; updatedAt: string }) => n.id + "@" + n.updatedAt;
  const open = notices.filter((n) => !closed.includes(key(n)));
  if (!open.length) return null;
  const n = open[0];

  const close = () => {
    // only notices that still exist are remembered, so the list stays short
    const next = notices.map(key).filter((k) => closed.includes(k) || k === key(n));
    setClosed(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* storage blocked: closed until the next visit */
    }
  };
  return (
    <div className="border-b border-amber-200 bg-amber-50">
      <div className="mx-auto flex max-w-7xl items-start gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <Info className="mt-0.5 h-5 w-5 flex-shrink-0 text-amber-600" />
        <Link href="/notices" className="min-w-0 flex-1 text-sm text-amber-950">
          <span className="font-semibold">{n.title}</span>
          <span className="line-clamp-2 break-words">{n.message}</span>
          {open.length > 1 && <span className="text-xs font-medium text-amber-700">+{open.length - 1} more</span>}
        </Link>
        <button type="button" onClick={close} aria-label="Close notice" className="flex-shrink-0 rounded p-1 text-amber-700 hover:text-amber-900">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
