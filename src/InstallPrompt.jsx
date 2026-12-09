import { useEffect, useState } from "react";

const KEY = "rr-install-dismissed";

function isStandalone() {
  return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
}

function isIos() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

function wasDismissed() {
  try {
    return localStorage.getItem(KEY) === "1";
  } catch {
    return false;
  }
}

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null);
  const [hidden, setHidden] = useState(() => isStandalone() || wasDismissed());

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferred(e);
    };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  function dismiss() {
    try {
      localStorage.setItem(KEY, "1");
    } catch {
      setHidden(true);
    }
    setHidden(true);
  }

  async function install() {
    deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setHidden(true);
  }

  if (hidden) return null;
  const ios = isIos();
  if (!deferred && !ios) return null;

  return (
    <div className="install">
      <p>📲 Add your stamp card to your home screen for quick access</p>
      {deferred ? (
        <button onClick={install}>Install app</button>
      ) : (
        <p className="muted">Tap the Share button in Safari, then choose "Add to Home Screen".</p>
      )}
      <button className="link" onClick={dismiss}>Not now</button>
    </div>
  );
}