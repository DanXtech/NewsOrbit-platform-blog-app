importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.14.1/firebase-messaging-compat.js");

// Firebase config is injected as query params from serviceWorkerUrl() in firebaseMessaging.ts
const config = Object.fromEntries(new URL(self.location.href).searchParams.entries());

firebase.initializeApp(config);

const messaging = firebase.messaging();

/**
 * BACKGROUND handler — fires when:
 *   • The browser tab is closed
 *   • The tab is open but in a different tab / minimised
 *   • The page is not in the foreground
 *
 * When the tab IS in the foreground, onMessage() in firebaseMessaging.ts
 * handles it and calls new Notification() directly.
 *
 * NOTE: Firebase automatically shows a notification when the FCM payload
 * contains a `notification` block AND the app is in the background.
 * We override that here with onBackgroundMessage so we can control the
 * icon and click URL via payload.data (the flat string map from buildMessage).
 */
messaging.onBackgroundMessage((payload) => {
  // Prevent the browser's default FCM notification so we show our own
  const notification = payload.notification || {};
  const data = payload.data || {};

  const title = notification.title || data.title || "New notification";
  const body = notification.body || data.body || "";
  const icon = data.icon || notification.icon || "/icon-192.png";
  const url = data.link || "/notifications";

  self.registration.showNotification(title, {
    body,
    icon,
    badge: "/icon-192.png",
    data: { url },
    // Keep the popup visible until the user clicks or dismisses it
    requireInteraction: true,
    // "View" action button on the notification popup
    actions: [{ action: "open", title: "View" }],
  });
});

/**
 * CLICK handler — fires when the user clicks the notification popup or
 * the "View" action button.
 * Opens the target URL in an existing tab if possible, or a new tab.
 */
self.addEventListener("notificationclick", (event) => {
  event.notification.close();

  // Both the notification body click and the "open" action go to the same URL
  const url = new URL(
    event.notification.data?.url || "/notifications",
    self.location.origin
  ).href;

  event.waitUntil(
    clients
      .matchAll({ type: "window", includeUncontrolled: true })
      .then((clientList) => {
        // Re-focus an already-open tab at the same URL
        for (const client of clientList) {
          if (client.url === url && "focus" in client) return client.focus();
        }
        // No matching tab — open a new one
        if (clients.openWindow) return clients.openWindow(url);
      })
  );
});