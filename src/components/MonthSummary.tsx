"use client";
// History page, top: how much I ordered this month, day by day, and what I still owe.
// (Rank, points and the leaderboard live on /leaderboard.)
import { useEffect, useState } from "react";
import { CalendarDays, ChevronDown, Wallet } from "lucide-react";
import MonthPicker from "@/components/MonthPicker";
import { dayName, loadStats, taka, type MyDues, type Stats } from "@/lib/account-stats";

export default function MonthSummary({ dues }: { dues: MyDues | null }) {
  const [month, setMonth] = useState<string | null>(null);
  const [s, setS] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);
  const [showDue, setShowDue] = useState(false);

  useEffect(() => {
    let live = true;
    loadStats(month)
      .then((d) => live && setS(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [month]);

  if (failed) return null;
  if (!s)
    return (
      <div className="mb-8 grid gap-3 md:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    );

  const days = [...s.days].filter((d) => d.orders > 0).reverse();
  const dayMax = Math.max(1, ...days.map((d) => d.total));
  const due = dues?.due ?? s.due;

  return (
    <section className="mb-10 space-y-4">
      <MonthPicker months={s.months.map((m) => m.month)} value={s.month.month} onChange={setMonth} />

      <div className="grid gap-4 md:grid-cols-3">
        <div className="space-y-4">
          <div className="rounded-2xl bg-gradient-to-br from-[#156A98] to-[#0F9D8F] p-5 text-white shadow-md">
            <div className="flex items-center gap-1.5 text-sm text-white/80">
              <CalendarDays size={16} /> Ordered this month
            </div>
            <div className="mt-1 text-3xl font-bold">{taka(s.month.total)}</div>
            <div className="mt-1 text-sm text-white/80">{s.month.orders} delivered order(s)</div>
          </div>

          <div className={`rounded-2xl p-5 shadow-sm ring-1 ${due > 0 ? "bg-amber-50 ring-amber-200" : "bg-white ring-gray-100"}`}>
            <div className="flex items-center gap-1.5 text-sm text-gray-500">
              <Wallet size={16} /> Due to pay
            </div>
            <div className={`mt-1 text-2xl font-bold ${due > 0 ? "text-amber-700" : "text-green-700"}`}>{due > 0 ? taka(due) : "All paid"}</div>
            {due > 0 && dues && dues.orders.length > 0 ? (
              <>
                <button onClick={() => setShowDue((v) => !v)} className="mt-1 flex items-center gap-1 text-sm font-medium text-amber-800">
                  On {dues.orders.length} order(s) <ChevronDown size={15} className={showDue ? "rotate-180" : ""} />
                </button>
                {showDue && (
                  <ul className="mt-2 max-h-64 divide-y divide-amber-100 overflow-y-auto pr-1 text-sm">
                    {dues.orders.map((o) => (
                      <li key={o.id} className="flex justify-between gap-2 py-1.5">
                        <span className="text-gray-700">
                          #{o.invoiceNo}
                          <span className="block text-xs text-gray-500">
                            {taka(o.total)}
                            {o.paid > 0 ? ` · paid ${taka(o.paid)}` : ""}
                          </span>
                        </span>
                        <span className="font-semibold text-amber-800">{taka(o.due)}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <p className="mt-2 text-xs text-gray-500">Pay by bank / bKash, or give it to our delivery man for the office.</p>
              </>
            ) : (
              <div className="mt-1 text-xs text-gray-500">{(dues?.advance ?? s.advance) > 0 ? `${taka(dues?.advance ?? s.advance)} paid in advance` : "Thank you!"}</div>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100 md:col-span-2">
          <h3 className="mb-3 font-semibold text-gray-800">Day by day</h3>
          {days.length === 0 ? (
            <p className="py-8 text-center text-sm text-gray-500">No delivered orders in this month.</p>
          ) : (
            <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {days.map((d) => (
                <li key={d.date} className="px-1 py-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">
                      {dayName(d.date)}
                      <span className="ml-2 text-xs text-gray-400">{d.orders} order(s)</span>
                    </span>
                    <span className="font-medium text-gray-900">{taka(d.total)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full bg-gradient-to-r from-[#156A98] to-[#0F9D8F]" style={{ width: `${(d.total / dayMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
