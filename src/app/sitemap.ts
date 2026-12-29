import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { readSlugs } from "@/lib/public-api";
import { SITE_URL } from "@/lib/site";

const PAGES = ["", "/products", "/about", "/how-to-order", "/coverage-area", "/contact", "/privacy-policy", "/login", "/register/customer"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection(); // read when asked for, not while building
  const slugs = await readSlugs();
  return [...PAGES, ...slugs.map((slug) => "/products/" + encodeURIComponent(slug))].map((path) => ({ url: SITE_URL + path }));
}
