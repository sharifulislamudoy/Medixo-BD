import ProductSliderWrapper from "@/components/products/ProductSliderWrapper";
import SliderSkeleton from "@/components/products/SliderSkeleton";
import WhenNear from "@/components/products/WhenNear";
import type { HomeSection } from "@/lib/home";
import SectionHeading from "./SectionHeading";

export default function ProductSection({ section }: { section: HomeSection }) {
  return (
    <section id={section.key} className="mx-auto max-w-7xl scroll-mt-32 px-4 sm:px-6 lg:px-8">
      <SectionHeading title={section.title} href={section.href} />
      <WhenNear placeholder={<SliderSkeleton />}>
        <ProductSliderWrapper products={section.products} />
      </WhenNear>
    </section>
  );
}
