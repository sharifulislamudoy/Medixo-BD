"use client";

import { useState } from "react";
import { reportBrokenImage } from "@/lib/report-broken-image";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import ImageModal from "@/components/ui/ImageModal";
import { rememberProduct } from "@/lib/open-product";
import { openQuantityKeyboard } from "@/lib/quantity-keyboard";

export interface ProductCardProps {
  product: {
    id: string;
    slug: string;
    name: string;
    image: string;
    mrp: number;
    sellPrice: number;
    generic?: { name: string } | null;
    brand?: { name: string } | null;
  };
}

export default function ProductCard({ product }: ProductCardProps) {
  const router = useRouter();
  const [showImageModal, setShowImageModal] = useState(false);
  const discount = product.mrp > product.sellPrice
    ? Math.round(((product.mrp - product.sellPrice) / product.mrp) * 100)
    : 0;

  const handleImageClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.image && typeof product.image === "string" && product.image.trim() !== "") {
      setShowImageModal(true);
    }
  };

  const handleAddToCart = () => {
    openQuantityKeyboard(); // must run inside the tap so the phone opens the number keypad
    rememberProduct(product, true);
    router.push(`/products/${product.slug}`);
  };

  return (
    <>
      <div className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition flex flex-col h-full">
        <Link href={`/products/${product.slug}`} className="block flex-1" onClick={() => rememberProduct(product)}>
          <div className="relative aspect-square w-full bg-white">
            <Image
              src={product.image} unoptimized={isExternalImage(product.image)}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 45vw, 224px"
              className="object-contain p-1 transition cursor-zoom-in"
              onClick={handleImageClick}
              onError={() => reportBrokenImage(product.id)}
            />
            {discount > 0 && (
              <div className="absolute top-1.5 left-1.5 bg-red-500 text-white text-[10px] md:text-xs px-1.5 md:px-2 py-0.5 md:py-1 rounded-full">
                {discount}% OFF
              </div>
            )}
          </div>
          <div className="p-2 pb-1.5 md:p-3 md:pb-2">
            <h3 className="text-[13px] leading-tight md:text-base md:leading-snug font-semibold text-gray-800 line-clamp-2 min-h-[2.5em] md:line-clamp-1 md:min-h-0">{product.name}</h3>
            {product.generic?.name && (
              <p className="text-xs md:text-sm font-medium text-[#0F9D8F] mt-0.5 line-clamp-1">
                {product.generic.name}
              </p>
            )}
            {product.brand?.name && (
              <p className="text-[11px] md:text-xs text-gray-500 mt-0.5 line-clamp-1">{product.brand.name}</p>
            )}
            <div className="flex flex-wrap items-baseline gap-x-1.5 mt-1">
              <span className="text-base md:text-lg font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
              {product.mrp > product.sellPrice && (
                <span className="text-xs text-gray-400 line-through">৳{product.mrp}</span>
              )}
            </div>
          </div>
        </Link>
        <div className="px-2 pb-2 md:px-3 md:pb-3">
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-1.5 md:py-2 rounded-lg hover:opacity-90 text-xs md:text-sm font-medium"
          >
            <ShoppingCart size={16} /> Add to Cart
          </button>
        </div>
      </div>

      {showImageModal && (
        <ImageModal
          isOpen={showImageModal}
          onClose={() => setShowImageModal(false)}
          imageUrl={product.image}
        />
      )}
    </>
  );
}
