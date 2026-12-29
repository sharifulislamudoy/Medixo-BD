import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";

export const metadata: Metadata = {
  title: "How to order",
  description: "Order wholesale medicine from Medixo: open a shop account, fill your bag, choose morning or evening delivery and check the invoice.",
  alternates: { canonical: "/how-to-order" },
};

export default function HowToOrder() {
  return (
    <TextPage title="How to order" intro="You can order from a phone or a computer. The first time, you need a shop account.">
      <ol>
        <li><Link href="/register/customer">Open a shop account</Link> with your name, phone number, email, shop name and address, and choose your delivery code.</li>
        <li>We check the details and approve the account.</li>
        <li><Link href="/login">Sign in</Link> and find medicine by name, generic name or company.</li>
        <li>Put what you need in the bag. The total is shown before you order.</li>
        <li>At checkout, choose the day and a morning or evening delivery.</li>
        <li>Follow the order in your account, and check the boxes against the invoice when it arrives.</li>
      </ol>
      <h2>Not sure about something?</h2>
      <p><Link href="/coverage-area">See where we deliver</Link>, or <Link href="/contact">contact us</Link>.</p>
    </TextPage>
  );
}
