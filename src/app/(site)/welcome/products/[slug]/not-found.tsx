import Link from "next/link";

export default function ProductNotFound() {
  return (
    <div className="py-12">
      <h1 className="mb-3 text-3xl font-bold text-slate-900">Product not found</h1>
      <p className="mb-6">It may have been removed.</p>
      <Link href="/products" className="font-semibold text-[#156A98] underline">See all medicines</Link>
    </div>
  );
}
