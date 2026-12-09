import { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db, STAMPS_PER_REWARD } from "./firebase";

function label(e) {
  if (e.type === "stamp") return `Stamp ${e.count} of ${STAMPS_PER_REWARD} added`;
  if (e.type === "half") return "40% off treatment redeemed";
  return "Free gel set redeemed";
}

function icon(e) {
  if (e.type === "stamp") return "★";
  if (e.type === "half") return "✨";
  return "🎁";
}

function when(ts) {
  if (!ts) return "Just now";
  const d = new Date(ts);
  const date = d.toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" });
  const time = d.toLocaleTimeString("en-ZA", { hour: "2-digit", minute: "2-digit" });
  return `${date}, ${time}`;
}

export default function History({ uid }) {
  const [items, setItems] = useState(null);

  useEffect(
    () =>
      onValue(ref(db, `history/${uid}`), (snap) => {
        const list = [];
        snap.forEach((child) => {
          list.push({ id: child.key, ...child.val() });
        });
        list.sort((a, b) => (b.at || Date.now()) - (a.at || Date.now()));
        setItems(list);
      }),
    [uid]
  );

  if (!items) return <p className="muted">Loading history…</p>;

  const active = items.filter((i) => !i.undone);
  const stamps = active.filter((i) => i.type === "stamp").length;
  const halves = active.filter((i) => i.type === "half").length;
  const fulls = active.filter((i) => i.type === "full").length;

  return (
    <div className="history">
      <div className="summary">
        <div><strong>{stamps}</strong><span>Stamps earned</span></div>
        <div><strong>{halves}</strong><span>40% off used</span></div>
        <div><strong>{fulls}</strong><span>Free sets</span></div>
      </div>

      {items.length === 0 ? (
        <p className="muted">No stamps yet. Your history will show up here.</p>
      ) : (
        <ul>
          {items.map((e) => (
            <li key={e.id} className={e.undone ? "undone" : ""}>
              <span className="ico">{icon(e)}</span>
              <span className="what">{label(e)}{e.undone ? " (undone)" : ""}</span>
              <span className="when">{when(e.at)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}