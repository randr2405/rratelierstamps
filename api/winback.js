import { DAY, authorized, db, loadAll, push } from "./_lib.js";

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: "Unauthorized" });

  const { customers, tokens } = await loadAll();
  const now = Date.now();
  let sent = 0;

  for (const [uid, c] of Object.entries(customers)) {
    const t = tokens[uid];
    if (!t || !t.token) continue;

    const lastActivity = c.lastStampAt || c.createdAt || 0;
    if (!lastActivity || now - lastActivity < 30 * DAY) continue;
    if (t.lastWinbackAt && now - t.lastWinbackAt < 30 * DAY) continue;

    const ok = await push(
      uid,
      t.token,
      "R&R Atelier",
      "We miss you! Book your next set and keep your stamps growing."
    );
    if (ok) {
      await db.ref(`tokens/${uid}/lastWinbackAt`).set(now);
      sent++;
    }
  }

  res.status(200).json({ sent });
}