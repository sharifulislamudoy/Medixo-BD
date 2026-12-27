"use client";
// Everything on the home page below the banner. Two requests run side by side: what is seen first
// (categories, Trending) shows as soon as it is there and does not wait for the rest.
import { useEffect } from "react";
import HomeSections from "@/components/HomeSections";
import LoadFailed from "@/components/LoadFailed";
import SliderSkeleton from "@/components/products/SliderSkeleton";
import { HOME_REST, HOME_TOP, type HomeData } from "@/lib/home";
import { useApi } from "@/lib/use-api";
import CategoryCircles from "./CategoryCircles";
import Manufacturers from "./Manufacturers";
import ProductSection from "./ProductSection";

/** Sections that come before the admin's own ones */
const FIXED = new Set(["PROFITABLE", "NEW_ARRIVALS", "BRAND_LEADER", "OTC", "SPECIAL_OFFER", "HERBAL", "PURCHASED"]);

export default function HomeFeed() {
  const top = useApi<HomeData>(HOME_TOP);
  const rest = useApi<HomeData>(HOME_REST);

  // A notification can open one section ("/#SPECIAL_OFFER"), which is not on the page until it has loaded
  const ready = !!top.data && !!rest.data;
  useEffect(() => {
    if (ready && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [ready]);

  // Sections come from the API in display order; empty ones are left out there.
  const sections = rest.data?.sections ?? [];
  // The admin's own sections (Admin > Home Sections) go right before the category sections at the end
  const tail = sections.findIndex((s) => s.key === "SOAP_SHAMPOO" || !FIXED.has(s.key));
  const split = tail === -1 ? sections.length : tail;

  return (
    <div className="mt-3 space-y-4 pb-8 md:mt-8 md:space-y-8">
      {top.data ? (
        <>
          <CategoryCircles categories={top.data.categories} />
          {top.data.sections.map((s) => <ProductSection key={s.key} section={s} />)}
        </>
      ) : top.failed ? (
        <LoadFailed onRetry={top.retry} />
      ) : (
        <>
          <CirclesSkeleton />
          <SectionSkeleton />
        </>
      )}
      {rest.data ? (
        <>
          <Manufacturers companies={rest.data.manufacturers} />
          {sections.slice(0, split).map((s) => <ProductSection key={s.key} section={s} />)}
          <HomeSections />
          {sections.slice(split).map((s) => <ProductSection key={s.key} section={s} />)}
        </>
      ) : rest.failed ? (
        // one message is enough when both failed
        !top.failed && <LoadFailed onRetry={rest.retry} />
      ) : (
        <SectionSkeleton />
      )}
    </div>
  );
}

function CirclesSkeleton() {
  return (
    <div aria-hidden className="mx-auto max-w-7xl animate-pulse px-4 sm:px-6 lg:px-8">
      <div className="mb-2 h-7 w-32 rounded bg-gray-200 md:mb-4" />
      <div className="flex gap-3 overflow-hidden pb-2 md:gap-5">
        {Array.from({ length: 9 }).map((_, i) => <div key={i} className="h-20 w-20 shrink-0 rounded-full bg-gray-200 md:h-28 md:w-28" />)}
      </div>
    </div>
  );
}

function SectionSkeleton() {
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
      <div className="mb-2 h-7 w-48 animate-pulse rounded bg-gray-200 md:mb-4" />
      <SliderSkeleton />
    </div>
  );
}
