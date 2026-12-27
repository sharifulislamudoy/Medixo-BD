import ManufacturerTile from "@/components/home/ManufacturerTile";
import type { HomeData } from "@/lib/home";
import { api } from "@/lib/server";

export const metadata = { title: "Manufacturers | Medixo" };

export default async function ManufacturersPage() {
  const { manufacturers } = await api<HomeData>("home");
  return (
    <div className="mx-auto max-w-7xl px-4 py-5 pb-24 sm:px-6 md:py-8 lg:px-8">
      <h1 className="mb-4 text-xl font-bold text-gray-800 md:text-3xl">Manufacturers</h1>
      {manufacturers.length === 0 && <p className="text-gray-500">No manufacturers yet.</p>}
      <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:gap-4 lg:grid-cols-6">
        {manufacturers.map((c) => <ManufacturerTile key={c.id} company={c} />)}
      </div>
    </div>
  );
}
