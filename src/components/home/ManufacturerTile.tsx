import Link from "next/link";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import type { HomeManufacturer } from "@/lib/home";

/** Logo only. A company whose logo is not set yet shows its name instead. */
export default function ManufacturerTile({ company, className = "" }: { company: HomeManufacturer; className?: string }) {
  return (
    <Link
      href={`/products?company=${encodeURIComponent(company.name)}`}
      aria-label={`${company.name}, ${company.count} products`}
      className={`flex h-20 items-center justify-center rounded-lg bg-white p-2.5 shadow-md transition hover:shadow-lg md:h-24 md:p-3 ${className}`}
    >
      {company.logo ? (
        <span className="relative block h-full w-full">
          <Image src={company.logo} unoptimized={isExternalImage(company.logo)} alt="" fill sizes="176px" className="object-contain" />
        </span>
      ) : (
        <span className="line-clamp-3 text-center text-xs font-semibold leading-tight text-gray-600 md:text-sm">{company.name}</span>
      )}
    </Link>
  );
}
