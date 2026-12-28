// This browser is no longer signed in: clear its cookie and show the sign-in page with the reason.
import { dropPush } from "./push";

let ending = false;

/** Pages that work without signing in */
const PUBLIC = ["/login", "/register/customer"];

/** After any 401 from our API. `message` is what the server said (another device signed in, or not). */
export async function endSession(message?: string) {
  if (ending || PUBLIC.includes(location.pathname)) return;
  ending = true;
  const query = new URLSearchParams({ reason: message === "SIGNED_IN_ELSEWHERE" ? "other-device" : "signed-out" });
  // come back to this page after signing in
  if (location.pathname !== "/") query.set("next", location.pathname + location.search);
  await dropPush();
  await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
  location.replace("/login?" + query);
}
