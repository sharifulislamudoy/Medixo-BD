"use client";

import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import { useApi } from "@/lib/use-api";
import Link from "next/link";
import { Autoplay, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";

type Ad = {
  id: string;
  title: string;
  slug: string;
  imageUrl: string;
  category: string;
  hyperlink?: string;
};

export default function HeroSection() {
  const { data, failed } = useApi<Ad[]>("advertisement/visible");
  const ads = failed ? [] : data;

  if (!ads) return <div aria-hidden className="aspect-[2.7/1] w-full animate-pulse bg-slate-100 md:aspect-[3/1]" />;
  if (ads.length === 0) return null;

  const multiple = ads.length > 1;
  return (
    <section aria-label="Medixo banners" className="w-full min-w-0">
      <Swiper
        modules={[Pagination, Autoplay]}
        pagination={multiple && { clickable: true }}
        autoplay={multiple && { delay: 5000 }}
        loop={multiple}
        className="w-full [&_.swiper-pagination]:static! [&_.swiper-pagination]:py-0.5 [&_.swiper-pagination]:leading-none"
      >
        {ads.map((ad, index) => {
          const href = ad.category === "ANNOUNCEMENT"
            ? `/advertisement/${ad.slug}`
            : ad.hyperlink;
          const artwork = (
            <div className="relative aspect-[2.7/1] w-full bg-slate-50 md:aspect-[3/1]">
              <Image src={ad.imageUrl} unoptimized={isExternalImage(ad.imageUrl)} alt={ad.title} fill sizes="100vw"
                priority={index === 0} className="object-cover object-center md:object-contain" />
            </div>
          );
          return (
            <SwiperSlide key={ad.id}>
              {href ? <Link href={href} aria-label={ad.title} className="block">{artwork}</Link> : artwork}
            </SwiperSlide>
          );
        })}
      </Swiper>
    </section>
  );
}
