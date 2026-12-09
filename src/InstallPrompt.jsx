import { useEffect, useState } from "react";

const KEY = "rr-install-dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function isAndroid() {
  return /android/i.test(window.navigator.userAgent);
}

function wasDismissed() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(() => window.__installEvent || null);
  const [hidden, setHidden] = useState(() => isStandalone() || wasDismissed());
  const [waited, setWaited] = useState(false);

  useEffect(() => {
    const onReady = () => setDeferred(window.__installEvent || null);
    window.addEventListener("install-ready", onReady);
    const timer = setTimeout(() => setWaited(true), 3000);
    return () => {
      window.removeEventListener("install-ready", onReady);
      clearTimeout(timer);
    };
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setHidden(true);
  }

  async function install() {
    deferred.prompt();
    await deferred.userChoice;
    window.__installEvent = null;
    setDeferred(null);
    setHidden(true);
  }

  if (hidden) return null;
  const ios = isIos();
  const android = isAndroid();
  if (!deferred && !ios && !(android && waited)) return null;

  return (
    <div className="install">
      <p>📲 Add your stamp card to your home screen for quick access</p>
      {deferred ? (
        <button onClick={install}>Install app</button>
      ) : ios ? (
        <p className="muted">Tap the Share button in Safari, then choose "Add to Home Screen".</p>
      ) : (
        <p className="muted">Tap the ⋮ menu in Chrome, then choose "Install app" or "Add to Home screen".</p>
      )}
      <button className="link" onClick={dismiss}>Not now</button>
    </div>
  );
}