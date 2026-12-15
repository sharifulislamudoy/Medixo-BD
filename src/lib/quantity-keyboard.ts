// Opens the phone's number keypad from the "Add to Cart" tap, and keeps it open while the
// product details page loads, so the quantity box there can take the focus.
// iPhone (Safari) only shows the keyboard when an input is focused inside the tap itself,
// so a hidden helper input is focused first and the real quantity box takes over later.

const PRIMER_ID = "qty-keyboard-primer";

export function openQuantityKeyboard() {
  if (typeof document === "undefined") return;
  let el = document.getElementById(PRIMER_ID) as HTMLInputElement | null;
  if (!el) {
    el = document.createElement("input");
    el.id = PRIMER_ID;
    el.type = "text";
    el.inputMode = "numeric";
    el.setAttribute("aria-hidden", "true");
    el.tabIndex = -1;
    // on screen (so the browser agrees to focus it) but invisible and not clickable
    Object.assign(el.style, {
      position: "fixed", bottom: "0", left: "0", width: "1px", height: "1px",
      opacity: "0", pointerEvents: "none", fontSize: "16px", border: "0", padding: "0",
    });
    document.body.appendChild(el);
  }
  el.focus({ preventScroll: true });
  // safety net: never leave it behind if the details page doesn't pick it up
  window.setTimeout(releaseQuantityKeyboard, 8000);
}

export function releaseQuantityKeyboard() {
  if (typeof document === "undefined") return;
  document.getElementById(PRIMER_ID)?.remove();
}

/** "/products/abc?add=1" — the details page focuses the quantity box when it sees add=1 */
export const addToCartHref = (slug: string) => `/products/${slug}?add=1`;
