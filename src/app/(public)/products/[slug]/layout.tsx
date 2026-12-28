import ProductView from "@/components/products/ProductView";

// The product is shown by this layout, not by the page, on purpose. Next.js fetches the layout (with loading.tsx)
// in advance for every product card on screen, so a tap opens the product at once instead of waiting for the
// server. No data is read here: ProductView does that in the browser.
export default async function ProductLayout({ params, children }: { params: Promise<{ slug: string }>; children: React.ReactNode }) {
  const slug = decodeURIComponent((await params).slug);
  return (
    <>
      <ProductView key={slug} slug={slug} />
      {children}
    </>
  );
}
