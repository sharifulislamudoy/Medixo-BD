import HeroSection from "@/components/HeroSection";
import HomeSections from "@/components/HomeSections";
import PromotionModalViewer from "@/components/PromotionModalViewer";
import CategoryCircles from "@/components/home/CategoryCircles";
import Manufacturers from "@/components/home/Manufacturers";
import ProductSection from "@/components/home/ProductSection";
import type { HomeData } from "@/lib/home";
import { api } from "@/lib/server";

export default async function Home() {
  const { categories, manufacturers, sections } = await api<HomeData>("home");
  // Sections come from the API in display order; empty ones are left out there.
  const trending = sections.filter((s) => s.key === "TRENDING");
  const rest = sections.filter((s) => s.key !== "TRENDING");
  // The admin's own sections (Admin > Home Sections) go right before the category sections at the end
  const tail = rest.findIndex((s) => s.key === "SOAP_SHAMPOO" || !FIXED.has(s.key));
  const split = tail === -1 ? rest.length : tail;

  return (
    <div>
      <PromotionModalViewer />
      <HeroSection />
      <div className="mt-3 space-y-4 pb-8 md:mt-8 md:space-y-8">
        <CategoryCircles categories={categories} />
        {trending.map((s) => <ProductSection key={s.key} section={s} />)}
        <Manufacturers companies={manufacturers} />
        {rest.slice(0, split).map((s) => <ProductSection key={s.key} section={s} />)}
        <HomeSections />
        {rest.slice(split).map((s) => <ProductSection key={s.key} section={s} />)}
      </div>
    </div>
  );
}

/** Sections that come before the admin's own ones */
const FIXED = new Set(["PROFITABLE", "NEW_ARRIVALS", "BRAND_LEADER", "OTC", "SPECIAL_OFFER", "HERBAL", "PURCHASED"]);
