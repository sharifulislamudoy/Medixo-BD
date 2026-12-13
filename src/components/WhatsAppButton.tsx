"use client";

import { MessageCircle } from "lucide-react";
import { useSession } from "@/lib/session-client";

// Business WhatsApp number in international format without "+" (e.g. 8801712345678).
// Set NEXT_PUBLIC_WHATSAPP_NUMBER in the customer app's .env; the button stays hidden without it.
const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** Floating WhatsApp button. Signed-in customers get their name and phone pre-filled in the message. */
export default function WhatsAppButton() {
  const { data: session } = useSession();
  if (!WHATSAPP_NUMBER) return null;

  const user = session?.user;
  const lines = user
    ? [
        "আসসালামু আলাইকুম,",
        `নাম: ${user.name}${user.shopName ? ` (${user.shopName})` : ""}`,
        user.phone ? `মোবাইল: ${user.phone}` : "",
        "",
        "",
      ]
    : ["আসসালামু আলাইকুম, Medixo সম্পর্কে জানতে চাই।"];
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.filter((l, i) => l || i > 2).join("\n"))}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Medixo on WhatsApp"
      title="WhatsApp"
      // Mobile: sits above the bottom navigation (shown to signed-in users); desktop: bottom-right corner
      className={`fixed right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg ring-4 ring-white transition-transform hover:scale-105 active:scale-95 md:bottom-6 md:right-6 ${
        session ? "bottom-24" : "bottom-6"
      }`}
    >
      <MessageCircle className="h-7 w-7" fill="currentColor" strokeWidth={1.5} />
    </a>
  );
}
