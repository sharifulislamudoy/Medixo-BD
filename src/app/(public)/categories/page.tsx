"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import LoadFailed from "@/components/LoadFailed";
import { HOME_TOP, type HomeData } from "@/lib/home";
import { useApi } from "@/lib/use-api";

export default function CategoriesPage() {
  const { data, failed, retry } = useApi<HomeData>(HOME_TOP);
  const categories = data?.categories;
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 pb-24 sm:px-6 md:py-8 lg:px-8">
      <h1 className="mb-4 text-xl font-bold text-gray-800 md:text-3xl">Categories</h1>
      {failed && <LoadFailed onRetry={retry} />}
      {categories?.length === 0 && <p className="text-gray-500">No categories yet.</p>}
      <div className="grid gap-2.5 sm:grid-cols-2 md:gap-4 lg:grid-cols-3">
        {!categories && !failed && Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-lg bg-gray-200" />)}
        {categories?.map((c) => (
          <Link key={c.category} href={`/products?category=${c.category}`} className="flex items-center justify-between gap-3 rounded-lg bg-white px-4 py-3.5 shadow-md transition hover:shadow-lg">
            <span className="font-semibold text-gray-800">{c.label}</span>
            <span className="flex shrink-0 items-center gap-1 text-sm text-gray-500">
              {c.count.toLocaleString("en-US")} {c.count === 1 ? "product" : "products"} <ChevronRight className="h-4 w-4 text-[#0F9D8F]" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
