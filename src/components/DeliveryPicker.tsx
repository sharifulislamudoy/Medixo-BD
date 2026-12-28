'use client';
// Checkout: the delivery address, the delivery date and Morning / Evening.
// The days and slots come from the server (GET /api/me/checkout/delivery), which checks them again when the order is placed.
import { MapPin, Moon, Sun } from 'lucide-react';

export type Slot = 'MORNING' | 'EVENING';
export type DeliveryInfo = {
  address: { name: string; shopName: string | null; phone: string; address: string };
  days: { day: string; slots: Slot[] }[];
  /** until when to order for a day's delivery: minutes after midnight of that day, set by the admin */
  cutoffs?: Record<Slot, number>;
};
export type DeliveryChoice = { day: string; slot: Slot | null };

const SLOTS = [
  { id: 'MORNING', label: 'Morning', Icon: Sun },
  { id: 'EVENING', label: 'Evening', Icon: Moon },
] as const;

// "2026-12-27" is a calendar day: read and shown in UTC so the phone's time zone cannot move it
const part = (day: string, o: Intl.DateTimeFormatOptions) => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { ...o, timeZone: 'UTC' });
const dhakaDay = (addDays: number) => new Date(Date.now() + (6 + addDays * 24) * 3600 * 1000).toISOString().slice(0, 10);
const dayName = (day: string) => (day === dhakaDay(0) ? 'Today' : day === dhakaDay(1) ? 'Tomorrow' : part(day, { weekday: 'short' }));

// 390 → "6:30 AM"
const clock = (m: number) => `${Math.floor(m / 60) % 12 || 12}:${String(m % 60).padStart(2, '0')} ${m < 720 ? 'AM' : 'PM'}`;

/** "Tomorrow, 28 Dec · Morning" */
export const deliveryText = (c: { day: string; slot: Slot }) =>
  `${dayName(c.day)}, ${part(c.day, { day: 'numeric', month: 'short' })} · ${c.slot === 'MORNING' ? 'Morning' : 'Evening'}`;

export default function DeliveryPicker({ info, value, onChange }: { info: DeliveryInfo | null; value: DeliveryChoice | null; onChange: (c: DeliveryChoice) => void }) {
  const open = info?.days.find((d) => d.day === value?.day)?.slots ?? [];
  return (
    <section id="delivery" className="scroll-mt-24 rounded-xl bg-white p-4 shadow-md md:p-6">
      <h2 className="mb-3 text-lg font-semibold text-gray-800 md:text-xl">Delivery</h2>
      {!info ? (
        <div className="h-40 animate-pulse rounded-lg bg-gray-100" />
      ) : (
        <div className="space-y-4">
          <div className="flex gap-3 rounded-lg bg-gray-50 p-3 text-sm">
            <MapPin size={18} className="mt-0.5 shrink-0 text-[#0F9D8F]" />
            <div className="min-w-0">
              <p className="font-semibold text-gray-800">{info.address.shopName || info.address.name}</p>
              <p className="break-words text-gray-600">{info.address.address}</p>
              <p className="text-gray-500">{info.address.phone}</p>
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Delivery date</p>
            <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="radiogroup" aria-label="Delivery date">
              {info.days.map((d) => {
                const on = d.day === value?.day;
                return (
                  <button
                    key={d.day}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    // a slot that the new day does not have is cleared
                    onClick={() => onChange({ day: d.day, slot: value?.slot && d.slots.includes(value.slot) ? value.slot : null })}
                    className={`min-w-[84px] shrink-0 rounded-lg border px-3 py-2 text-center transition ${on ? 'border-[#0F9D8F] bg-[#0F9D8F]/10 text-[#0B7A6F]' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
                  >
                    <span className="block text-xs">{dayName(d.day)}</span>
                    <span className="block text-sm font-semibold">{part(d.day, { day: 'numeric', month: 'short' })}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-2 text-sm font-medium text-gray-700">Delivery time</p>
            <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Delivery time">
              {SLOTS.map(({ id, label, Icon }) => {
                const on = value?.slot === id;
                const can = open.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    disabled={!can}
                    onClick={() => value && onChange({ ...value, slot: id })}
                    className={`flex items-center justify-center gap-2 rounded-lg border px-3 py-3 font-medium transition disabled:cursor-not-allowed disabled:bg-gray-50 disabled:text-gray-400 ${on ? 'border-[#0F9D8F] bg-[#0F9D8F]/10 text-[#0B7A6F]' : 'border-gray-200 text-gray-700 hover:border-gray-300'}`}
                  >
                    <Icon size={18} />
                    <span className="text-left">
                      {label}
                      {info.cutoffs && value?.day === dhakaDay(0) && (
                        <span className="block text-xs font-normal">{can ? `Order before ${clock(info.cutoffs[id])}` : `Closed at ${clock(info.cutoffs[id])}`}</span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            {open.length === 1 && <p className="mt-2 text-xs text-gray-500">Only {open[0] === 'EVENING' ? 'evening' : 'morning'} delivery is left for this date.</p>}
          </div>
        </div>
      )}
    </section>
  );
}
