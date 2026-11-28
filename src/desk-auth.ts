import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
} from "firebase/auth";
declare const __CONFIG__: FirebaseOptions;
const name = "Termleaf-accounts";
const app =
  getApps().find((a) => a.name === name) || initializeApp(__CONFIG__, name);
export const auth = initializeAuth(app, {
  persistence: [indexedDBLocalPersistence, browserLocalPersistence],
});
const guest = "termleaf-device-shelf";
export async function ownerId() {
  await auth.authStateReady();
  return (
    auth.currentUser?.uid ||
    (localStorage.getItem(guest) === "open" ? "device" : "")
  );
}
export function useDevice() {
  localStorage.setItem(guest, "open");
}
export async function account(email: string, pass: string, newUser: boolean) {
  if (!navigator.onLine)
    throw Error("Connect for email sign-in, or open the device profile below.");
  await (newUser ? createUserWithEmailAndPassword : signInWithEmailAndPassword)(
    auth,
    email,
    pass,
  );
  localStorage.removeItem(guest);
}
export async function leave() {
  localStorage.removeItem(guest);
  await signOut(auth);
}
export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email);
export function authMessage(e: unknown) {
  const code = (e as { code?: string }).code;
  const messages: Record<string, string> = {
    "auth/invalid-credential": "Check your email and password and try again.",
    "auth/email-already-in-use":
      "That email already has an account. Choose Sign in.",
    "auth/weak-password": "Choose a longer password (at least six characters).",
    "auth/network-request-failed":
      "Email sign-in could not connect. Try again or use the device profile.",
    "auth/too-many-requests":
      "Too many attempts. Wait a moment before trying again.",
    "auth/operation-not-allowed":
      "Email sign-in is unavailable. You can use a device profile.",
    "auth/configuration-not-found":
      "Email sign-in is unavailable. You can use a device profile.",
  };
  return (
    (code && messages[code]) || (e instanceof Error ? e.message : String(e))
  );
}
