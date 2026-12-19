// components/NewArrivals.tsx

import { view } from "@/lib/server";
import ProductSliderWrapper from "@/components/products/ProductSliderWrapper";

export default async function NewArrivals() {
  const products = await view("NewArrivals-product-findMany");

  if (products.length === 0) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-3 md:mt-8">
      <h2 className="text-lg md:text-2xl font-bold text-gray-800 mb-2 md:mb-4">New Arrivals</h2>
      <ProductSliderWrapper products={products} />
    </section>
  );
}
