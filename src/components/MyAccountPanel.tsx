"use client";
// Customer's own numbers: points, this month (and rank), due, month-by-month and day-by-day totals,
// and the leaderboard (other shops' names hidden). Everything counts delivered orders only.
import { useEffect, useState } from "react";
import { Award, CalendarDays, Crown, Gift, Trophy, Wallet } from "lucide-react";

type Stats = {
  month: { month: string; total: number; orders: number; rank: number | null; shops: number };
  months: { month: string; total: number; orders: number }[];
  days: { date: string; total: number; orders: number }[];
  points: number;
  pointsThisMonth: number;
  toNextPoint: number;
  lifetime: number;
  inProgress: { orders: number; total: number };
  leaderboard: { rank: number; name: string; total: number; me: boolean }[];
  due: number;
  advance: number;
  offer: { orderOfferMin: number; orderOfferPercent: number; monthlyOfferEnabled: boolean; monthlyOfferMin: number; monthlyOfferPercent: number; takaPerPoint: number };
};

const taka = (n: number) => `৳${n.toLocaleString("en-IN", { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
const monthName = (key: string, short = false) =>
  new Date(key + "-01T00:00:00").toLocaleDateString("en-GB", { month: short ? "short" : "long", year: short ? undefined : "numeric" });
const dayName = (key: string) => new Date(key + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", weekday: "short" });

export default function MyAccountPanel() {
  const [month, setMonth] = useState<string | null>(null);
  const [s, setS] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    fetch(`/api/me/stats${month ? `?month=${month}` : ""}`, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d) => live && setS(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [month]);

  if (failed) return null;
  if (!s)
    return (
      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-100" />
        ))}
      </div>
    );

  const max = Math.max(1, ...s.months.map((m) => m.total));
  const dayMax = Math.max(1, ...s.days.map((d) => d.total));
  const activeDays = [...s.days].filter((d) => d.orders > 0).reverse();
  const meInTop = s.leaderboard.some((l) => l.me);
  const nextMonthGoal = s.offer.monthlyOfferEnabled ? Math.max(0, s.offer.monthlyOfferMin - (s.months.at(-1)?.total ?? 0)) : 0;

  return (
    <section className="mb-10 space-y-5">
      {/* Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl bg-gradient-to-br from-[#156A98] to-[#0F9D8F] p-4 text-white shadow-md">
          <div className="flex items-center gap-1.5 text-sm text-white/80">
            <Award size={16} /> Points
          </div>
          <div className="mt-1 text-3xl font-bold">{s.points.toLocaleString("en-IN")}</div>
          <div className="mt-1 text-xs text-white/80">
            +{s.pointsThisMonth} this month · {taka(s.toNextPoint)} to the next point
          </div>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <CalendarDays size={16} /> {monthName(s.month.month)}
          </div>
          <div className="mt-1 text-2xl font-bold text-gray-900">{taka(s.month.total)}</div>
          <div className="mt-1 text-xs text-gray-500">{s.month.orders} delivered order(s)</div>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <Trophy size={16} /> Your rank
          </div>
          <div className="mt-1 text-2xl font-bold text-gray-900">{s.month.rank ? `#${s.month.rank}` : "—"}</div>
          <div className="mt-1 text-xs text-gray-500">{s.month.rank ? `of ${s.month.shops} shops this month` : "Order this month to be ranked"}</div>
        </div>
        <div className={`rounded-2xl p-4 shadow-sm ring-1 ${s.due > 0 ? "bg-amber-50 ring-amber-200" : "bg-white ring-gray-100"}`}>
          <div className="flex items-center gap-1.5 text-sm text-gray-500">
            <Wallet size={16} /> Due
          </div>
          <div className={`mt-1 text-2xl font-bold ${s.due > 0 ? "text-amber-700" : "text-green-700"}`}>{s.due > 0 ? taka(s.due) : "All paid"}</div>
          <div className="mt-1 text-xs text-gray-500">
            {s.advance > 0 ? `${taka(s.advance)} paid in advance` : s.inProgress.orders ? `${s.inProgress.orders} order(s) on the way: ${taka(s.inProgress.total)}` : "Thank you!"}
          </div>
        </div>
      </div>

      {s.offer.monthlyOfferEnabled && (
        <div className="flex items-start gap-3 rounded-2xl bg-[#0F9D8F]/10 p-4 text-sm text-[#0b5d55]">
          <Gift className="mt-0.5 shrink-0" size={18} />
          <p>
            Monthly offer: reach {taka(s.offer.monthlyOfferMin)} of delivered orders in a month and get {s.offer.monthlyOfferPercent}% off your first order the next month.{" "}
            {nextMonthGoal > 0 ? <b>{taka(nextMonthGoal)} more this month.</b> : <b>You have reached it this month! 🎉</b>}
          </p>
        </div>
      )}

      {/* Month by month and day by day, side by side */}
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-3 font-semibold text-gray-800">Month by month</h3>
          <ul className="space-y-1.5">
            {[...s.months].reverse().map((m) => (
              <li key={m.month}>
                <button
                  onClick={() => setMonth(m.month)}
                  className={`w-full rounded-lg px-2 py-1.5 text-left hover:bg-gray-50 ${m.month === s.month.month ? "bg-[#0F9D8F]/10" : ""}`}
                >
                  <div className="flex justify-between text-sm">
                    <span className={m.month === s.month.month ? "font-semibold text-[#0b7268]" : "text-gray-700"}>{monthName(m.month)}</span>
                    <span className="font-medium text-gray-900">{taka(m.total)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full bg-gradient-to-r from-[#156A98] to-[#0F9D8F]" style={{ width: `${(m.total / max) * 100}%` }} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-3 font-semibold text-gray-800">Day by day · {monthName(s.month.month)}</h3>
          {activeDays.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">No delivered orders in this month.</p>
          ) : (
            <ul className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
              {activeDays.map((d) => (
                <li key={d.date} className="px-2 py-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-700">{dayName(d.date)}</span>
                    <span className="font-medium text-gray-900">{taka(d.total)}</span>
                  </div>
                  <div className="mt-1 h-1.5 rounded-full bg-gray-100">
                    <div className="h-1.5 rounded-full bg-[#156A98]/70" style={{ width: `${(d.total / dayMax) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* Leaderboard */}
      {s.leaderboard.length > 0 && (
        <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100">
          <h3 className="mb-3 flex items-center gap-2 font-semibold text-gray-800">
            <Crown size={18} className="text-amber-500" /> Top shops · {monthName(s.month.month)}
          </h3>
          <ol className="divide-y text-sm">
            {s.leaderboard.map((l) => (
              <li key={l.rank + l.name} className={`flex items-center gap-3 px-2 py-2 ${l.me ? "rounded-lg bg-[#0F9D8F]/10 font-semibold" : ""}`}>
                <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${l.rank <= 3 ? "bg-amber-100 text-amber-700" : "bg-gray-100 text-gray-600"}`}>
                  {l.rank}
                </span>
                <span className="flex-1 truncate text-gray-800">{l.me ? `${l.name} (you)` : l.name}</span>
                <span className="text-gray-900">{taka(l.total)}</span>
              </li>
            ))}
            {!meInTop && s.month.rank && (
              <li className="flex items-center gap-3 rounded-lg bg-[#0F9D8F]/10 px-2 py-2 font-semibold">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">{s.month.rank}</span>
                <span className="flex-1 text-gray-800">You</span>
                <span className="text-gray-900">{taka(s.month.total)}</span>
              </li>
            )}
          </ol>
        </div>
      )}
    </section>
  );
}
