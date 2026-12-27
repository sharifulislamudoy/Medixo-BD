import Link from "next/link";
import type { HomeCategory } from "@/lib/home";
import SectionHeading from "./SectionHeading";

/** Same-size circles with the name inside; long names wrap. Phones show four and a bit, the rest scrolls. */
export default function CategoryCircles({ categories }: { categories: HomeCategory[] }) {
  if (categories.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading title="Categories" href="/categories" />
      <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 md:gap-5 [&::-webkit-scrollbar]:hidden">
        {categories.map((c) => (
          <Link
            key={c.category}
            href={`/products?category=${c.category}`}
            className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[#0F9D8F]/30 bg-gradient-to-br from-[#156A98]/10 to-[#0F9D8F]/15 p-2 text-center text-xs font-semibold leading-tight text-[#12587d] transition hover:border-[#0F9D8F] hover:shadow-md active:scale-95 md:h-28 md:w-28 md:p-3 md:text-sm"
          >
            {c.label}
          </Link>
        ))}
      </div>
    </section>
  );
}
