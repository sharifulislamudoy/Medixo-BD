import ProductSliderWrapper from "@/components/products/ProductSliderWrapper";
import type { HomeSection } from "@/lib/home";
import SectionHeading from "./SectionHeading";

export default function ProductSection({ section }: { section: HomeSection }) {
  return (
    <section id={section.key} className="mx-auto max-w-7xl scroll-mt-32 px-4 sm:px-6 lg:px-8">
      <SectionHeading title={section.title} href={section.href} />
      <ProductSliderWrapper products={section.products} />
    </section>
  );
}
