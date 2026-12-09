import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  equalTo,
  get,
  increment,
  limitToLast,
  orderByChild,
  orderByKey,
  push,
  query,
  ref,
  serverTimestamp,
  update,
} from "firebase/database";
import { Html5QrcodeScanner } from "html5-qrcode";
import { auth, db, STAMPS_PER_REWARD, HALFWAY } from "./firebase";
import History from "./History";

function Scanner({ onScan }) {
  useEffect(() => {
    const s = new Html5QrcodeScanner("reader", { fps: 10, qrbox: 240 }, false);
    s.render(
      (text) => {
        s.clear().catch(() => {});
        onScan(text);
      },
      () => {}
    );
    return () => {
      s.clear().catch(() => {});
    };
  }, []);
  return <div id="reader" />;
}

export default function Staff() {
  const [scanning, setScanning] = useState(false);
  const [phone, setPhone] = useState("");
  const [cust, setCust] = useState(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  async function loadById(id) {
    setScanning(false);
    try {
      const snap = await get(ref(db, `customers/${id.trim()}`));
      if (!snap.exists()) return setMsg("Customer not found.");
      setCust({ id: snap.key, ...snap.val() });
      setShowHistory(false);
      setMsg("");
    } catch {
      setMsg("That doesn't look like a valid customer QR code.");
    }
  }

  async function loadByPhone(e) {
    e.preventDefault();
    try {
      const q = query(ref(db, "customers"), orderByChild("phone"), equalTo(phone.replace(/\s+/g, "")));
      const snap = await get(q);
      if (!snap.exists()) return setMsg("No customer with that number.");
      let found = null;
      snap.forEach((child) => {
        if (!found) found = { id: child.key, ...child.val() };
      });
      setCust(found);
      setShowHistory(false);
      setMsg("");
    } catch {
      setMsg("Search failed. Please try again.");
    }
  }

  async function act(kind) {
    setBusy(true);
    try {
      const path = `customers/${cust.id}`;
      const fresh = (await get(ref(db, path))).val();
      const current = fresh.stamps || 0;
      const updates = {};
      let entry = null;
      let doneMsg = "The card has changed. Showing the latest.";

      if (kind === "stamp" && current < STAMPS_PER_REWARD) {
        updates[`${path}/stamps`] = increment(1);
        entry = { type: "stamp", count: current + 1 };
        doneMsg = "Stamp added ✅";
      } else if (kind === "half" && current >= HALFWAY && !fresh.halfUsed) {
        updates[`${path}/halfUsed`] = true;
        entry = { type: "half" };
        doneMsg = "40% off treatment redeemed ✨";
      } else if (kind === "full" && current >= STAMPS_PER_REWARD) {
        updates[`${path}/stamps`] = 0;
        updates[`${path}/halfUsed`] = false;
        updates[`${path}/redeemed`] = increment(1);
        entry = { type: "full" };
        doneMsg = "Free gel set redeemed 🎁 Card has been reset.";
      }

      if (entry) {
        const key = push(ref(db, `history/${cust.id}`)).key;
        updates[`${path}/lastStampAt`] = serverTimestamp();
        updates[`history/${cust.id}/${key}`] = { ...entry, at: serverTimestamp(), by: auth.currentUser.uid };
        await update(ref(db), updates);
      }

      const snap = await get(ref(db, path));
      setCust({ id: cust.id, ...snap.val() });
      setMsg(doneMsg);
    } catch {
      setMsg("Couldn't save. Check your connection and try again.");
    }
    setBusy(false);
  }

  async function undoLast() {
    if (!window.confirm("Remove the last stamp from this customer?")) return;
    setBusy(true);
    try {
      const path = `customers/${cust.id}`;
      const snap = await get(query(ref(db, `history/${cust.id}`), orderByKey(), limitToLast(20)));
      let target = null;
      snap.forEach((child) => {
        const v = child.val();
        if (!v.undone) target = { key: child.key, type: v.type };
      });
      const fresh = (await get(ref(db, path))).val();

      if (!target || target.type !== "stamp" || (fresh.stamps || 0) < 1) {
        setMsg("Nothing to undo. The last action on this card isn't a stamp.");
      } else {
        const base = `history/${cust.id}/${target.key}`;
        await update(ref(db), {
          [`${path}/stamps`]: increment(-1),
          [`${base}/undone`]: true,
          [`${base}/undoneAt`]: serverTimestamp(),
          [`${base}/undoneBy`]: auth.currentUser.uid,
        });
        setMsg("Last stamp removed ↩️");
      }

      const latest = await get(ref(db, path));
      setCust({ id: cust.id, ...latest.val() });
    } catch {
      setMsg("Couldn't undo. Check your connection and try again.");
    }
    setBusy(false);
  }

  const stamps = cust ? cust.stamps || 0 : 0;
  const fullReady = stamps >= STAMPS_PER_REWARD;
  const halfReady = stamps >= HALFWAY && !(cust && cust.halfUsed);

  return (
    <div className="wrap">
      <img className="logo" src="/logo.png" alt="R&R Atelier" />
      <h2>Staff</h2>

      <button onClick={() => setScanning(!scanning)}>{scanning ? "Close scanner" : "Scan customer QR"}</button>
      {scanning && <Scanner onScan={loadById} />}

      <form onSubmit={loadByPhone}>
        <input placeholder="Or search by cell number" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <button type="submit">Search</button>
      </form>

      {msg && <p className="muted">{msg}</p>}

      {cust && (
        <div className="panel">
          <h2>{cust.name}</h2>
          <p>{cust.phone}</p>
          <p className="big">{stamps} / {STAMPS_PER_REWARD} stamps</p>

          {halfReady && <p className="muted">✨ 40% off a treatment is available</p>}
          {stamps >= HALFWAY && cust.halfUsed && <p className="muted">40% off already used on this card</p>}
          {fullReady && <p className="muted">🎁 Free gel set (hands or toes) is available</p>}

          {halfReady && (
            <button onClick={() => act("half")} disabled={busy}>Redeem 40% off treatment</button>
          )}
          {fullReady ? (
            <button onClick={() => act("full")} disabled={busy}>Redeem free gel set</button>
          ) : (
            <button onClick={() => act("stamp")} disabled={busy}>Add stamp</button>
          )}

          {stamps > 0 && (
            <button className="link" onClick={undoLast} disabled={busy}>Undo last stamp</button>
          )}

          <button className="link" onClick={() => setShowHistory(!showHistory)}>
            {showHistory ? "Hide history" : "View history"}
          </button>
          {showHistory && <History uid={cust.id} />}
        </div>
      )}

      <Link className="link" to="/">Back to my card</Link>
    </div>
  );
}