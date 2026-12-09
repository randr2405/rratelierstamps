import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { getMessaging } from "firebase-admin/messaging";

if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)),
    databaseURL: process.env.FIREBASE_DATABASE_URL,
  });
}

export const db = getDatabase();
export const DAY = 86400000;

export function authorized(req) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && req.headers.authorization === `Bearer ${secret}`;
}

export async function loadAll() {
  const [c, t] = await Promise.all([db.ref("customers").get(), db.ref("tokens").get()]);
  return { customers: c.val() || {}, tokens: t.val() || {} };
}

export async function push(uid, token, title, body) {
  try {
    await getMessaging().send({
      token,
      notification: { title, body },
      webpush: {
        fcmOptions: { link: "/" },
        notification: { icon: "/pwa-192.png" },
      },
    });
    return true;
  } catch (err) {
    if (
      err.code === "messaging/registration-token-not-registered" ||
      err.code === "messaging/invalid-registration-token"
    ) {
      await db.ref(`tokens/${uid}/token`).remove();
    }
    return false;
  }
}