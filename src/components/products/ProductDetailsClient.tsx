"use client";

import { useEffect, useState } from "react";
import { reportBrokenImage } from "@/lib/report-broken-image";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import AddToCartButton from "@/components/products/AddToCartButton";
import FavouriteButton from "@/components/products/FavouriteButton";
import { quantityFocused } from "@/lib/open-product";
import { releaseQuantityKeyboard } from "@/lib/quantity-keyboard";

/** The optional fields are missing for a moment when the page opens from a product card */
export interface ProductDetails {
  id: string;
  name: string;
  slug: string;
  category?: string;
  image: string;
  mrp: number;
  sellPrice: number;
  availability?: boolean;
  /** most boxes one shop can order for one delivery */
  orderLimit?: number;
  generic?: { name: string } | null;
  brand?: { name: string } | null;
}

interface Props {
  product: ProductDetails;
  /** opened with an "Add to Cart" button: put the cursor in the quantity box */
  focusOnOpen: boolean;
}

export default function ProductDetailsClient({ product, focusOnOpen }: Props) {
  const [isMobile, setIsMobile] = useState(false);
  const [focusQuantity, setFocusQuantity] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    if (focusOnOpen) {
      setFocusQuantity(true);
      quantityFocused();
    } else {
      releaseQuantityKeyboard();
    }
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const discount = product.mrp > product.sellPrice
    ? Math.round(((product.mrp - product.sellPrice) / product.mrp) * 100)
    : 0;

  return (
    <>
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="md:flex">
          <div className="md:w-1/2 relative h-80 md:h-auto">
            <Image
              src={product.image} unoptimized={isExternalImage(product.image)}
              alt={product.name}
              fill
              sizes="(max-width: 768px) 100vw, 640px"
              className="object-contain p-4"
              onError={() => reportBrokenImage(product.id)}
              priority
            />
            {discount > 0 && (
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                {discount}% OFF
              </div>
            )}
            <div className="absolute top-4 right-4 z-10">
              <FavouriteButton product={product} />
            </div>
          </div>

          <div className="md:w-1/2 p-4">
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{product.name}</h1>
            <p className="text-gray-600 mb-4">
              {product.generic?.name} {product.brand?.name && `by ${product.brand.name}`}
            </p>
            <div className="flex items-center gap-4 mb-6">
              <span className="text-3xl font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
              {product.mrp > product.sellPrice && (
                <span className="text-xl text-gray-400 line-through">৳{product.mrp}</span>
              )}
            </div>
            <div className="space-y-3 mb-6">
              <p><span className="font-medium text-black">Category:</span> <span className="font-medium text-gray-500">{product.category?.replace(/_/g, ' ')}</span></p>
              {/* "In stock" is not shown: we supply on order. Only say so when it cannot be ordered now. */}
              {product.availability === false && <p className="font-medium text-red-500">Not available right now</p>}
            </div>
            <div className={isMobile ? "hidden" : "block"}>
              <AddToCartButton product={product} autoFocusQuantity={focusQuantity && !isMobile} />
            </div>
            {/* extra space on phones so the add-to-cart bar and bottom menu do not cover the page */}
            <div className="mb-36 md:mb-0" />
          </div>
        </div>
      </div>

      {isMobile && (
        <div className="fixed bottom-16 left-0 right-0 bg-white border-t border-gray-200 p-4 shadow-lg z-40 md:hidden">
          <AddToCartButton product={product} sticky autoFocusQuantity={focusQuantity} />
        </div>
      )}
    </>
  );
}
