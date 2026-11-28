import { initializeApp, getApps, type FirebaseOptions } from "firebase/app";
import {
  initializeAuth,
  indexedDBLocalPersistence,
  browserLocalPersistence,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signOut,
  signInWithPopup,
  signInWithCredential,
  GoogleAuthProvider,
  browserPopupRedirectResolver,
} from "firebase/auth";
import { native, bridge } from "./native";
import { extensionGoogleCredential } from "./extension-google";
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
export async function googleAccount() {
  if (!navigator.onLine)
    throw Error(
      "Connect to sign in with Google, or choose Use a device profile.",
    );
  if (native || location.protocol === "chrome-extension:") {
    const { idToken, accessToken } = native
      ? { idToken: await bridge("googleSignIn"), accessToken: undefined }
      : await extensionGoogleCredential();
    await signInWithCredential(
      auth,
      GoogleAuthProvider.credential(idToken, accessToken),
    );
  } else {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    await signInWithPopup(auth, provider, browserPopupRedirectResolver);
  }
  localStorage.removeItem(guest);
}
export async function leave() {
  localStorage.removeItem(guest);
  const usedGoogle = auth.currentUser?.providerData.some(
    (provider) => provider.providerId === "google.com",
  );
  await signOut(auth);
  if (native && usedGoogle)
    await bridge("googleSignOut", "", AbortSignal.timeout(5000)).catch(
      () => {},
    );
}
export const resetPassword = (email: string) =>
  sendPasswordResetEmail(auth, email);
export function authMessage(e: unknown) {
  const code = (e as { code?: string }).code;
  const messages: Record<string, string> = {
    "auth/popup-closed-by-user":
      "Google sign-in was cancelled. You can try again.",
    "auth/popup-blocked": "Allow the Google sign-in popup, then try again.",
    "auth/cancelled-popup-request": "Choose Continue with Google to try again.",
    "auth/account-exists-with-different-credential":
      "Use your original sign-in method for this email.",
    "auth/invalid-credential": "Check your email and password and try again.",
    "auth/email-already-in-use":
      "That email already has an account. Choose Sign in.",
    "auth/weak-password": "Choose a longer password (at least six characters).",
    "auth/network-request-failed":
      "Sign-in could not connect. Try again or use the device profile.",
    "auth/too-many-requests":
      "Too many attempts. Wait a moment before trying again.",
    "auth/operation-not-allowed":
      "Sign-in is unavailable. You can use a device profile.",
    "auth/configuration-not-found":
      "Sign-in is unavailable. You can use a device profile.",
  };
  return (
    (code && messages[code]) || (e instanceof Error ? e.message : String(e))
  );
}
