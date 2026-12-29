import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import TextPage from "@/components/site/TextPage";
import { readCompany } from "@/lib/public-api";
import { FACEBOOK_URL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact Medixo by phone or email, or visit our office. Get help with a shop account, an order or a delivery.",
  alternates: { canonical: "/contact" },
};

const WHATSAPP = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "").replace(/\D/g, "");

export default async function Contact() {
  await connection();
  // the same details as on the printed invoice (Admin > Settings)
  const { phone, email, address } = await readCompany();
  return (
    <TextPage title="Contact Medixo" intro="Questions about an account, an order or a delivery? Reach us here.">
      <ul>
        {phone && <li>Phone: <a href={`tel:${phone}`}>{phone}</a></li>}
        {WHATSAPP && <li>WhatsApp: <a href={`https://wa.me/${WHATSAPP}`} rel="noopener">+{WHATSAPP}</a></li>}
        {email && <li>Email: <a href={`mailto:${email}`}>{email}</a></li>}
        {address && <li>Address: {address}</li>}
        {FACEBOOK_URL && <li>Facebook: <a href={FACEBOOK_URL} rel="me noopener" target="_blank">Medixo on Facebook</a></li>}
      </ul>
      <h2>Before you call about an order</h2>
      <p>Please keep the invoice number ready. New here? <Link href="/how-to-order">See how to order</Link> and <Link href="/coverage-area">where we deliver</Link>.</p>
    </TextPage>
  );
}
