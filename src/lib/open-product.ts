// A tapped product card already knows the name, photo and price. It leaves them here, so the details page
// shows the product at once and reads the rest (category, availability, today's price) from the server.
import type { ProductDetails } from "@/components/products/ProductDetailsClient";

let tapped: { product: ProductDetails; focusQuantity: boolean } | null = null;

/** focusQuantity: came from an "Add to Cart" button, so the cursor goes to the quantity box */
export function rememberProduct(product: ProductDetails, focusQuantity = false) {
  tapped = { product, focusQuantity };
}

export const tappedProduct = (slug: string) => (tapped?.product.slug === slug ? tapped : null);

/** The cursor goes to the quantity box once, not again when coming back to the page */
export function quantityFocused() {
  if (tapped) tapped.focusQuantity = false;
}
