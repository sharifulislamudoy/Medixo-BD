// components/HomeSections.tsx
"use client";

import { useEffect, useState } from "react";
import ProductSliderWrapper from "@/components/products/ProductSliderWrapper";

interface SectionProduct {
  id: string;
  name: string;
  slug: string;
  image: string;
  mrp: number;
  sellPrice: number;
  discount: number;
  generic: { name: string } | null;
  brand: { name: string } | null;
}

interface HomeSection {
  id: string;
  title: string;
  description?: string;
  products: SectionProduct[];
}

export default function HomeSections() {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/home-sections")
      .then(res => res.json())
      .then(data => {
        setSections(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-4 space-y-6">
        {[1, 2].map(i => (
          <div key={i} className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-48 mb-4" />
            <div className="flex gap-2.5 overflow-hidden">
              {Array.from({ length: 4 }).map((_, j) => (
                <div key={j} className="w-[calc((100%-1.25rem)/2.35)] shrink-0 sm:w-52 lg:w-56 bg-white rounded-lg shadow p-2">
                  <div className="aspect-square bg-gray-200 rounded mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (sections.length === 0) return null;

  return (
    <div className="space-y-4 md:space-y-8 pb-8 mt-3 md:mt-6">
      {sections.map(section => (
        <section key={section.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-lg md:text-2xl font-bold text-gray-800 mb-2 md:mb-4">{section.title}</h2>
          {section.description && (
            <p className="text-sm md:text-base text-gray-600 -mt-1 mb-3">{section.description}</p>
          )}
          <ProductSliderWrapper products={section.products} />
        </section>
      ))}
    </div>
  );
}
