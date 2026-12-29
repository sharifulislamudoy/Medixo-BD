// Home page for people who have never signed in (src/proxy.ts shows it at "/")
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import ProductLinks from "@/components/site/ProductLinks";
import { readCompany, readList } from "@/lib/public-api";
import { FACEBOOK_URL, SITE_URL, jsonLd } from "@/lib/site";

const description = "Medixo is an online wholesale medicine shop for pharmacies in Bangladesh. Find medicine by name, open a shop account and order for morning or evening delivery.";
export const metadata: Metadata = {
  title: { absolute: "Medixo | Wholesale medicine for pharmacies in Bangladesh" },
  description,
  alternates: { canonical: "/" },
};

// the installed app opens "/": nobody needs to read about Medixo there
const APP_TO_LOGIN = `if(matchMedia("(display-mode: standalone)").matches||navigator.standalone)location.replace("/login")`;

export default async function Welcome() {
  await connection(); // read when somebody opens it, not while building
  const [company, list] = await Promise.all([readCompany(), readList(1)]);
  const about = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": SITE_URL + "/#site", url: SITE_URL + "/", name: "Medixo", alternateName: ["Medixo BD", "মেডিক্সো"], publisher: { "@id": SITE_URL + "/#company" } },
      {
        "@type": "Organization", "@id": SITE_URL + "/#company", name: "Medixo", url: SITE_URL + "/", logo: SITE_URL + "/icons/icon-512.png", description,
        address: { "@type": "PostalAddress", streetAddress: company.address, addressCountry: "BD" },
        ...(company.email && { email: company.email }),
        ...(company.phone && { telephone: company.phone }),
        ...(FACEBOOK_URL && { sameAs: [FACEBOOK_URL] }),
      },
    ],
  };
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: APP_TO_LOGIN }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(about)} />
      <section className="max-w-3xl">
        <h1 className="text-3xl font-bold leading-tight text-slate-900 md:text-5xl">Medixo: wholesale medicine for your pharmacy</h1>
        <p className="mt-4 text-lg">
          {list.total.toLocaleString("en-US")} products from companies across Bangladesh, in one place. Sign in to see prices, order from your phone and get it delivered to your shop in the morning or evening.
        </p>
        <p lang="bn" className="mt-2 text-lg">মেডিক্সো: ফার্মেসির জন্য পাইকারি দামে ওষুধ, সরাসরি আপনার দোকানে।</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/register/customer" className="rounded-lg bg-[#0B7A70] px-5 py-3 font-semibold text-white">Open a shop account</Link>
          <Link href="/login" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-900">Sign in</Link>
        </div>
      </section>
      <section className="mt-12">
        <h2 className="mb-4 text-2xl font-bold text-slate-900">Medicines on Medixo</h2>
        <ProductLinks products={list.products.slice(0, 12)} />
        <Link href="/products" className="mt-4 inline-block font-semibold text-[#156A98] underline">See all medicines</Link>
      </section>
      <section className="mt-12 max-w-3xl">
        <h2 className="mb-2 text-2xl font-bold text-slate-900">Know us better</h2>
        <ul className="space-y-2">
          <li><Link href="/about" className="font-semibold text-[#156A98] underline">About us</Link>: what Medixo does and who it is for</li>
          <li><Link href="/how-to-order" className="font-semibold text-[#156A98] underline">How to order</Link>: from opening an account to delivery</li>
          <li><Link href="/coverage-area" className="font-semibold text-[#156A98] underline">Coverage area</Link>: where we deliver</li>
          <li><Link href="/contact" className="font-semibold text-[#156A98] underline">Contact</Link>: phone, email and address</li>
        </ul>
      </section>
    </>
  );
}
