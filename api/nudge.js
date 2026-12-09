import { authorized, loadAll, push } from "./_lib.js";

export default async function handler(req, res) {
  if (!authorized(req)) return res.status(401).json({ error: "Unauthorized" });

  const { customers, tokens } = await loadAll();
  let sent = 0;

  for (const [uid, c] of Object.entries(customers)) {
    const token = tokens[uid] && tokens[uid].token;
    if (!token) continue;

    const stamps = c.stamps || 0;
    let body = null;
    if (stamps === 4) body = "You're 1 stamp from 40% off a treatment. Treat yourself this weekend.";
    else if (stamps === 9) body = "You're 1 stamp from a free gel set. Treat yourself this weekend.";
    if (!body) continue;

    if (await push(uid, token, "R&R Atelier", body)) sent++;
  }

  res.status(200).json({ sent });
}