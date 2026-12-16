"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import ReorderNudge from "@/components/ReorderNudge";
import MyOffersBanner from "@/components/MyOffersBanner";
import SearchModal from "@/components/SearchModal";
import { reportBrokenImage } from "@/lib/report-broken-image";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { isExternalImage } from "@/lib/image-src";
import { useRouter } from "next/navigation";
import { LayoutGrid, Table, ShoppingCart, Minus, Plus, Check, X, Building2 } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useFavourites } from "@/contexts/FavouritesContext";
import ImageModal from "@/components/ui/ImageModal";
import { addToCartHref, openQuantityKeyboard } from "@/lib/quantity-keyboard";

interface Product {
  id: string;
  name: string;
  slug: string;
  category: string;
  sku: string;
  mrp: number;
  generic: { name: string } | null;
  brand: { name: string } | null;
  image: string;
  sellPrice: number;
  stock: number;
  availability: boolean;
}

type ViewMode = "card" | "table";

/** Reads ?company= and ?q= (from the search window) whenever the address changes */
function UrlFilters({ onChange }: { onChange: (company: string, q: string) => void }) {
  const sp = useSearchParams();
  const company = sp.get("company") ?? "";
  const q = sp.get("q") ?? "";
  useEffect(() => onChange(company, q), [company, q]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const PAGE_SIZE = 48;

export default function ProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [filtered, setFiltered] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [company, setCompany] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [viewMode, setViewMode] = useState<ViewMode>("card");
  const [isLoading, setIsLoading] = useState(true);
  const { addItem } = useCart();
  const { isFavourite, addFavourite, removeFavourite } = useFavourites();

  const [addingProductId, setAddingProductId] = useState<string | null>(null);
  const [tempQuantity, setTempQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  useEffect(() => {
    setIsLoading(true);
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        setProducts(data);
        setFiltered(data);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  }, []);

  useEffect(() => {
    const saved = localStorage.getItem("productViewMode") as ViewMode | null;
    if (saved && (saved === "card" || saved === "table")) {
      setViewMode(saved);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem("productViewMode", viewMode);
  }, [viewMode]);

  useEffect(() => {
    const lower = search.toLowerCase();
    setFiltered(
      products.filter(
        (p) =>
          (!company || p.brand?.name === company) &&
          (p.name.toLowerCase().includes(lower) ||
            p.generic?.name.toLowerCase().includes(lower) ||
            p.brand?.name.toLowerCase().includes(lower))
      )
    );
    setVisibleCount(PAGE_SIZE);
  }, [search, company, products]);

  const clearCompany = () => {
    setCompany("");
    const p = new URLSearchParams(window.location.search);
    p.delete("company");
    router.replace(`/products${p.toString() ? `?${p}` : ""}`);
  };

  // Thousands of products: render them in batches
  const visible = filtered.slice(0, visibleCount);

  const handleAddClick = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    setAddingProductId(product.id);
    setTempQuantity(1);
  };

  const handleConfirmAdd = (product: Product) => {
    addItem(product, tempQuantity);
    setAddingProductId(null);
  };

  const handleCancelAdd = () => {
    setAddingProductId(null);
  };

  const handleAddToCartNavigation = (product: Product, e: React.MouseEvent) => {
    e.stopPropagation();
    openQuantityKeyboard(); // must run inside the tap so the phone opens the number keypad
    router.push(addToCartHref(product.slug));
  };

  const calculateDiscount = (mrp: number, sellPrice: number) => {
    if (mrp <= 0) return 0;
    return Math.round(((mrp - sellPrice) / mrp) * 100);
  };

  const handleImageClick = (e: React.MouseEvent, imageUrl: string) => {
    e.stopPropagation();
    if (imageUrl && typeof imageUrl === "string" && imageUrl.trim() !== "") {
      setSelectedImage(imageUrl);
    }
  };

  const rowVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      transition: { delay: (i % PAGE_SIZE) * 0.03, duration: 0.3 },
    }),
  };

  // Skeleton components
  const SkeletonCard = () => (
    <div className="bg-white rounded-xl shadow-md overflow-hidden animate-pulse">
      <div className="h-48 w-full bg-gray-200" />
      <div className="p-4">
        <div className="h-6 bg-gray-200 rounded w-3/4 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-1/2 mb-3" />
        <div className="flex justify-between items-center mb-3">
          <div className="h-6 bg-gray-200 rounded w-20" />
          <div className="h-4 bg-gray-200 rounded w-16" />
        </div>
        <div className="flex gap-2">
          <div className="flex-1 h-10 bg-gray-200 rounded" />
          <div className="flex-1 h-10 bg-gray-200 rounded" />
        </div>
      </div>
    </div>
  );

  const SkeletonTableRow = () => (
    <tr className="animate-pulse">
      <td className="px-6 py-4"><div className="w-12 h-12 bg-gray-200 rounded" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-32" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-24" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-20" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-16" /></td>
      <td className="px-6 py-4"><div className="h-4 bg-gray-200 rounded w-12" /></td>
    </tr>
  );

  const SkeletonTableMobileRow = () => (
    <tr className="animate-pulse">
      <td className="px-4 py-4"><div className="w-12 h-12 bg-gray-200 rounded" /></td>
      <td className="px-4 py-4">
        <div className="space-y-2">
          <div className="h-4 bg-gray-200 rounded w-32" />
          <div className="h-3 bg-gray-200 rounded w-24" />
          <div className="h-3 bg-gray-200 rounded w-16" />
        </div>
      </td>
      <td className="px-4 py-4"><div className="h-8 w-8 bg-gray-200 rounded" /></td>
    </tr>
  );

  return (
    <>
      <Suspense fallback={null}>
        <UrlFilters
          onChange={(c, q) => {
            setCompany(c);
            setSearch(q);
          }}
        />
      </Suspense>
      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} initialCompany={company} initialQuery={search} />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8"
      >
        <MyOffersBanner className="mb-3" />
        <ReorderNudge className="mb-5" />
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <h1 className="text-3xl font-bold text-gray-800">Products</h1>
          <div className="flex items-center gap-3 justify-between">
            <input
              type="text"
              placeholder="Search & Filter products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-[#0F9D8F] focus:border-[#0F9D8F] outline-none text-black"
            />
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode("card")}
                className={`p-2 rounded-md transition ${viewMode === "card" ? "bg-white shadow text-[#0F9D8F]" : "text-gray-600"}`}
              >
                <LayoutGrid size={20} />
              </button>
              <button
                onClick={() => setViewMode("table")}
                className={`p-2 rounded-md transition ${viewMode === "table" ? "bg-white shadow text-[#0F9D8F]" : "text-gray-600"}`}
              >
                <Table size={20} />
              </button>
            </div>
          </div>
        </div>

        {company && (
          <div className="mb-5 -mt-2 flex flex-wrap items-center gap-2 text-sm">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0F9D8F]/10 py-1.5 pl-3 pr-1.5 font-medium text-[#0b7268]">
              <Building2 size={15} /> {company}
              <button onClick={clearCompany} className="rounded-full p-0.5 hover:bg-[#0F9D8F]/20" aria-label="Show all companies">
                <X size={15} />
              </button>
            </span>
            <span className="text-gray-500">{isLoading ? "" : `${filtered.length} product(s)`}</span>
            <button onClick={() => setSearchOpen(true)} className="text-[#156A98] underline">
              Change company
            </button>
          </div>
        )}

        {/* Products Display */}
        {viewMode === "card" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)
            ) : (
              <AnimatePresence>
                {visible.map((product, i) => {
                  const discount = calculateDiscount(product.mrp, product.sellPrice);
                  const isAdding = addingProductId === product.id;

                  return (
                    <motion.div
                      key={product.id}
                      custom={i}
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      exit={{ opacity: 0, scale: 0.9 }}
                      layout
                      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-lg transition cursor-pointer"
                      onClick={() => router.push(`/products/${product.slug}`)}
                    >
                      <div className="flex md:flex-col">
                        <div
                          className="relative h-40 w-1/3 md:w-full"
                          onClick={(e) => handleImageClick(e, product.image)}
                        >
                          <Image src={product.image} unoptimized={isExternalImage(product.image)} alt={product.name} fill className="object-cover" onError={() => reportBrokenImage(product.id)} />
                          {discount > 0 && (
                            <div className="absolute top-2 left-2 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full">
                              {discount}% OFF
                            </div>
                          )}
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              if (isFavourite(product.id)) {
                                removeFavourite(product.id);
                              } else {
                                addFavourite(product);
                              }
                            }}
                            className="absolute top-2 right-2 p-2 bg-white rounded-full shadow-md hover:scale-110 transition z-10"
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              fill={isFavourite(product.id) ? "currentColor" : "none"}
                              viewBox="0 0 24 24"
                              strokeWidth={1.5}
                              stroke="currentColor"
                              className={`w-5 h-5 ${isFavourite(product.id) ? 'text-red-500' : 'text-gray-600'}`}
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                              />
                            </svg>
                          </button>
                        </div>
                        <div className="p-4 md:pb-1">
                          <h3 className="font-semibold text-lg text-gray-800 line-clamp-1">
                            {product.name}
                          </h3>
                          {product.generic?.name && (
                            <p className="text-sm font-medium text-[#0F9D8F] mt-1 line-clamp-1">
                              {product.generic.name}
                            </p>
                          )}
                          {product.brand?.name && (
                            <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">{product.brand.name}</p>
                          )}
                          <span className={`text-sm ${product.availability ? 'text-green-600' : 'text-red-500'}`}>
                            {product.availability ? 'In Stock' : 'Out of Stock'}
                          </span>
                          <div className="flex items-center justify-between mt-3 md:mt-1">
                            <div className="flex items-center gap-2">
                              <span className="text-xl font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
                              {product.mrp > product.sellPrice && (
                                <span className="text-sm text-gray-400 line-through">৳{product.mrp}</span>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className="p-1 pb-2 md:px-4 md:pt-2 md:pb-3" onClick={(e) => e.stopPropagation()}>
                        <div className="flex gap-2">
                          {isAdding ? (
                            <div className="flex-1 flex items-center justify-between gap-1 bg-gray-100 rounded-lg">
                              <button
                                onClick={() => setTempQuantity(prev => Math.max(prev - 1, 1))}
                                className="p-2 text-gray-600 hover:text-[#0F9D8F]"
                                disabled={tempQuantity <= 1}
                              >
                                <Minus size={18} />
                              </button>
                              <span className="w-8 text-center text-black font-medium">{tempQuantity}</span>
                              <button
                                onClick={() => setTempQuantity(prev => prev + 1)}
                                className="p-2 text-gray-600 hover:text-[#0F9D8F]"
                              >
                                <Plus size={18} />
                              </button>
                              <button
                                onClick={() => handleConfirmAdd(product)}
                                className="p-2 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white rounded-r-lg hover:opacity-90 w-10"
                              >
                                <Check size={18} />
                              </button>
                              <button
                                onClick={handleCancelAdd}
                                className="p-2 text-gray-500 hover:text-gray-700"
                              >
                                ✕
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={(e) => handleAddToCartNavigation(product, e)}
                              className="flex-1 flex items-center justify-center gap-1 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white py-2 rounded-lg hover:opacity-90"
                            >
                              <ShoppingCart size={18} /> Add to Cart
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            )}
            {!isLoading && filtered.length === 0 && (
              <div className="col-span-full text-center py-12 text-gray-500">No products found.</div>
            )}
          </div>
        )}

        {viewMode === "table" && (
          <>
            {/* Desktop Table */}
            <div className="hidden md:block bg-white rounded-xl shadow overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Image</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Name</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Generic</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Brand</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Price</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Availability</th>
                    <th className="px-6 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonTableRow key={i} />)
                  ) : (
                    <AnimatePresence>
                      {visible.map((product, i) => {
                        const discount = calculateDiscount(product.mrp, product.sellPrice);
                        const isAdding = addingProductId === product.id;

                        return (
                          <motion.tr
                            key={product.id}
                            custom={i}
                            variants={rowVariants}
                            initial="hidden"
                            animate="visible"
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="hover:bg-gray-50 cursor-pointer"
                            onClick={() => router.push(`/products/${product.slug}`)}
                          >
                            {/* Image */}
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              <div
                                className="relative w-12 h-12 rounded cursor-zoom-in"
                                onClick={(e) => handleImageClick(e, product.image)}
                              >
                                <Image
                                  src={product.image} unoptimized={isExternalImage(product.image)}
                                  alt={product.name}
                                  fill
                                  className="object-cover rounded"
                                  onError={() => reportBrokenImage(product.id)}
                                />
                                {discount > 0 && (
                                  <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] px-1 rounded-full">
                                    {discount}%
                                  </span>
                                )}
                              </div>
                            </td>
                            {/* Name */}
                            <td className="px-6 py-4 text-sm font-medium text-gray-800">
                              <div className="flex items-center gap-2">
                                <span className="line-clamp-1">{product.name}</span>
                                {/* favourite icon */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    isFavourite(product.id) ? removeFavourite(product.id) : addFavourite(product);
                                  }}
                                  className="ml-auto"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill={isFavourite(product.id) ? "currentColor" : "none"}
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className={`w-5 h-5 ${isFavourite(product.id) ? 'text-red-500' : 'text-gray-400'}`}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </td>
                            {/* Generic */}
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {product.generic?.name || "—"}
                            </td>
                            {/* Brand */}
                            <td className="px-6 py-4 text-sm text-gray-500">
                              {product.brand?.name || "—"}
                            </td>
                            {/* Price */}
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
                                {product.mrp > product.sellPrice && (
                                  <span className="text-xs text-gray-400 line-through">৳{product.mrp}</span>
                                )}
                              </div>
                            </td>
                            {/* Availability */}
                            <td className="px-6 py-4 text-sm">
                              <span className={product.availability ? 'text-green-600' : 'text-red-500'}>
                                {product.availability ? 'In Stock' : 'Out of Stock'}
                              </span>
                            </td>
                            {/* Actions */}
                            <td className="px-6 py-4" onClick={(e) => e.stopPropagation()}>
                              {isAdding ? (
                                <div className="flex items-center gap-1 bg-gray-100 rounded-lg w-fit">
                                  <button
                                    onClick={() => setTempQuantity(prev => Math.max(prev - 1, 1))}
                                    className="p-1 text-gray-600 hover:text-[#0F9D8F]"
                                    disabled={tempQuantity <= 1}
                                  >
                                    <Minus size={16} />
                                  </button>
                                  <span className="w-8 text-center text-black font-medium">{tempQuantity}</span>
                                  <button
                                    onClick={() => setTempQuantity(prev => prev + 1)}
                                    className="p-1 text-gray-600 hover:text-[#0F9D8F]"
                                  >
                                    <Plus size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleConfirmAdd(product)}
                                    className="p-1 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white rounded-r-lg hover:opacity-90"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    onClick={handleCancelAdd}
                                    className="p-1 text-gray-500 hover:text-gray-700"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={(e) => handleAddToCartNavigation(product, e)}
                                  className="flex items-center gap-1 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white px-3 py-1.5 rounded-lg hover:opacity-90 text-sm"
                                >
                                  <ShoppingCart size={16} /> Add
                                </button>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </tbody>
              </table>
              {!isLoading && filtered.length === 0 && (
                <div className="text-center py-12 text-gray-500">No products found.</div>
              )}
            </div>

            {/* Mobile Table */}
            <div className="block md:hidden bg-white rounded-xl shadow overflow-hidden">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Image</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Product Info</th>
                    <th className="px-4 py-3 text-left text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {isLoading ? (
                    Array.from({ length: 5 }).map((_, i) => <SkeletonTableMobileRow key={i} />)
                  ) : (
                    <AnimatePresence>
                      {visible.map((product, i) => {
                        const discount = calculateDiscount(product.mrp, product.sellPrice);
                        const isAdding = addingProductId === product.id;

                        return (
                          <motion.tr
                            key={product.id}
                            custom={i}
                            variants={rowVariants}
                            initial="hidden"
                            animate="visible"
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="hover:bg-gray-50 cursor-pointer"
                            onClick={() => router.push(`/products/${product.slug}`)}
                          >
                            {/* Image */}
                            <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                              <div
                                className="relative w-12 h-12 rounded cursor-zoom-in"
                                onClick={(e) => handleImageClick(e, product.image)}
                              >
                                <Image
                                  src={product.image} unoptimized={isExternalImage(product.image)}
                                  alt={product.name}
                                  fill
                                  className="object-cover rounded"
                                  onError={() => reportBrokenImage(product.id)}
                                />
                                {discount > 0 && (
                                  <span className="absolute -top-1 -left-1 bg-red-500 text-white text-[10px] px-1 rounded-full">
                                    {discount}%
                                  </span>
                                )}
                              </div>
                            </td>
                            {/* Product Info */}
                            <td className="px-4 py-4">
                              <div className="space-y-1">
                                <div className="font-medium text-gray-800 text-sm line-clamp-1">{product.name}</div>
                                {product.generic?.name && (
                                  <div className="text-xs text-[#0F9D8F]">{product.generic.name}</div>
                                )}
                                {product.brand?.name && (
                                  <div className="text-xs text-gray-500">{product.brand.name}</div>
                                )}
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-[#0F9D8F]">৳{product.sellPrice}</span>
                                  {product.mrp > product.sellPrice && (
                                    <span className="text-xs text-gray-400 line-through">৳{product.mrp}</span>
                                  )}
                                </div>
                                <span className={`text-xs ${product.availability ? 'text-green-600' : 'text-red-500'}`}>
                                  {product.availability ? 'In Stock' : 'Out of Stock'}
                                </span>
                                {/* favourite icon */}
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    isFavourite(product.id) ? removeFavourite(product.id) : addFavourite(product);
                                  }}
                                  className="block mt-1"
                                >
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    fill={isFavourite(product.id) ? "currentColor" : "none"}
                                    viewBox="0 0 24 24"
                                    strokeWidth={1.5}
                                    stroke="currentColor"
                                    className={`w-4 h-4 ${isFavourite(product.id) ? 'text-red-500' : 'text-gray-400'}`}
                                  >
                                    <path
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                      d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                                    />
                                  </svg>
                                </button>
                              </div>
                            </td>
                            {/* Actions */}
                            <td className="px-4 py-4" onClick={(e) => e.stopPropagation()}>
                              {isAdding ? (
                                <div className="flex items-center gap-1 bg-gray-100 rounded-lg w-fit">
                                  <button
                                    onClick={() => setTempQuantity(prev => Math.max(prev - 1, 1))}
                                    className="p-1 text-gray-600 hover:text-[#0F9D8F]"
                                    disabled={tempQuantity <= 1}
                                  >
                                    <Minus size={16} />
                                  </button>
                                  <span className="w-8 text-center text-black font-medium">{tempQuantity}</span>
                                  <button
                                    onClick={() => setTempQuantity(prev => prev + 1)}
                                    className="p-1 text-gray-600 hover:text-[#0F9D8F]"
                                  >
                                    <Plus size={16} />
                                  </button>
                                  <button
                                    onClick={() => handleConfirmAdd(product)}
                                    className="p-1 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white rounded-r-lg hover:opacity-90"
                                  >
                                    <Check size={16} />
                                  </button>
                                  <button
                                    onClick={handleCancelAdd}
                                    className="p-1 text-gray-500 hover:text-gray-700"
                                  >
                                    <X size={16} />
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={(e) => handleAddToCartNavigation(product, e)}
                                  className="flex items-center gap-1 bg-gradient-to-r from-[#156A98] to-[#0F9D8F] text-white px-3 py-1.5 rounded-lg hover:opacity-90 text-sm"
                                >
                                  <ShoppingCart size={16} /> Add
                                </button>
                              )}
                            </td>
                          </motion.tr>
                        );
                      })}
                    </AnimatePresence>
                  )}
                </tbody>
              </table>
              {!isLoading && filtered.length === 0 && (
                <div className="text-center py-12 text-gray-500">No products found.</div>
              )}
            </div>
          </>
        )}

        {!isLoading && filtered.length > visibleCount && (
          <div className="mt-8 flex flex-col items-center gap-2">
            <button
              onClick={() => setVisibleCount((c) => c + PAGE_SIZE)}
              className="rounded-lg bg-[#0F9D8F] px-6 py-2.5 font-medium text-white hover:bg-[#0c8478]"
            >
              Load more products
            </button>
            <span className="text-sm text-gray-500">Showing {visible.length} of {filtered.length}</span>
          </div>
        )}
      </motion.div>

      {selectedImage && (
        <ImageModal
          isOpen={true}
          onClose={() => setSelectedImage(null)}
          imageUrl={selectedImage}
        />
      )}
    </>
  );
}
