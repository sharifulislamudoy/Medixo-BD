"use client";
// Leaderboard: my tier (last month), this month so far, and what the next tier needs.
import { useEffect, useState } from "react";
import { monthName, taka } from "@/lib/account-stats";
import { TIER, type MyTier, type Tier } from "@/lib/tiers";

const LADDER: Tier[] = ["DIAMOND", "PLATINUM", "GOLD", "SILVER", "BRONZE"];

export default function TierCard() {
  const [t, setT] = useState<MyTier | null>(null);
  const [showRules, setShowRules] = useState(false);
  useEffect(() => {
    fetch("/api/me/tier", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then(setT)
      .catch(() => {});
  }, []);
  if (!t) return <div className="h-40 animate-pulse rounded-2xl bg-gray-100" />;

  const now = TIER[t.tier];
  const m = t.thisMonth;
  const pct = Math.min(100, (m.total / m.target) * 100);
  const r = t.rules;
  const rule: Record<Tier, string> = {
    DIAMOND: `Order ${taka(r.dailyMin)}+ on every delivery day and reach ${taka(r.target)} in the month`,
    PLATINUM: `Reach ${taka(r.target)} in the month`,
    GOLD: `Reach ${taka((r.target * r.goldNearPercent) / 100)}, or order every delivery day`,
    SILVER: `Order on ${r.silverMinDays}+ days in the month`,
    BRONZE: "Order at least once in the month",
    NONE: "",
  };

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-100">
      <div className={`flex flex-wrap items-center gap-4 bg-gradient-to-r ${now.card} p-5 text-white`}>
        <span className="text-5xl leading-none">{now.icon}</span>
        <div className="flex-1">
          <p className="text-sm text-white/80">Your tier{t.lastMonth.tier !== "NONE" ? ` · from ${monthName(t.lastMonth.month)}` : ""}</p>
          <p className="text-3xl font-bold">{now.label}</p>
        </div>
        <div className="rounded-xl bg-white/15 px-4 py-2 text-sm">
          <p className="text-white/80">{monthName(m.month)} so far</p>
          <p className="font-semibold">
            {TIER[m.tier].icon} {TIER[m.tier].label}
          </p>
        </div>
      </div>
      <div className="space-y-3 p-5">
        <div>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-gray-600">Ordered this month</span>
            <span className="font-semibold text-gray-900">
              {taka(m.total)} <span className="font-normal text-gray-500">of {taka(m.target)}</span>
            </span>
          </div>
          <div className="h-2.5 rounded-full bg-gray-100">
            <div className="h-2.5 rounded-full bg-gradient-to-r from-[#156A98] to-[#0F9D8F]" style={{ width: `${pct}%` }} />
          </div>
        </div>
        <p className="text-sm text-gray-600">
          Ordered {taka(r.dailyMin)}+ on <b className="text-gray-900">{m.fullDays}</b> of {m.requiredDays} delivery day{m.requiredDays === 1 ? "" : "s"} so far
          {m.missedDays > 0 ? ` (missed ${m.missedDays})` : m.requiredDays > 0 ? " — every day 🎉" : ""}.
        </p>
        {t.next ? (
          <div className="rounded-xl bg-[#0F9D8F]/10 p-3 text-sm text-[#0b5d55]">
            <p className="font-semibold">
              To reach {TIER[t.next.tier].icon} {TIER[t.next.tier].label} this month:
            </p>
            <ul className="mt-1 list-disc pl-5">
              {t.next.needs.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </div>
        ) : (
          <p className="rounded-xl bg-cyan-50 p-3 text-sm font-medium text-cyan-800">You are on track for Diamond this month. Keep it up!</p>
        )}
        <button onClick={() => setShowRules((v) => !v)} className="text-sm font-medium text-[#156A98] hover:underline">
          {showRules ? "Hide" : "How tiers work"}
        </button>
        {showRules && (
          <ul className="space-y-1.5 text-sm">
            {LADDER.map((k) => (
              <li key={k} className="flex items-start gap-2">
                <span className={`shrink-0 rounded-full px-2 py-0.5 text-xs font-semibold ${TIER[k].chip}`}>
                  {TIER[k].icon} {TIER[k].label}
                </span>
                <span className="text-gray-600">{rule[k]}</span>
              </li>
            ))}
            <li className="pt-1 text-xs text-gray-500">Your tier is set by last month and is updated on the 1st. Delivery days are the days we deliver.</li>
          </ul>
        )}
      </div>
    </div>
  );
}
