"use client";
// Search window: pick a company (type to find it) and / or type a product name, side by side.
// It covers the whole page below the navbar (the navbar stays visible).
// With a company chosen, only that company's products are shown, so the customer finds things faster.
import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, ChevronDown, Search, X } from "lucide-react";

type Brand = { id: string; name: string; count: number };
type P = { id: string; slug: string; name: string; brand?: { name: string } | null; generic?: { name: string } | null };

let brandCache: Promise<Brand[]> | null = null;
let productCache: Promise<P[]> | null = null;
const loadBrands = () => (brandCache ??= fetch("/api/public/brands").then((r) => (r.ok ? r.json() : [])).catch(() => ((brandCache = null), [])));
const loadProducts = () =>
  (productCache ??= fetch("/api/products")
    .then((r) => (r.ok ? r.json() : []))
    .then((d) => (Array.isArray(d) ? d.map((p: P) => ({ id: p.id, slug: p.slug, name: p.name, brand: p.brand, generic: p.generic })) : []))
    .catch(() => ((productCache = null), [])));

export default function SearchModal({ open, onClose, initialCompany = "", initialQuery = "" }: { open: boolean; onClose: () => void; initialCompany?: string; initialQuery?: string }) {
  const router = useRouter();
  const [brands, setBrands] = useState<Brand[]>([]);
  const [products, setProducts] = useState<P[]>([]);
  const [company, setCompany] = useState(initialCompany);
  const [companyText, setCompanyText] = useState("");
  const [listOpen, setListOpen] = useState(false);
  const [q, setQ] = useState(initialQuery);
  const nameRef = useRef<HTMLInputElement>(null);
  const [top, setTop] = useState(0);

  useEffect(() => {
    if (!open) return;
    setCompany(initialCompany);
    setQ(initialQuery);
    setCompanyText("");
    setListOpen(false);
    // start right under the navbar (its height changes between phone and desktop)
    setTop(Math.max(0, document.querySelector("nav")?.getBoundingClientRect().bottom ?? 0));
    loadBrands().then(setBrands);
    loadProducts().then(setProducts);
    const t = setTimeout(() => nameRef.current?.focus(), 150);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    document.body.style.overflow = "hidden";
    return () => {
      clearTimeout(t);
      window.removeEventListener("keydown", esc);
      document.body.style.overflow = "";
    };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  // companies whose name matches what is typed come first
  const shownBrands = useMemo(() => {
    const t = companyText.trim().toLowerCase();
    if (!t) return brands;
    const starts = brands.filter((b) => b.name.toLowerCase().startsWith(t));
    const has = brands.filter((b) => !b.name.toLowerCase().startsWith(t) && b.name.toLowerCase().includes(t));
    return [...starts, ...has];
  }, [brands, companyText]);

  const suggestions = useMemo(() => {
    const t = q.trim().toLowerCase();
    let list = company ? products.filter((p) => p.brand?.name === company) : products;
    if (t) list = list.filter((p) => p.name.toLowerCase().includes(t) || p.generic?.name.toLowerCase().includes(t));
    else if (!company) return [];
    return list.slice(0, 30);
  }, [products, q, company]);

  const go = () => {
    const p = new URLSearchParams();
    if (company) p.set("company", company);
    if (q.trim()) p.set("q", q.trim());
    onClose();
    router.push(`/products${p.toString() ? `?${p}` : ""}`);
  };

  const pickCompany = (name: string) => {
    setCompany(name);
    setCompanyText("");
    setListOpen(false);
    setTimeout(() => nameRef.current?.focus(), 50);
  };

  const popular = [...brands].sort((a, b) => b.count - a.count).slice(0, 24);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -12 }}
          transition={{ duration: 0.18 }}
          style={{ top }}
          className="fixed inset-x-0 bottom-0 z-40 overflow-y-auto border-t border-gray-100 bg-white pb-24 md:pb-10"
        >
          <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800">Search medicines</h2>
              <button onClick={onClose} className="flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-gray-500 hover:bg-gray-100" aria-label="Close search">
                <X className="h-5 w-5" /> <span className="hidden sm:inline">Close</span>
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                go();
              }}
            >
              <div className="grid grid-cols-2 items-end gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto] sm:gap-3">
                {/* Company */}
                <div className="relative">
                  <label className="mb-1 block text-sm font-medium text-gray-700">Company</label>
                  <div className="relative">
                    <Building2 className="absolute left-2.5 top-3 h-5 w-5 text-gray-400 sm:left-3" />
                    <input
                      value={listOpen ? companyText : company}
                      onFocus={() => setListOpen(true)}
                      onChange={(e) => {
                        setCompanyText(e.target.value);
                        setListOpen(true);
                      }}
                      placeholder="All companies"
                      className={`w-full truncate rounded-xl border py-2.5 pl-9 pr-8 text-black sm:pl-10 sm:pr-10 outline-none focus:border-[#0F9D8F] focus:ring-2 focus:ring-[#0F9D8F]/40 ${company ? "border-[#0F9D8F] bg-[#0F9D8F]/5" : "border-gray-200"}`}
                    />
                    {company ? (
                      <button type="button" onClick={() => pickCompany("")} className="absolute right-3 top-3 text-gray-400 hover:text-gray-700" aria-label="Clear company">
                        <X className="h-5 w-5" />
                      </button>
                    ) : (
                      <ChevronDown className="pointer-events-none absolute right-3 top-3 h-5 w-5 text-gray-400" />
                    )}
                  </div>
                  {listOpen && (
                    <>
                      <div className="fixed inset-0 z-0" onClick={() => setListOpen(false)} />
                      <div className="absolute z-10 mt-1 max-h-72 w-[calc(200%+0.5rem)] overflow-y-auto sm:w-full rounded-xl border bg-white py-1 shadow-xl">
                        <button type="button" onClick={() => pickCompany("")} className="block w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-50">
                          All companies
                        </button>
                        {shownBrands.map((b) => (
                          <button
                            type="button"
                            key={b.id}
                            onClick={() => pickCompany(b.name)}
                            className={`flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-[#0F9D8F]/5 ${b.name === company ? "font-semibold text-[#0F9D8F]" : "text-gray-800"}`}
                          >
                            <span>{b.name}</span>
                            <span className="text-xs text-gray-400">{b.count}</span>
                          </button>
                        ))}
                        {shownBrands.length === 0 && <p className="px-4 py-2 text-sm text-gray-500">No company matches.</p>}
                      </div>
                    </>
                  )}
                </div>

                {/* Product name */}
                <div onFocus={() => setListOpen(false)}>
                  <label className="mb-1 block text-sm font-medium text-gray-700">Product name</label>
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                    <input
                      ref={nameRef}
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder={company ? "Search in this company" : "e.g. Napa"}
                      className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-2 text-black sm:pl-10 sm:pr-3 outline-none focus:border-[#0F9D8F] focus:ring-2 focus:ring-[#0F9D8F]/40"
                    />
                  </div>
                </div>

                <button type="submit" className="col-span-2 rounded-xl bg-gradient-to-r sm:col-span-1 from-[#156A98] to-[#0F9D8F] px-6 py-2.5 font-medium text-white shadow-md active:scale-[0.99]">
                  {company ? `Show ${company}` : "Search"}
                </button>
              </div>
            </form>

            {suggestions.length > 0 ? (
              <div className="mt-6">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">{company ? `${company} products` : "Products"}</p>
                <div className="grid gap-1 sm:grid-cols-2">
                  {suggestions.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        onClose();
                        router.push(`/products/${p.slug}`);
                      }}
                      className="flex w-full items-center justify-between gap-3 rounded-lg border border-transparent px-3 py-2.5 text-left hover:border-gray-100 hover:bg-gray-50"
                    >
                      <span className="text-gray-800">
                        {p.name}
                        {p.generic?.name && <span className="block text-xs text-gray-400">{p.generic.name}</span>}
                      </span>
                      <span className="shrink-0 text-xs text-gray-400">{p.brand?.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              !q.trim() &&
              !company &&
              popular.length > 0 && (
                <div className="mt-6">
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Companies</p>
                  <div className="flex flex-wrap gap-2">
                    {popular.map((b) => (
                      <button key={b.id} type="button" onClick={() => pickCompany(b.name)} className="rounded-full border border-gray-200 px-3 py-1.5 text-sm text-gray-700 hover:border-[#0F9D8F] hover:text-[#0F9D8F]">
                        {b.name} <span className="text-xs text-gray-400">{b.count}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )
            )}
            {q.trim() && suggestions.length === 0 && products.length > 0 && (
              <p className="mt-6 text-center text-sm text-gray-500">No product matches “{q.trim()}”{company ? ` in ${company}` : ""}.</p>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
