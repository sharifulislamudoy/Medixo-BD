import type { ProductCardProps } from "@/components/products/ProductCard";

export type HomeCategory = { category: string; label: string; count: number };
export type HomeManufacturer = { id: string; name: string; logo: string | null; count: number };
export type HomeSection = { key: string; title: string; href: string | null; products: ProductCardProps["product"][] };
/** GET /api/home: everything on the home page except the banner */
export type HomeData = { categories: HomeCategory[]; manufacturers: HomeManufacturer[]; sections: HomeSection[] };
