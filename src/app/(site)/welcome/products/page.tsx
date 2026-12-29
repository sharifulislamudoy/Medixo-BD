// All products by name, for people without an account (src/proxy.ts shows it at /products). Google finds every product from here.
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductLinks from "@/components/site/ProductLinks";
import { readList } from "@/lib/public-api";

type Props = { searchParams: Promise<{ page?: string | string[] }> };
const pageOf = async ({ searchParams }: Props) => Math.max(1, Math.trunc(Number((await searchParams).page)) || 1);
const address = (page: number) => (page > 1 ? `/products?page=${page}` : "/products");

export async function generateMetadata(props: Props): Promise<Metadata> {
  const page = await pageOf(props);
  return {
    title: page > 1 ? `Medicine list, page ${page}` : "Medicine list",
    description: "Medicines and pharmacy products you can order from Medixo, with generic name and company, in order of name.",
    alternates: { canonical: address(page) },
  };
}

export default async function PublicProducts(props: Props) {
  const page = await pageOf(props);
  const list = await readList(page);
  if (page > list.pages) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold text-slate-900">Medicine list</h1>
      <p className="mt-2 mb-6">{list.total.toLocaleString("en-US")} products, page {page} of {list.pages}. Prices show after you sign in to your shop account.</p>
      <ProductLinks products={list.products} />
      <nav aria-label="Pages" className="mt-8 flex flex-wrap gap-2 text-sm">
        {Array.from({ length: list.pages }, (_, i) => i + 1).map((n) => (
          <Link key={n} href={address(n)} prefetch={false} aria-current={n === page ? "page" : undefined}
            className={`min-w-10 rounded-lg border px-3 py-2 text-center ${n === page ? "border-[#0B7A70] bg-[#0B7A70] text-white" : "border-slate-200 hover:border-[#0F9D8F]"}`}>
            {n}
          </Link>
        ))}
      </nav>
    </>
  );
}
