// The customer's own numbers (GET /api/me/stats) — used by History and Leaderboard.
export type Stats = {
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

export type MyDues = {
  due: number;
  advance: number;
  orders: { id: string; invoiceNo: string; orderDate: string; deliveredAt: string | null; total: number; paid: number; due: number }[];
};

export const taka = (n: number) => `৳${n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
export const monthName = (key: string) => new Date(key + "-01T00:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
export const dayName = (key: string) => new Date(key + "T00:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short", weekday: "short" });

export async function loadStats(month: string | null): Promise<Stats> {
  const r = await fetch(`/api/me/stats${month ? `?month=${month}` : ""}`, { cache: "no-store" });
  if (!r.ok) throw new Error("stats");
  return r.json();
}
