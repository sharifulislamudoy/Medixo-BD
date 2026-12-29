export const role = "SHOP_OWNER";
export const cookieName = "medixo_shop_owner";
/** which browser this is, kept for a year after the first sign-in (src/app/api/[...path]/route.ts) */
export const deviceCookie = "medixo_device";
// A missing or unusable BACKEND_URL must not take the shop down: on Vercel the live API is used then.
const configured = (process.env.BACKEND_URL || "").trim().replace(/\/+$/, "");
export const backend = /^https?:\/\/\S+$/.test(configured)
  ? configured
  : process.env.VERCEL ? "https://medixo-api.vercel.app" : "http://127.0.0.1:4000";
