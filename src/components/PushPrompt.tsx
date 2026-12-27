"use client";
// "Get offers on your phone": asks once a week at most, until the customer turns it on or says no.
import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";
import toast from "react-hot-toast";
import { useSession } from "@/lib/session-client";
import { pushState, subscribePush, turnOnPush, type PushState } from "@/lib/push";

const LATER_KEY = "push_prompt_later";
const LATER_MS = 7 * 864e5;

/** State of phone notifications on this device, and the button action to turn them on */
export function usePush() {
  const [state, setState] = useState<PushState | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => setState(pushState()), []);
  const turnOn = async () => {
    setBusy(true);
    try {
      const next = await turnOnPush();
      setState(next);
      if (next === "on") toast.success("Notifications are on");
      else if (next === "blocked") toast.error("Notifications are blocked. Allow them in your browser settings.");
    } catch (e) {
      console.error(e);
      toast.error("Could not turn on notifications. Please try again.");
    } finally {
      setBusy(false);
    }
  };
  return { state, busy, turnOn };
}

export default function PushPrompt() {
  const { data: session } = useSession();
  const isCustomer = session?.user?.role === "SHOP_OWNER";
  const { state, busy, turnOn } = usePush();
  const [later, setLater] = useState(true);

  useEffect(() => {
    try {
      setLater(Date.now() - Number(localStorage.getItem(LATER_KEY) || 0) < LATER_MS);
    } catch {
      /* storage blocked: do not ask here, the bell still offers it */
    }
  }, []);

  // Already allowed: renew quietly (a new sign-in on this phone, or an expired subscription)
  useEffect(() => {
    if (isCustomer && pushState() === "on") subscribePush().catch((e) => console.error(e));
  }, [isCustomer]);

  if (!isCustomer || later || state !== "off") return null;

  const notNow = () => {
    localStorage.setItem(LATER_KEY, String(Date.now()));
    setLater(true);
  };
  return (
    <div className="border-b border-[#0F9D8F]/20 bg-[#0F9D8F]/5">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <BellRing className="h-5 w-5 flex-shrink-0 text-[#0F9D8F]" />
        <p className="min-w-0 flex-1 text-sm text-gray-700">Get new offers and notices on your phone.</p>
        <button
          type="button"
          onClick={turnOn}
          disabled={busy}
          className="flex-shrink-0 rounded-lg bg-gradient-to-r from-[#156A98] to-[#0F9D8F] px-3 py-1.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-50"
        >
          Turn on
        </button>
        <button type="button" onClick={notNow} aria-label="Not now" className="flex-shrink-0 rounded p-1 text-gray-400 hover:text-gray-600">
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
