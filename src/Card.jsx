import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { signOut } from "firebase/auth";
import { ref, onValue } from "firebase/database";
import { QRCodeSVG } from "qrcode.react";
import { auth, db, STAMPS_PER_REWARD, HALFWAY } from "./firebase";
import { SALON } from "./salon";
import History from "./History";
import Info from "./Info";
import InstallPrompt from "./InstallPrompt";
import NotifyPrompt from "./NotifyPrompt";

export default function Card({ user, isStaff }) {
  const [c, setC] = useState(null);
  const [tab, setTab] = useState("card");

  useEffect(() => onValue(ref(db, `customers/${user.uid}`), (s) => setC(s.val())), [user.uid]);

  if (!c) return <p className="center">Loading your card…</p>;

  const stamps = c.stamps || 0;
  const fullReady = stamps >= STAMPS_PER_REWARD;
  const halfReady = stamps >= HALFWAY && !c.halfUsed;

  return (
    <div className="wrap">
      <img className="logo" src="/logo.png" alt="R&R Atelier" />

      <div className="tabs">
        <button className={tab === "card" ? "active" : ""} onClick={() => setTab("card")}>My Card</button>
        <button className={tab === "history" ? "active" : ""} onClick={() => setTab("history")}>Stamp History</button>
        <button className={tab === "info" ? "active" : ""} onClick={() => setTab("info")}>Salon Info</button>
      </div>

      {tab === "card" && (
        <>
          <h2>Hi {c.name.split(" ")[0]}</h2>
          <p className="welcome">{SALON.welcome}</p>

          <InstallPrompt />
          <NotifyPrompt uid={user.uid} />

          <div className="grid">
            {Array.from({ length: STAMPS_PER_REWARD }, (_, i) => {
              const n = i + 1;
              const on = n <= stamps;
              const milestone = n === HALFWAY || n === STAMPS_PER_REWARD;
              return (
                <div key={i} className={"stamp" + (on ? " on" : "") + (milestone ? " milestone" : "")}>
                  {on ? "★" : n === HALFWAY ? "40%" : n === STAMPS_PER_REWARD ? "🎁" : n}
                </div>
              );
            })}
          </div>

          <p className="muted">Stamp 5: 40% off a treatment · Stamp 10: free gel set (hands or toes)</p>

          {fullReady && <div className="reward">🎉 Your free gel set is ready! Show this at the till.</div>}
          {halfReady && <div className="reward">✨ 40% off a treatment is ready! Show this at the till.</div>}
          {!fullReady && (
            <p className="big">
              {stamps < HALFWAY
                ? `${HALFWAY - stamps} more stamp(s) to 40% off a treatment`
                : `${STAMPS_PER_REWARD - stamps} more stamp(s) to a free gel set`}
            </p>
          )}

          <div className="qr">
            <QRCodeSVG value={user.uid} size={180} />
            <p className="muted">Show this QR code to get stamped</p>
          </div>
        </>
      )}

      {tab === "history" && <History uid={user.uid} />}
      {tab === "info" && <Info />}

      {isStaff && <Link className="btn" to="/staff">Staff screen</Link>}
      <button className="link" onClick={() => signOut(auth)}>Log out</button>
    </div>
  );
}