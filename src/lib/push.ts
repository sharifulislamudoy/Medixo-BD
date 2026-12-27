"use client";
// Phone notifications (Web Push) for offers and notices.
// The phone asks once; after that every visit quietly renews the subscription with the backend.

export type PushState =
  | "on"
  /** not asked yet */
  | "off"
  /** the customer said no: only the browser's own settings can change it */
  | "blocked"
  /** iPhone: works only after Add to Home Screen */
  | "install-first"
  | "unsupported";

const supported = () => "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

export function pushState(): PushState {
  if (!supported()) return /iPad|iPhone|iPod/.test(navigator.userAgent) ? "install-first" : "unsupported";
  if (Notification.permission === "granted") return "on";
  return Notification.permission === "denied" ? "blocked" : "off";
}

function keyBytes(key: string) {
  const text = atob(key.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((key.length + 3) % 4));
  return Uint8Array.from(text, (c) => c.charCodeAt(0));
}
const sameKey = (a: ArrayBuffer | null, b: Uint8Array) => {
  if (!a || a.byteLength !== b.length) return false;
  const x = new Uint8Array(a);
  return b.every((v, i) => v === x[i]);
};

/** Subscribe this phone (permission already given) and tell the backend whose it is. Throws when it fails. */
export async function subscribePush() {
  const r = await fetch("/api/push/key", { cache: "no-store" });
  if (!r.ok) throw new Error("push key " + r.status);
  const key = keyBytes((await r.json()).publicKey);
  await navigator.serviceWorker.register("/sw.js");
  const { pushManager } = await navigator.serviceWorker.ready;
  let sub = await pushManager.getSubscription();
  // made with an older server key: it would never receive anything
  if (sub && !sameKey(sub.options.applicationServerKey, key)) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const saved = await fetch("/api/push/subscribe", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sub) });
  if (!saved.ok) throw new Error("push subscribe " + saved.status);
}

/** Ask the customer (must run from a tap), then subscribe. */
export async function turnOnPush(): Promise<PushState> {
  if ((await Notification.requestPermission()) === "granted") await subscribePush();
  return pushState();
}

/** Signing out: this phone must not get the next offers of that shop. Never throws, waits at most 2 s. */
export async function dropPush() {
  if (!supported()) return;
  const drop = async () => {
    const reg = await navigator.serviceWorker.getRegistration();
    await (await reg?.pushManager.getSubscription())?.unsubscribe();
  };
  await Promise.race([drop().catch(() => {}), new Promise((r) => setTimeout(r, 2000))]);
}
