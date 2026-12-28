"use client";

import ManufacturerTile from "@/components/home/ManufacturerTile";
import LoadFailed from "@/components/LoadFailed";
import { HOME_REST, type HomeData } from "@/lib/home";
import { useApi } from "@/lib/use-api";

export default function ManufacturersPage() {
  const { data, failed, retry } = useApi<HomeData>(HOME_REST);
  const manufacturers = data?.manufacturers;
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 pb-24 sm:px-6 md:py-8 lg:px-8">
      <h1 className="mb-4 text-xl font-bold text-gray-800 md:text-3xl">Manufacturers</h1>
      {failed && <LoadFailed onRetry={retry} />}
      {manufacturers?.length === 0 && <p className="text-gray-500">No manufacturers yet.</p>}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:gap-4 lg:grid-cols-6">
        {!manufacturers && !failed && Array.from({ length: 12 }).map((_, i) => <div key={i} className="h-20 md:h-24 animate-pulse rounded-lg bg-gray-200" />)}
        {manufacturers?.map((c) => <ManufacturerTile key={c.id} company={c} />)}
      </div>
    </div>
  );
}
