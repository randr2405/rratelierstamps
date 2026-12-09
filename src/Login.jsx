import { useState } from "react";
import { Link } from "react-router-dom";
import { sendPasswordResetEmail, signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "./firebase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    setInfo("");
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      setError(
        err.code === "auth/invalid-credential" || err.code === "auth/wrong-password"
          ? "Wrong email or password."
          : "Something went wrong. Please try again."
      );
    }
  }

  async function forgot() {
    setError("");
    setInfo("");
    if (!email) return setError("Type your email above first, then tap Forgot password.");
    try {
      await sendPasswordResetEmail(auth, email);
      setInfo("If that email has a card, a reset link is on its way. Check your inbox and spam folder.");
    } catch (err) {
      setError(
        err.code === "auth/invalid-email"
          ? "That email doesn't look right."
          : "Couldn't send the reset email. Please try again."
      );
    }
  }

  return (
    <div className="wrap">
      <img className="logo" src="/logo.png" alt="R&R Atelier" />
      <h2>Welcome back</h2>
      <form onSubmit={submit}>
        <input placeholder="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
        {error && <p className="error">{error}</p>}
        {info && <p className="success">{info}</p>}
        <button type="submit">Log in</button>
      </form>
      <button type="button" className="link" onClick={forgot}>Forgot password?</button>
      <Link className="link" to="/signup">New here? Create your stamp card</Link>
    </div>
  );
}