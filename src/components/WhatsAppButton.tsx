"use client";

import { MessageCircle } from "lucide-react";
import { useSession } from "@/lib/session-client";

// Business WhatsApp number in international format without "+" (e.g. 8801712345678).
// Set NEXT_PUBLIC_WHATSAPP_NUMBER in the customer app's .env; the button stays hidden without it.
const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");

/** WhatsApp button for the navbar. Signed-in customers get their name and phone pre-filled in the message. */
export default function WhatsAppButton({ className = "" }: { className?: string }) {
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
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-[#25D366] text-white shadow-sm transition-transform hover:scale-105 active:scale-95 ${className}`}
    >
      <MessageCircle className="h-5 w-5" fill="currentColor" strokeWidth={1.5} />
    </a>
  );
}
