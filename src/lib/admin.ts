import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut, type User } from "firebase/auth";
import { auth } from "./firebase";

export const ADMIN_EMAIL = "asia.bsrah.admin@gmail.com";

const provider = new GoogleAuthProvider();

export function watchAdmin(cb: (isAdmin: boolean, user: User | null) => void) {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, (u) => cb(!!u && u.email === ADMIN_EMAIL, u));
}

export async function adminLogin() {
  if (!auth) throw new Error("auth-disabled");
  await signInWithPopup(auth, provider);
}

export async function adminLogout() {
  if (auth) await signOut(auth);
}

import { useEffect as _useEffect, useState as _useState } from "react";
export function useIsAdmin(): boolean {
  const [ok, setOk] = _useState(false);
  _useEffect(() => watchAdmin((v) => setOk(v)), []);
  return ok;
}
