// Customer tiers as the shop sees them
export type Tier = "DIAMOND" | "PLATINUM" | "GOLD" | "SILVER" | "BRONZE" | "NONE";
export const TIER: Record<Tier, { label: string; icon: string; card: string; chip: string }> = {
  DIAMOND: { label: "Diamond", icon: "💎", card: "from-cyan-500 to-sky-700", chip: "bg-cyan-100 text-cyan-800" },
  PLATINUM: { label: "Platinum", icon: "🏆", card: "from-indigo-500 to-violet-700", chip: "bg-indigo-100 text-indigo-800" },
  GOLD: { label: "Gold", icon: "🥇", card: "from-amber-400 to-orange-500", chip: "bg-amber-100 text-amber-800" },
  SILVER: { label: "Silver", icon: "🥈", card: "from-slate-400 to-slate-600", chip: "bg-slate-200 text-slate-800" },
  BRONZE: { label: "Bronze", icon: "🥉", card: "from-orange-400 to-amber-700", chip: "bg-orange-100 text-orange-800" },
  NONE: { label: "No tier yet", icon: "✨", card: "from-gray-400 to-gray-600", chip: "bg-gray-100 text-gray-600" },
};
export type MyTier = {
  tier: Tier;
  lastMonth: { month: string; tier: Tier };
  thisMonth: { month: string; tier: Tier; total: number; target: number; orderDays: number; fullDays: number; requiredDays: number; missedDays: number; daily: boolean };
  next: { tier: Tier; needs: string[] } | null;
  rules: { target: number; dailyMin: number; goldNearPercent: number; silverMinDays: number };
};
export type MyOffer = {
  id: string;
  kind: "ORDER" | "PRODUCT";
  percent: number;
  minAmount: number | null;
  startsAt: string;
  endsAt: string;
  oneTime: boolean;
  status: "ACTIVE" | "UPCOMING";
  products: { id: string; name: string; slug: string }[];
};
