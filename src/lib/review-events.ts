// Browser events between the bell and the review popup (both live in the layout).
export const OPEN_REVIEW = "medixo:open-review";
export const REVIEWED = "medixo:reviewed";
export type OpenReviewDetail = { orderId: string; invoiceNo?: string | null };
export type ReviewedDetail = { orderId: string; rating: number };

export function openReview(detail: OpenReviewDetail) {
  window.dispatchEvent(new CustomEvent<OpenReviewDetail>(OPEN_REVIEW, { detail }));
}
