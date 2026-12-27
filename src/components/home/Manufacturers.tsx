import type { HomeManufacturer } from "@/lib/home";
import ManufacturerTile from "./ManufacturerTile";
import SectionHeading from "./SectionHeading";

const SHOWN = 24;

export default function Manufacturers({ companies }: { companies: HomeManufacturer[] }) {
  if (companies.length === 0) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <SectionHeading title="Manufacturers" href="/manufacturers" />
      {/* two rows that scroll sideways */}
      <div className="-mx-4 grid auto-cols-[7.5rem] grid-flow-col grid-rows-2 gap-2.5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] sm:-mx-1 sm:px-1 md:auto-cols-[11rem] md:gap-4 [&::-webkit-scrollbar]:hidden">
        {companies.slice(0, SHOWN).map((c) => (
          <ManufacturerTile key={c.id} company={c} />
        ))}
      </div>
    </section>
  );
}
