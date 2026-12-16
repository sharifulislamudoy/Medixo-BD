"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, CheckCircle2, Megaphone, RotateCcw, Star } from "lucide-react";
import toast from "react-hot-toast";
import type { Socket } from "socket.io-client";
import { useSession } from "@/lib/session-client";
import { REVIEWED, openReview, type ReviewedDetail } from "@/lib/review-events";

type Item = {
  id: string;
  type: "ORDER_DELIVERED" | "REORDER_REMINDER";
  title: string;
  body: string;
  orderId: string | null;
  invoiceNo: string | null;
  rating: number | null;
  read: boolean;
  createdAt: string;
};

// Backup for when the live socket cannot connect: check now and then, and when the tab comes back
const POLL_MS = 60_000;

function ago(iso: string) {
  const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)} min ago`;
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
  if (s < 7 * 86400) return `${Math.floor(s / 86400)} d ago`;
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** Navbar bell: order-delivered messages, live. A new delivery opens the review popup. */
export default function NotificationBell() {
  const { data: session } = useSession();
  const isCustomer = session?.user?.role === "SHOP_OWNER";
  const [items, setItems] = useState<Item[]>([]);
  const [unread, setUnread] = useState(0);
  const [open, setOpen] = useState(false);
  const seen = useRef<Set<string> | null>(null); // ids already shown; null until the first load

  // Something new arrived (socket or timer): toast + review popup, once per notification
  const announce = useCallback((n: Item) => {
    toast.success(n.invoiceNo ? `${n.title}: ${n.invoiceNo}` : n.title, { id: n.id, duration: 5000 });
    if (n.type === "ORDER_DELIVERED" && n.orderId && n.rating == null) openReview({ orderId: n.orderId, invoiceNo: n.invoiceNo });
  }, []);

  const load = useCallback(async () => {
    try {
      const r = await fetch("/api/notifications", { cache: "no-store" });
      if (!r.ok) return;
      const data: { unread: number; items: Item[] } = await r.json();
      const first = seen.current === null;
      const known = seen.current ?? new Set<string>();
      if (!first) data.items.filter((n) => !known.has(n.id) && !n.read).forEach(announce);
      data.items.forEach((n) => known.add(n.id));
      seen.current = known;
      setItems(data.items);
      setUnread(data.unread);
    } catch {
      /* offline: next tick */
    }
  }, [announce]);

  // First load + backup timer
  useEffect(() => {
    if (!isCustomer) return;
    load();
    const t = setInterval(() => document.visibilityState === "visible" && load(), POLL_MS);
    const onVisible = () => document.visibilityState === "visible" && load();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [isCustomer, load]);

  // Live socket: every (re)connect asks for a fresh one-time ticket
  useEffect(() => {
    if (!isCustomer) return;
    let socket: Socket | null = null;
    let stopped = false;
    (async () => {
      try {
        const first = await fetch("/api/realtime", { method: "POST" });
        if (!first.ok || stopped) return; // live updates off: the timer still works
        const { ticket, url } = await first.json();
        const { io } = await import("socket.io-client");
        if (stopped) return;
        let nextTicket: string | null = ticket;
        socket = io(url, {
          transports: ["websocket", "polling"],
          reconnectionDelayMax: 30_000,
          auth: (cb) => {
            if (nextTicket) {
              cb({ ticket: nextTicket });
              nextTicket = null;
              return;
            }
            fetch("/api/realtime", { method: "POST" })
              .then((r) => (r.ok ? r.json() : {}))
              .then((d: { ticket?: string }) => cb({ ticket: d.ticket }))
              .catch(() => cb({}));
          },
        });
        socket.on("notification", (n: Item) => {
          if (seen.current?.has(n.id)) return;
          (seen.current ??= new Set()).add(n.id);
          setItems((list) => [n, ...list.filter((x) => x.id !== n.id)].slice(0, 20));
          setUnread((u) => u + 1);
          announce(n);
        });
        // After a lost connection, catch up on anything sent meanwhile
        socket.io.on("reconnect", () => load());
      } catch {
        /* live updates off: the timer still works */
      }
    })();
    return () => {
      stopped = true;
      socket?.disconnect();
    };
  }, [isCustomer, announce, load]);

  // The popup was answered: show the stars here
  useEffect(() => {
    const onReviewed = (e: Event) => {
      const { orderId, rating } = (e as CustomEvent<ReviewedDetail>).detail;
      setItems((list) => list.map((n) => (n.orderId === orderId ? { ...n, rating, read: true } : n)));
      load();
    };
    window.addEventListener(REVIEWED, onReviewed);
    return () => window.removeEventListener(REVIEWED, onReviewed);
  }, [load]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next && unread > 0) {
      setUnread(0);
      fetch("/api/notifications/read", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).catch(() => {});
    }
    if (!next) setItems((list) => list.map((n) => ({ ...n, read: true })));
  };

  if (!session) return null;
  if (!isCustomer)
    return (
      <Link href="/advertisement" className="relative p-2 rounded-lg text-gray-600 hover:text-[#156A98] hover:bg-[#156A98]/10" aria-label="Advertisements">
        <Bell className="h-6 w-6" />
      </Link>
    );

  return (
    <div className="relative">
      <button
        type="button"
        onClick={toggle}
        className="relative p-2 rounded-lg text-gray-600 hover:text-[#156A98] hover:bg-[#156A98]/10 transition-colors"
        aria-label={`Notifications${unread ? ` (${unread} new)` : ""}`}
      >
        <Bell className="h-6 w-6" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[11px] font-bold leading-[18px] text-center">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={toggle} />
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.15 }}
              className="fixed left-2 right-2 top-[4.25rem] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
            >
              <div className="px-4 py-3 border-b border-gray-100 bg-gradient-to-r from-[#156A98]/5 to-[#0F9D8F]/5">
                <p className="font-semibold text-gray-800">Notifications</p>
              </div>

              <div className="max-h-[60vh] overflow-y-auto divide-y divide-gray-100">
                {items.length === 0 ? (
                  <p className="px-4 py-10 text-center text-sm text-gray-500">No notifications yet. Deliveries and reorder reminders show up here.</p>
                ) : (
                  items.map((n) => (
                    <div key={n.id} className={`flex gap-3 px-4 py-3 ${n.read ? "" : "bg-[#0F9D8F]/5"}`}>
                      {n.type === "REORDER_REMINDER" ? (
                        <div className="mt-0.5 h-9 w-9 flex-shrink-0 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                          <RotateCcw className="h-5 w-5" />
                        </div>
                      ) : (
                        <div className="mt-0.5 h-9 w-9 flex-shrink-0 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                          <CheckCircle2 className="h-5 w-5" />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-sm font-semibold text-gray-800">{n.title}</p>
                          <span className="text-[11px] text-gray-400 whitespace-nowrap">{ago(n.createdAt)}</span>
                        </div>
                        <p className="text-sm text-gray-600 break-words">{n.body}</p>
                        {n.type === "REORDER_REMINDER" && (
                          <Link
                            href="/reorder"
                            onClick={() => setOpen(false)}
                            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#156A98] to-[#0F9D8F] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                          >
                            <RotateCcw className="h-3.5 w-3.5" /> Reorder now
                          </Link>
                        )}
                        {n.type === "ORDER_DELIVERED" && n.orderId &&
                          (n.rating == null ? (
                            <button
                              type="button"
                              onClick={() => {
                                setOpen(false);
                                openReview({ orderId: n.orderId!, invoiceNo: n.invoiceNo });
                              }}
                              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#156A98] to-[#0F9D8F] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90"
                            >
                              <Star className="h-3.5 w-3.5" /> Rate your experience
                            </button>
                          ) : (
                            <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-500">
                              {[1, 2, 3, 4, 5].map((s) => (
                                <Star key={s} className={`h-3.5 w-3.5 ${s <= n.rating! ? "text-yellow-400 fill-yellow-400" : "text-gray-300"}`} />
                              ))}
                              <span className="ml-1">Thanks for rating</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  ))
                )}
              </div>

              <Link
                href="/advertisement"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 border-t border-gray-100 px-4 py-2.5 text-sm font-medium text-[#156A98] hover:bg-[#156A98]/5"
              >
                <Megaphone className="h-4 w-4" /> Offers &amp; announcements
              </Link>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
