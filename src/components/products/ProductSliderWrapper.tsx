"use client";

import { Swiper, SwiperSlide } from "swiper/react";
import { Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import ProductCard from "./ProductCard";

interface ProductSliderWrapperProps {
  products: any[]; // Replace with your actual Product type
}

export default function ProductSliderWrapper({ products }: ProductSliderWrapperProps) {
  return (
    <Swiper
      slidesPerView="auto"
      spaceBetween={10}
      breakpoints={{ 640: { spaceBetween: 16 } }}
      pagination={{ clickable: true }}
      modules={[Pagination]}
      className="!pb-7"
    >
      {products.map((product) => (
        // phones: 2 whole cards and about a third of the next one
        <SwiperSlide key={product.id} className="!h-auto !w-[calc((100%-1.25rem)/2.35)] sm:!w-52 lg:!w-56">
          <ProductCard product={product} />
        </SwiperSlide>
      ))}
    </Swiper>
  );
}
