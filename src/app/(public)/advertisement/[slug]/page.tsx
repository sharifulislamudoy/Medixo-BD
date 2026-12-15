import { view } from "@/lib/server";
import { notFound } from "next/navigation";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";

export default async function AnnouncementDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params; // 👈 await is critical

  const ad = await view("public-advertisement-slug-advertisement-findUnique", { slug });

  if (!ad || ad.category !== "ANNOUNCEMENT") {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-6">{ad.title}</h1>
      {ad.detailImage && (
        <div className="relative w-full h-64 md:h-96 rounded-xl overflow-hidden mb-6">
          <Image
            src={ad.detailImage} unoptimized={isExternalImage(ad.detailImage)}
            alt={ad.title}
            fill
            className="object-cover"
          />
        </div>
      )}
      {ad.description && (
        <div className="prose max-w-none text-gray-700 leading-relaxed">
          {ad.description.split("\n").map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>
      )}
    </div>
  );
}
