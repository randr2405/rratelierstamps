import { useEffect, useState } from "react";
import { enableNotifications, notificationsSupported } from "./notifications";

const KEY = "rr-notify-dismissed";

function wasDismissed() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export default function NotifyPrompt({ uid }) {
  const [state, setState] = useState("hidden");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    notificationsSupported().then((ok) => {
      if (!alive || !ok) return;
      if (Notification.permission === "granted") {
        enableNotifications(uid).catch(() => {});
        setState("on");
      } else if (Notification.permission === "default" && !wasDismissed()) {
        setState("ask");
      }
    });
    return () => {
      alive = false;
    };
  }, [uid]);

  async function turnOn() {
    setBusy(true);
    setError("");
    try {
      const result = await enableNotifications(uid);
      if (result === "enabled") setState("on");
      else if (result === "denied") setState("hidden");
      else setError("Couldn't turn on reminders. Please try again.");
    } catch {
      setError("Couldn't turn on reminders. Please try again.");
    }
    setBusy(false);
  }

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setState("hidden");
  }

  if (state === "on") return <p className="muted">🔔 Reminders are on</p>;
  if (state !== "ask") return null;

  return (
    <div className="install">
      <p>🔔 Get a friendly reminder when you're 1 stamp away from a reward</p>
      {error && <p className="error">{error}</p>}
      <button onClick={turnOn} disabled={busy}>{busy ? "Turning on…" : "Turn on reminders"}</button>
      <button className="link" onClick={dismiss}>Not now</button>
    </div>
  );
}