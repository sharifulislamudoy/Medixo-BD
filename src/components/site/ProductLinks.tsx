import Link from "next/link";
import type { PublicProduct } from "@/lib/public-api";
import { readName } from "@/lib/product-name";

export default function ProductLinks({ products }: { products: PublicProduct[] }) {
  return (
    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((p) => {
        const { title, pack } = readName(p.name);
        return (
          <li key={p.slug}>
            <Link href={`/products/${p.slug}`} prefetch={false} className="block h-full rounded-lg border border-slate-200 px-4 py-3 hover:border-[#0F9D8F]">
              <span className="block font-semibold text-slate-900 [overflow-wrap:anywhere]">{title}{pack && ` (${pack})`}</span>
              <span className="block text-sm text-slate-500">{[p.generic, p.brand].filter(Boolean).join(" · ")}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
