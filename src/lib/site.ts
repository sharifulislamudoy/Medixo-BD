// What the public pages (the ones Google shows) say about the site itself
export const SITE_URL = "https://medixo-bd.vercel.app";
/** The Facebook page. Empty = no Facebook link is shown anywhere. */
export const FACEBOOK_URL: string = "";

/** For <script type="application/ld+json">: what a page is about, in the form search engines read */
export const jsonLd = (data: object) => ({ __html: JSON.stringify(data).replace(/</g, "\\u003c") });

export const breadcrumbs = (...trail: [name: string, path: string][]) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: SITE_URL + path })),
});
