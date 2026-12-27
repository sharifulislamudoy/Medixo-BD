import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function SectionHeading({ title, href }: { title: string; href?: string | null }) {
  return (
    <div className="mb-2 flex items-center justify-between gap-3 md:mb-4">
      <h2 className="text-lg font-bold text-gray-800 md:text-2xl">{title}</h2>
      {href && (
        <Link href={href} className="flex shrink-0 items-center py-1 text-sm font-medium text-[#156A98] hover:text-[#0F9D8F]" aria-label={`View all: ${title}`}>
          View all <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
