"use client";

import { useState } from "react";
import { reportBrokenImage } from "@/lib/report-broken-image";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingCart } from "lucide-react";
import ImageModal from "@/components/ui/ImageModal";
import { addToCartHref, openQuantityKeyboard } from "@/lib/quantity-keyboard";

interface ProductCardProps {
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
    router.push(addToCartHref(product.slug));
  };

  return (
    <>
      <div className="group bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition flex flex-col h-full">
        <Link href={`/products/${product.slug}`} className="block flex-1">
          <div className="relative h-40 w-full">
            <Image
              src={product.image} unoptimized={isExternalImage(product.image)}
              alt={product.name}
              fill
              className="object-cover group-hover:scale-105 transition cursor-zoom-in"
              onClick={handleImageClick}
              onError={() => reportBrokenImage(product.id)}
            />
            {discount > 0 && (
              <div className="absolute top-2 left-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">
                {discount}% OFF
              </div>
            )}
          </div>
          <div className="p-3 pb-2">
            <h3 className="font-semibold text-gray-800 line-clamp-1">{product.name}</h3>
            {product.generic?.name && (
              <p className="text-sm font-medium text-[#0F9D8F] mt-1 line-clamp-1">
                {product.generic.name}
              </p>
            )}
            {product.brand?.name && (
              <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{product.brand.name}</p>
            )}
            <div className="flex items-center gap-2 mt-2">
              <span className="text-lg font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
              {product.mrp > product.sellPrice && (
                <span className="text-xs text-gray-400 line-through">৳{product.mrp}</span>
              )}
            </div>
          </div>
        </Link>
        <div className="px-3 pb-3">
          <button
            type="button"
            onClick={handleAddToCart}
            className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-2 rounded-lg hover:opacity-90 text-sm font-medium"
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
