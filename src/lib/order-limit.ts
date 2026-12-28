// The most boxes of a product one shop can order for one delivery. The server decides (checkout preview and the
// order itself); the pages only help the shop stay within it.
export type LimitRow = {
  productId: string;
  name: string;
  limit: number;
  /** boxes in this shop's other orders for the same delivery */
  already: number;
  /** what this order can still have */
  allowed: number;
};

export const limitNote = (limit: number) => `Maximum ${limit} per delivery`;

/** The limits of the bag's products now; empty when they could not be loaded (the server still checks the order) */
export const loadLimits = (items: { id: string; quantity: number }[], signal?: AbortSignal): Promise<LimitRow[]> =>
  fetch("/api/me/checkout/preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ items: items.map((i) => ({ id: i.id, quantity: i.quantity })) }),
    signal,
  })
    .then((r) => (r.ok ? r.json() : null))
    .then((d) => d?.limits ?? [])
    .catch(() => []);
