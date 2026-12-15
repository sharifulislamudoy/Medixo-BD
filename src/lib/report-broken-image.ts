// When a product photo fails to load in the browser, tell the server once per visit.
// The server loads the link itself and marks the product, so the admin sees it under Admin > Images.
const sent = new Set<string>();

export function reportBrokenImage(productId: string | undefined) {
  if (!productId || typeof window === "undefined" || sent.has(productId)) return;
  sent.add(productId);
  fetch(`/api/public/product-images/${productId}/broken`, { method: "POST", keepalive: true }).catch(() => {});
}
