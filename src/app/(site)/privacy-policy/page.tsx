// Says what the app really keeps. Change it when that changes: sign-up form, src/components/Tracker.tsx,
// sign-in history and cookies (src/app/api/[...path]/route.ts), src/lib/push.ts.
import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What information Medixo keeps about shops and visitors, why we keep it, who can see it and how to ask us to change or delete it.",
  alternates: { canonical: "/privacy-policy" },
};

export default function PrivacyPolicy() {
  return (
    <TextPage title="Privacy policy" intro="This page says what Medixo keeps about you and why. Last changed on 29 December 2026.">
      <h2>What we keep</h2>
      <ul>
        <li><strong>Your account:</strong> name, phone number, email, shop name, address, delivery code and, if you add it, the shop&apos;s place on the map. Passwords are kept only in a scrambled form that we cannot read.</li>
        <li><strong>Your business with us:</strong> orders, invoices, payments, returns and reviews.</li>
        <li><strong>How you use the app when signed in:</strong> the pages and products you open, and for each sign-in the time, device, browser and internet address.</li>
        <li><strong>Notifications:</strong> if you allow them, an address that lets us send messages to your phone.</li>
      </ul>
      <p className="mt-3">We do not record which pages you open on this public site without signing in.</p>
      <h2>Why we keep it</h2>
      <p>To deliver orders, keep correct accounts, protect your account, tell you about orders and offers, and make the service better.</p>
      <h2>Who can see it</h2>
      <p>Medixo staff, and the delivery man who brings your order. We also use other companies to run the service, such as website hosting, database, image, map, messaging and data analysis services. They handle the information needed for that work. We do not sell your information.</p>
      <h2>Cookies</h2>
      <p>Signing in saves two cookies: one keeps you signed in for up to 7 days, and one remembers this browser for up to a year. Your bag is saved in your own browser.</p>
      <h2>Changing or deleting your information</h2>
      <p>Ask us through the <Link href="/contact">contact page</Link>. We may need to keep invoices and payment records for our accounts.</p>
    </TextPage>
  );
}
