"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { monthName } from "@/lib/account-stats";

/** ‹ December 2026 › — moves between the months the server knows (oldest … this month) */
export default function MonthPicker({ months, value, onChange }: { months: string[]; value: string; onChange: (m: string) => void }) {
  const i = months.indexOf(value);
  const prev = i > 0 ? months[i - 1] : null;
  const next = i >= 0 && i < months.length - 1 ? months[i + 1] : null;
  return (
    <div className="inline-flex items-center gap-1 rounded-xl bg-white p-1 shadow-sm ring-1 ring-gray-100">
      <button disabled={!prev} onClick={() => prev && onChange(prev)} className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30" aria-label="Previous month">
        <ChevronLeft size={18} />
      </button>
      <span className="min-w-[8.5rem] text-center text-sm font-semibold text-gray-800">{monthName(value)}</span>
      <button disabled={!next} onClick={() => next && onChange(next)} className="rounded-lg p-1.5 text-gray-600 hover:bg-gray-100 disabled:opacity-30" aria-label="Next month">
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
