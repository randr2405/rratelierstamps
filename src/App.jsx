import { useEffect, useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, db } from "./firebase";
import Login from "./Login";
import Signup from "./Signup";
import Card from "./Card";
import Staff from "./Staff";

export default function App() {
  const [session, setSession] = useState(undefined); // undefined = still loading

  useEffect(
    () =>
      onAuthStateChanged(auth, async (user) => {
        let isStaff = false;
        if (user) {
          try {
            isStaff = (await get(ref(db, `staff/${user.uid}`))).exists();
          } catch {
            isStaff = false;
          }
        }
        setSession({ user, isStaff });
      }),
    []
  );

  if (session === undefined) return <p className="center">Loading…</p>;
  const { user, isStaff } = session;

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" /> : <Login />} />
        <Route path="/signup" element={user ? <Navigate to="/" /> : <Signup />} />
        <Route path="/" element={user ? <Card user={user} isStaff={isStaff} /> : <Navigate to="/login" />} />
        <Route path="/staff" element={user && isStaff ? <Staff /> : <Navigate to="/" />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}