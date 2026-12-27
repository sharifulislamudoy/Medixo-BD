"use client";
// Product details page. Coming from a product card, the product shows at once with what the card knew
// (src/lib/open-product.ts); the server's answer replaces it. Similar and suggested products load on their own.
import { useState } from "react";
import Link from "next/link";
import LoadFailed from "@/components/LoadFailed";
import { tappedProduct } from "@/lib/open-product";
import { useApi } from "@/lib/use-api";
import ProductDetailsClient, { type ProductDetails } from "./ProductDetailsClient";
import ProductSliderWrapper from "./ProductSliderWrapper";
import type { ProductCardProps } from "./ProductCard";
import SliderSkeleton from "./SliderSkeleton";

type Card = ProductCardProps["product"];

export default function ProductView({ slug }: { slug: string }) {
  const query = "?" + new URLSearchParams({ slug });
  const { data, failed, retry } = useApi<ProductDetails | null>("views/public-products-slug-product-findUnique-3" + query);
  const related = useApi<{ similar: Card[]; suggested: Card[] }>("views/related-products" + query);
  const [tapped] = useState(() => tappedProduct(slug));
  // null = the server says there is no such product (any more)
  const product = data === undefined ? tapped?.product : data;

  if (product === null)
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center">
        <h1 className="mb-3 text-2xl font-bold text-gray-800">Product not found</h1>
        <p className="mb-6 text-gray-600">It may have been removed.</p>
        <Link href="/products" className="rounded-lg bg-[#0F9D8F] px-6 py-3 font-medium text-white">Browse products</Link>
      </div>
    );
  if (!product && failed) return <LoadFailed onRetry={retry} />;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-24 md:pb-8">
      <nav className="text-sm mb-6">
        <Link href="/" className="text-gray-500 hover:text-[#0F9D8F]">Home</Link>
        <span className="mx-2 text-gray-400">/</span>
        <Link href="/products" className="text-gray-500 hover:text-[#0F9D8F]">Products</Link>
        <span className="mx-2 text-gray-400">/</span>
        <span className="text-gray-700">{product?.name}</span>
      </nav>

      {product ? <ProductDetailsClient product={product} focusOnOpen={!!tapped?.focusQuantity} /> : <DetailsSkeleton />}

      <Related title="Similar Products" products={related.data?.similar} hidden={related.failed} />
      <Related title="Suggested Products" products={related.data?.suggested} hidden={related.failed} />
    </div>
  );
}

const discount = (p: Card) => (p.mrp > p.sellPrice ? (p.mrp - p.sellPrice) / p.mrp : 0);

/** Biggest discount first. `products` undefined = still loading. */
function Related({ title, products, hidden }: { title: string; products?: Card[]; hidden: boolean }) {
  if (hidden || products?.length === 0) return null;
  return (
    <section className="mt-6 md:mt-12">
      <h2 className="text-lg md:text-2xl font-bold text-gray-800 mb-2 md:mb-6">{title}</h2>
      {products ? <ProductSliderWrapper products={[...products].sort((a, b) => discount(b) - discount(a))} /> : <SliderSkeleton />}
    </section>
  );
}

function DetailsSkeleton() {
  return (
    <div aria-hidden className="bg-white rounded-xl shadow-lg overflow-hidden animate-pulse">
      <div className="md:flex">
        <div className="md:w-1/2 h-80 bg-gray-200" />
        <div className="md:w-1/2 p-4">
          <div className="h-9 bg-gray-200 rounded w-3/4 mb-2" />
          <div className="h-5 bg-gray-200 rounded w-1/2 mb-4" />
          <div className="h-9 bg-gray-200 rounded w-32 mb-6" />
          <div className="h-5 bg-gray-200 rounded w-40 mb-6" />
          <div className="h-11 bg-gray-200 rounded mb-36 md:mb-0" />
        </div>
      </div>
    </div>
  );
}
