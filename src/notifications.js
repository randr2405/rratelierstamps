import { getMessaging, getToken, isSupported } from "firebase/messaging";
import { ref, serverTimestamp, update } from "firebase/database";
import { app, db } from "./firebase";

export async function notificationsSupported() {
  try {
    return "Notification" in window && "serviceWorker" in navigator && (await isSupported());
  } catch {
    return false;
  }
}

export async function enableNotifications(uid) {
  const permission = await Notification.requestPermission();
  if (permission !== "granted") return "denied";
  const registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", {
    scope: "/firebase-cloud-messaging-push-scope",
  });
  const token = await getToken(getMessaging(app), {
    vapidKey: import.meta.env.VITE_FIREBASE_VAPID_KEY,
    serviceWorkerRegistration: registration,
  });
  if (!token) return "error";
  await update(ref(db, `tokens/${uid}`), { token, updatedAt: serverTimestamp() });
  return "enabled";
}