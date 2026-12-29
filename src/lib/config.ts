export const role = "SHOP_OWNER";
export const cookieName = "medixo_shop_owner";
/** which browser this is, kept for a year after the first sign-in (src/app/api/[...path]/route.ts) */
export const deviceCookie = "medixo_device";
// The API's address. On Vercel an address of the machine itself can never work, so a missing or local
// BACKEND_URL there means the live API: a wrong setting must not take the shop down.
const LIVE = "https://medixo-api.vercel.app";
const configured = (process.env.BACKEND_URL || "").trim().replace(/\/+$/, "");
const isUrl = /^https?:\/\/\S+$/.test(configured);
const isLocal = /^https?:\/\/(localhost|127\.|0\.0\.0\.0|\[::1\])/i.test(configured);
export const backend = process.env.VERCEL
  ? isUrl && !isLocal ? configured : LIVE
  : isUrl ? configured : "http://127.0.0.1:4000";
