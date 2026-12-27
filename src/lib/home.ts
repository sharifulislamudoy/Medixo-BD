import type { ProductCardProps } from "@/components/products/ProductCard";

export type HomeCategory = { category: string; label: string; count: number };
export type HomeManufacturer = { id: string; name: string; logo: string | null; count: number };
export type HomeSection = { key: string; title: string; href: string | null; products: ProductCardProps["product"][] };
/** GET /api/home, in two parts: what is seen first (categories, Trending), and everything below it (manufacturers, sections) */
export const HOME_TOP = "home?part=top";
export const HOME_REST = "home?part=rest";
/** Everything on the home page except the banner. A part leaves the other part's lists empty. */
export type HomeData = { categories: HomeCategory[]; manufacturers: HomeManufacturer[]; sections: HomeSection[] };
