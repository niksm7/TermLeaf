import { initializeApp, type FirebaseOptions } from "firebase/app";
import {
  initializeAuth,
  browserPopupRedirectResolver,
  inMemoryPersistence,
  GoogleAuthProvider,
  getRedirectResult,
  signInWithRedirect,
  signOut,
} from "firebase/auth";
declare const __CONFIG__: FirebaseOptions;
const pending = "termleaf-extension-google-attempt";

async function signIn() {
  const state = location.hash.slice(1);
  const status = document.getElementById("status")!;
  if (
    location.origin !== "https://termleaf-515623.firebaseapp.com" ||
    window !== top ||
    !/^[0-9a-f-]{36}$/.test(state)
  ) {
    status.textContent =
      "Open the Termleaf extension and choose Continue with Google.";
    return;
  }
  const auth = initializeAuth(
    initializeApp(__CONFIG__, "Termleaf-extension-authorization"),
    {
      persistence: inMemoryPersistence,
      popupRedirectResolver: browserPopupRedirectResolver,
    },
  );
  const returning = sessionStorage.getItem(pending) === state;
  try {
    if (!returning) {
      sessionStorage.setItem(pending, state);
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithRedirect(auth, provider);
      return;
    }
    const result = await getRedirectResult(auth);
    const credential =
      result && GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.idToken && !credential?.accessToken)
      throw Error("Google sign-in did not finish.");
    await signOut(auth);
    sessionStorage.removeItem(pending);
    status.textContent = "Returning to your study desk…";
    const token = credential.idToken
      ? { idToken: credential.idToken }
      : { accessToken: credential.accessToken };
    window.postMessage(
      { type: "termleaf-google", state, ...token },
      location.origin,
    );
  } catch {
    sessionStorage.removeItem(pending);
    status.textContent =
      "Google sign-in did not finish. Return to Termleaf to try again.";
    window.postMessage(
      { type: "termleaf-google", state, error: true },
      location.origin,
    );
  }
}
void signIn();
