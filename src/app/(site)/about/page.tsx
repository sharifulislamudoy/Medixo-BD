import type { Metadata } from "next";
import Link from "next/link";
import TextPage from "@/components/site/TextPage";

export const metadata: Metadata = {
  title: "About us",
  description: "Medixo is an online wholesale medicine shop for pharmacies and medicine shops in Bangladesh. Read what we do and who it is for.",
  alternates: { canonical: "/about" },
};

export default function About() {
  return (
    <TextPage title="About Medixo" intro="Medixo is an online wholesale medicine shop for pharmacies and medicine shops in Bangladesh.">
      <h2>What we do</h2>
      <p>A pharmacy buys from many companies. Medixo puts those products in one place, so a shop owner can find a medicine by its name, generic name or company, see the wholesale price and order it from a phone or computer.</p>
      <p>Our own delivery team brings the order to the shop, in the morning or the evening.</p>
      <h2>Who can buy</h2>
      <p>Medixo is for shops, not for patients. You need a shop account to see prices and order. We do not give medical advice: for that, please ask a doctor or pharmacist.</p>
      <h2>What a shop account gives you</h2>
      <ul>
        <li>Wholesale prices and offers</li>
        <li>Delivery tracking for each order</li>
        <li>Invoices and a statement of what is paid and due</li>
      </ul>
      <p className="mt-6"><Link href="/how-to-order">See how to order</Link>, or <Link href="/contact">contact us</Link>.</p>
    </TextPage>
  );
}
