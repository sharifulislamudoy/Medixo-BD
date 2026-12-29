// One product for people without an account (src/proxy.ts shows it at /products/<slug>); this is the page Google lists.
// Made the first time somebody opens it, then kept for a day.
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductLinks from "@/components/site/ProductLinks";
import { categoryLabel } from "@/lib/categories";
import { isExternalImage } from "@/lib/image-src";
import { readName } from "@/lib/product-name";
import { readProduct } from "@/lib/public-api";
import { SITE_URL, breadcrumbs, jsonLd } from "@/lib/site";

export const revalidate = 86400;
export const generateStaticParams = () => [];

type Props = { params: Promise<{ slug: string }> };
async function load({ params }: Props) {
  const found = await readProduct(decodeURIComponent((await params).slug));
  if (!found) notFound();
  const { product: p } = found;
  const { title, form, pack } = readName(p.name);
  const summary = [
    `${title}${p.brand ? ` by ${p.brand}` : ""}`.replace(/\.?$/, "."),
    p.generic && `Generic name: ${p.generic}.`,
    pack && `Pack: ${pack}.`,
  ].filter(Boolean).join(" ");
  // products without a photo have our logo in its place
  const photo = p.image && !p.image.startsWith("/") ? p.image : null;
  return { ...found, title, form, pack, summary, photo, path: `/products/${encodeURIComponent(p.slug)}` };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { title, pack, summary, photo, path, product: p } = await load(props);
  const full = `${title}${pack ? ` (${pack})` : ""}${p.generic ? `, ${p.generic}` : ""}`;
  const description = `${summary} Pharmacies in Bangladesh can order it at wholesale price from Medixo.`;
  return {
    title: full,
    description,
    alternates: { canonical: path },
    openGraph: { title: full, description, url: path, siteName: "Medixo", images: [photo ?? "/og-image.jpg"] },
    twitter: { card: "summary", title: full, description, images: [photo ?? "/og-image.jpg"] },
  };
}

export default async function PublicProduct(props: Props) {
  const { product: p, sameGeneric, sameBrand, title, form, pack, summary, photo, path } = await load(props);
  const facts = [
    ["Generic name", p.generic],
    ["Company", p.brand],
    ["Form", form],
    ["Pack size", pack],
    ["Category", categoryLabel(p.category)],
  ].filter((f): f is [string, string] => !!f[1]);
  const about = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    url: SITE_URL + path,
    name: title,
    description: summary,
    ...(photo && { primaryImageOfPage: { "@type": "ImageObject", url: photo } }),
    // only what has a generic name is surely a medicine (we also sell thermometers and soap)
    ...(p.generic && {
      about: {
        "@type": "Drug", name: title, nonProprietaryName: p.generic,
        ...(form && { dosageForm: form }),
        ...(p.brand && { manufacturer: { "@type": "Organization", name: p.brand } }),
      },
    }),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(about)} />
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLd(breadcrumbs(["Medixo", "/"], ["Medicine list", "/products"], [title, path]))} />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
        <Link href="/" className="hover:underline">Medixo</Link> / <Link href="/products" className="hover:underline">Medicine list</Link> / <span className="text-slate-700">{title}</span>
      </nav>
      <div className={photo ? "grid gap-8 md:grid-cols-2" : "max-w-2xl"}>
        {photo && (
          <div className="relative h-72 rounded-xl border border-slate-200 md:h-96">
            <Image src={photo} unoptimized={isExternalImage(photo)} alt={`${title}${p.brand ? ` by ${p.brand}` : ""}`} fill priority sizes="(max-width: 768px) 100vw, 540px" className="object-contain p-4" />
          </div>
        )}
        <div>
          <h1 className="text-3xl font-bold text-slate-900 [overflow-wrap:anywhere]">{title}</h1>
          <p className="mt-3">{summary}</p>
          <dl className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {facts.map(([name, value]) => (
              <div key={name} className="grid grid-cols-[8rem_1fr] gap-3 py-2.5">
                <dt className="text-slate-500">{name}</dt>
                <dd className="font-medium text-slate-900 [overflow-wrap:anywhere]">{value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-6">Medixo supplies pharmacies and medicine shops. Sign in to see the wholesale price and order.</p>
          <p lang="bn" className="mt-1">পাইকারি দাম দেখতে ও অর্ডার করতে আপনার দোকানের অ্যাকাউন্টে ঢুকুন।</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href={`/login?next=${encodeURIComponent(path)}`} prefetch={false} rel="nofollow" className="rounded-lg bg-[#0B7A70] px-5 py-3 font-semibold text-white">Sign in to order</Link>
            <Link href="/register/customer" className="rounded-lg border border-slate-300 px-5 py-3 font-semibold text-slate-900">Open a shop account</Link>
          </div>
        </div>
      </div>
      {sameGeneric.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-1 text-2xl font-bold text-slate-900">Other brands of {p.generic}</h2>
          <p className="mb-4 text-sm">They have the same generic name. Strength and form can differ: ask a doctor or pharmacist before changing a medicine.</p>
          <ProductLinks products={sameGeneric} />
        </section>
      )}
      {sameBrand.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-2xl font-bold text-slate-900">More from {p.brand}</h2>
          <ProductLinks products={sameBrand} />
        </section>
      )}
    </>
  );
}
