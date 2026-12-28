// Medixo service worker: shows offers and notices on the phone, also when the site is closed.
// It does not cache anything: prices and orders must always be live from the server.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// Sent by the backend (src/lib/push.ts): { id, title, body, link, imageUrl }
self.addEventListener("push", (event) => {
  let m = {};
  try {
    m = event.data.json();
  } catch {
    /* show the plain message below */
  }
  event.waitUntil(
    Promise.all([
      // the phone requires a visible notification for every push
      self.registration.showNotification(m.title || "Medixo", {
        body: m.body || "You have a new message.",
        icon: "/icons/icon-192.png",
        badge: "/icons/icon-192.png",
        image: m.imageUrl || undefined,
        tag: m.id,
        data: { link: m.link || "/" },
      }),
      // open pages reload their bell at once
      self.clients.matchAll({ type: "window" }).then((tabs) => tabs.forEach((t) => t.postMessage("notification"))),
    ]),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.link || "/", self.location.origin);
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(async (tabs) => {
      const tab = url.origin === self.location.origin && tabs[0];
      if (tab) {
        await tab.focus();
        try {
          return await tab.navigate(url.href);
        } catch {
          /* a tab this worker does not control yet: open a new one */
        }
      }
      return self.clients.openWindow(url.href);
    }),
  );
});

// Chrome offers to install the site only when this listener exists. Nothing is cached.
self.addEventListener("fetch", () => {
  // the browser fetches from the network as usual
});
