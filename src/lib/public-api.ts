import "server-only";
// Data anyone may read (Medixo-API src/public). It has no prices. Answers are kept on the server for a while,
// because these pages rarely change and search engines read thousands of them.
import { backend } from "./config";

export type PublicProduct = { name: string; slug: string; image: string; category: string; generic: string | null; brand: string | null };
type List = { page: number; pages: number; total: number; products: PublicProduct[] };
type One = { product: PublicProduct; sameGeneric: PublicProduct[]; sameBrand: PublicProduct[] };
type Company = { name: string; address: string; phone: string; email: string; deliveryCodes: { code: string; areas: string[] }[] };

const HOUR = 3600;
/** null = there is no such thing (404). Any other problem throws, so a mistake is never saved as a page. */
async function read<T>(path: string, seconds: number): Promise<T | null> {
  const r = await fetch(`${backend}/api/public/${path}`, { next: { revalidate: seconds } });
  if (r.status === 404) return null;
  if (!r.ok) throw new Error(`public/${path}: ${r.status}`);
  return r.json();
}
async function must<T>(path: string, seconds: number): Promise<T> {
  const data = await read<T>(path, seconds);
  if (data === null) throw new Error(`public/${path}: 404`);
  return data;
}

export const readList = (page: number) => must<List>(`products?page=${page}`, 24 * HOUR);
export const readSlugs = () => must<string[]>("product-slugs", 24 * HOUR);
export const readProduct = (slug: string) => read<One>(`products/${encodeURIComponent(slug)}`, 24 * HOUR);
export const readCompany = () => must<Company>("company", HOUR);
