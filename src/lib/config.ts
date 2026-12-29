export const role = "SHOP_OWNER";
export const cookieName = "medixo_shop_owner";
/** which browser this is, kept for a year after the first sign-in (src/app/api/[...path]/route.ts) */
export const deviceCookie = "medixo_device";
export const backend = process.env.BACKEND_URL || "http://127.0.0.1:4000";
