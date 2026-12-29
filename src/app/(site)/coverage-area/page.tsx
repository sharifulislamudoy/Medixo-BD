import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import TextPage from "@/components/site/TextPage";
import { readCompany } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Coverage area",
  description: "Where Medixo delivers wholesale medicine to pharmacies, by delivery code, and how to check if your shop is covered.",
  alternates: { canonical: "/coverage-area" },
};

export default async function CoverageArea() {
  await connection();
  const { deliveryCodes, address, phone } = await readCompany();
  return (
    <TextPage title="Coverage area" intro="Our own delivery team brings orders to shops, in the morning and the evening. Every shop belongs to a delivery code.">
      <p>Our office is at {address}.</p>
      {deliveryCodes.length > 0 && (
        <>
          <h2>Delivery codes we serve now</h2>
          <ul>
            {deliveryCodes.map(({ code, areas }) => <li key={code}><strong>{code}</strong>{areas.length > 0 && `: ${areas.join(", ")}`}</li>)}
          </ul>
        </>
      )}
      <h2>Is my shop covered?</h2>
      <p>Tell us where your shop is and we will tell you its delivery code{phone && <>: call <a href={`tel:${phone}`}>{phone}</a></>}. Then you can <Link href="/register/customer">open a shop account</Link>.</p>
    </TextPage>
  );
}
