"use client";

import { initializeApp, getApps } from "firebase/app";
import { getMessaging, getToken, onMessage, isSupported } from "firebase/messaging";
import { authFetch } from "@/lib/apiFetch";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

const requiredConfig = [
  firebaseConfig.apiKey,
  firebaseConfig.authDomain,
  firebaseConfig.projectId,
  firebaseConfig.messagingSenderId,
  firebaseConfig.appId,
  process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
];

// Module-level singleton so we only register once per page load
let registrationPromise: Promise<string | null> | null = null;

function hasFirebaseConfig(): boolean {
  return requiredConfig.every(Boolean);
}

/**
 * Pass Firebase config as query params so the service worker can
 * read them via new URL(self.location.href).searchParams
 */
function serviceWorkerUrl(): string {
  const params = new URLSearchParams();
  Object.entries(firebaseConfig).forEach(([key, value]) => {
    if (value) params.set(key, value);
  });
  return `/firebase-messaging-sw.js?${params.toString()}`;
}

/**
 * Register the service worker, get an FCM token, save it to the backend,
 * and wire up the foreground message handler.
 *
 * Safe to call multiple times — only runs once per page load.
 */
export async function registerFirebaseMessaging(): Promise<string | null> {
  if (registrationPromise) return registrationPromise;

  registrationPromise = (async () => {
    // Guard: SSR / no Notification API
    if (typeof window === "undefined" || !("Notification" in window)) return null;

    if (!hasFirebaseConfig()) {
      console.warn("Firebase web config is missing — browser notifications disabled.");
      return null;
    }

    // Guard: browser doesn't support FCM web push
    const supported = await isSupported().catch(() => false);
    if (!supported || !("serviceWorker" in navigator)) return null;

    // Ask the user for permission if not already granted
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return null;

    // Init Firebase app (only once)
    const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
    const messaging = getMessaging(app);

    // Register the service worker — must happen before getToken()
    // so FCM knows which SW to use for background messages
    const swRegistration = await navigator.serviceWorker.register(serviceWorkerUrl());

    // Wait for the SW to be fully active before calling getToken
    await navigator.serviceWorker.ready;

    // getToken returns the FCM registration token.
    // This is the value firebase-admin.messaging().send({ token }) needs.
    const token = await getToken(messaging, {
      vapidKey: process.env.NEXT_PUBLIC_FIREBASE_VAPID_KEY,
      serviceWorkerRegistration: swRegistration,
    });

    if (!token) {
      console.warn("FCM: getToken returned empty — check VAPID key and SW registration.");
      return null;
    }

    // Persist the token on the backend (stored in FcmToken collection)
    await authFetch("/fcm/token", {
      method: "POST",
      body: { token },
    }).catch((err) => {
      console.warn("FCM: failed to save token to backend:", err);
    });

    /**
     * FOREGROUND handler — fires when the user is actively on the site.
     * The service worker's onBackgroundMessage does NOT fire in this case.
     * We manually show a Notification so the popup still appears.
     */
    onMessage(messaging, (payload) => {
      const n = payload.notification;
      const data = payload.data ?? {};

      const title = n?.title ?? data.title ?? "New notification";
      const body = n?.body ?? data.body ?? "";
      const icon = (data.icon as string | undefined) ?? n?.icon ?? "/icon-192.png";
      const url = (data.link as string | undefined) ?? "/notifications";

      if (Notification.permission !== "granted") return;

      const notif = new Notification(title, { body, icon });

      // Clicking the foreground notification navigates to the link
      notif.onclick = () => {
        window.focus();
        window.location.href = url;
      };
    });

    return token;
  })().catch((err) => {
    console.error("registerFirebaseMessaging failed:", err);
    return null;
  }).finally(() => {
    // Allow re-registration on next call (e.g. after logout/login)
    registrationPromise = null;
  });

  return registrationPromise;
}