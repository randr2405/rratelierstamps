import { useState } from "react";
import { Link } from "react-router-dom";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set, serverTimestamp } from "firebase/database";
import { auth, db } from "./firebase";

export default function Signup() {
  const [form, setForm] = useState({ name: "", phone: "", email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const setField = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) return setError("Passwords don't match.");
    setBusy(true);
    try {
      const cred = await createUserWithEmailAndPassword(auth, form.email, form.password);
      await set(ref(db, `customers/${cred.user.uid}`), {
        name: form.name.trim(),
        phone: form.phone.replace(/\s+/g, ""),
        email: form.email,
        stamps: 0,
        halfUsed: false,
        redeemed: 0,
        createdAt: serverTimestamp(),
      });
    } catch (err) {
      setBusy(false);
      if (err.code === "auth/email-already-in-use") setError("That email already has a card. Try logging in.");
      else if (err.code === "auth/weak-password") setError("Password must be at least 6 characters.");
      else setError("Something went wrong. Please try again.");
    }
  }

  return (
    <div className="wrap">
      <img className="logo" src="/logo.png" alt="R&R Atelier" />
      <h2>Create your stamp card</h2>
      <p className="muted">
        5 stamps: 40% off a treatment
        <br />
        10 stamps: a free gel set (hands or toes)
      </p>
      <form onSubmit={submit}>
        <input placeholder="Full name" value={form.name} onChange={setField("name")} required />
        <input placeholder="Cell number" type="tel" value={form.phone} onChange={setField("phone")} required />
        <input placeholder="Email" type="email" value={form.email} onChange={setField("email")} required />
        <input placeholder="Password (min 6 characters)" type="password" value={form.password} onChange={setField("password")} required minLength={6} />
        <input placeholder="Confirm password" type="password" value={form.confirm} onChange={setField("confirm")} required />
        {error && <p className="error">{error}</p>}
        <button type="submit" disabled={busy}>{busy ? "Creating…" : "Create my card"}</button>
      </form>
      <Link className="link" to="/login">Already have a card? Log in</Link>
    </div>
  );
}