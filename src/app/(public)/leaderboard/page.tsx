"use client";
// Leaderboard: this month's top shops (other shops' names hidden), my rank, my points and the monthly offer.
import { useEffect, useState } from "react";
import { Award, Crown, Gift, Medal, Trophy } from "lucide-react";
import MonthPicker from "@/components/MonthPicker";
import TierCard from "@/components/TierCard";
import { loadStats, monthName, taka, type Stats } from "@/lib/account-stats";

const medal = ["bg-amber-400 text-white", "bg-slate-300 text-slate-800", "bg-orange-300 text-orange-900"];

export default function LeaderboardPage() {
  const [month, setMonth] = useState<string | null>(null);
  const [s, setS] = useState<Stats | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    loadStats(month)
      .then((d) => live && setS(d))
      .catch(() => live && setFailed(true));
    return () => {
      live = false;
    };
  }, [month]);

  const meInTop = s?.leaderboard.some((l) => l.me);
  const lastMonth = s?.months.at(-1);
  const isThisMonth = !!s && s.month.month === lastMonth?.month;
  const offerLeft = s && s.offer.monthlyOfferEnabled ? Math.max(0, s.offer.monthlyOfferMin - (lastMonth?.total ?? 0)) : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 pb-28 md:pb-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-3xl font-bold text-black">
          <Trophy className="text-amber-500" /> My tier &amp; ranking
        </h1>
        {s && <MonthPicker months={s.months.map((m) => m.month)} value={s.month.month} onChange={setMonth} />}
      </div>

      {failed ? (
        <p className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">Could not load the leaderboard. Please try again.</p>
      ) : !s ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-28 animate-pulse rounded-2xl bg-gray-100" />
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          <TierCard />
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-5 text-white shadow-md">
              <div className="flex items-center gap-1.5 text-sm text-white/85">
                <Medal size={16} /> Your rank
              </div>
              <div className="mt-1 text-4xl font-bold">{s.month.rank ? `#${s.month.rank}` : "—"}</div>
              <div className="mt-1 text-sm text-white/85">{s.month.rank ? `of ${s.month.shops} shops in ${monthName(s.month.month)}` : "Order this month to be ranked"}</div>
            </div>
            <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-gray-100">
              <div className="text-sm text-gray-500">Your total · {monthName(s.month.month)}</div>
              <div className="mt-1 text-2xl font-bold text-gray-900">{taka(s.month.total)}</div>
              <div className="mt-1 text-sm text-gray-500">{s.month.orders} delivered order(s)</div>
            </div>
            <div className="rounded-2xl bg-gradient-to-br from-[#156A98] to-[#0F9D8F] p-5 text-white shadow-md">
              <div className="flex items-center gap-1.5 text-sm text-white/80">
                <Award size={16} /> Points
              </div>
              <div className="mt-1 text-3xl font-bold">{s.points.toLocaleString("en-IN")}</div>
              <div className="mt-1 text-xs text-white/80">
                1 point for every {taka(s.offer.takaPerPoint)} delivered · {taka(s.toNextPoint)} to the next
              </div>
            </div>
          </div>

          {s.offer.monthlyOfferEnabled && isThisMonth && (
            <div className="flex items-start gap-3 rounded-2xl bg-[#0F9D8F]/10 p-4 text-sm text-[#0b5d55]">
              <Gift className="mt-0.5 shrink-0" size={18} />
              <div className="flex-1">
                <p>
                  Monthly offer: reach {taka(s.offer.monthlyOfferMin)} of delivered orders in a month and get {s.offer.monthlyOfferPercent}% off your first order next month.{" "}
                  <b>{offerLeft > 0 ? `${taka(offerLeft)} more this month.` : "You have reached it! 🎉"}</b>
                </p>
                <div className="mt-2 h-2 rounded-full bg-white">
                  <div className="h-2 rounded-full bg-[#0F9D8F]" style={{ width: `${Math.min(100, ((lastMonth?.total ?? 0) / s.offer.monthlyOfferMin) * 100)}%` }} />
                </div>
              </div>
            </div>
          )}

          <div className="rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-100 sm:p-5">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-gray-800">
              <Crown size={20} className="text-amber-500" /> Top shops · {monthName(s.month.month)}
            </h2>
            <p className="mb-3 text-xs text-gray-500">Delivered orders only. Other shops&apos; names are hidden.</p>
            {s.leaderboard.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">No delivered orders in this month yet.</p>
            ) : (
              <ol className="divide-y text-sm">
                {s.leaderboard.map((l) => (
                  <li key={l.rank + l.name} className={`flex items-center gap-3 px-2 py-2.5 ${l.me ? "rounded-lg bg-[#0F9D8F]/10 font-semibold" : ""}`}>
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${medal[l.rank - 1] ?? "bg-gray-100 text-gray-600"}`}>{l.rank}</span>
                    <span className="flex-1 truncate text-gray-800">{l.me ? `${l.name} (you)` : l.name}</span>
                    <span className="text-gray-900">{taka(l.total)}</span>
                  </li>
                ))}
                {!meInTop && s.month.rank && (
                  <>
                    <li className="py-1 text-center text-gray-300">⋮</li>
                    <li className="flex items-center gap-3 rounded-lg bg-[#0F9D8F]/10 px-2 py-2.5 font-semibold">
                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600">{s.month.rank}</span>
                      <span className="flex-1 text-gray-800">You</span>
                      <span className="text-gray-900">{taka(s.month.total)}</span>
                    </li>
                  </>
                )}
              </ol>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
