import { initializeApp, getApps, getApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  sendEmailVerification,
  sendPasswordResetEmail,
  onAuthStateChanged,
  signOut,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { firebaseConfig } from "./firebase-config.js";

const $ = (id) => document.getElementById(id);
const status = $("auth-status");
const form = $("aurelis-auth-form");
const googleButton = $("google-signin");
const submitButton = $("auth-submit");
const resetButton = $("reset-password");
const signOutButton = $("signout-button");
const tabs = [$("signin-tab"), $("signup-tab")];
const nameField = $("name-field");
const intro = $("auth-intro");
const note = $("auth-note");
const userPanel = $("signed-in-panel");
const passwordInput = $("password");
let mode = "signin";
let auth = null;

function setStatus(message, state = "info") {
  status.textContent = message;
  status.dataset.state = state;
}
function friendlyError(error) {
  const messages = {
    "auth/popup-closed-by-user": "Google sign-in window was closed before finishing.",
    "auth/popup-blocked": "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.",
    "auth/cancelled-popup-request": "A sign-in window is already opening. Please finish that one first.",
    "auth/unauthorized-domain": "This website domain is not authorized in Firebase Authentication yet.",
    "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase Authentication yet.",
    "auth/email-already-in-use": "An account with this email already exists. Try signing in instead.",
    "auth/invalid-credential": "The email or password does not match an account.",
    "auth/user-not-found": "No account was found for that email. Create an account first.",
    "auth/wrong-password": "The password is incorrect. Try again or reset it.",
    "auth/weak-password": "Choose a stronger password with at least 8 characters.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed": "Network connection failed. Check your internet and retry."
  };
  return messages[error?.code] || "Authentication could not be completed. Please check the Firebase setup and try again.";
}
function setBusy(busy) {
  [googleButton, submitButton, resetButton, signOutButton].forEach((button) => {
    if (button) button.disabled = busy;
  });
}
function setMode(next) {
  mode = next;
  const creating = mode === "signup";
  tabs[0].setAttribute("aria-selected", String(!creating));
  tabs[1].setAttribute("aria-selected", String(creating));
  nameField.hidden = !creating;
  $("display-name").required = creating;
  passwordInput.autocomplete = creating ? "new-password" : "current-password";
  $("auth-title").innerHTML = creating ? "Begin your <em>story.</em>" : "Welcome <em>back.</em>";
  intro.textContent = creating
    ? "Create an account to build your own shelf and, soon, publish stories of your own."
    : "Sign in to return to your shelf, your reading, and the worlds you have saved.";
  submitButton.textContent = creating ? "Create your AURELIS account" : "Sign in to AURELIS";
  resetButton.hidden = creating;
  setStatus("");
}
tabs[0].addEventListener("click", () => setMode("signin"));
tabs[1].addEventListener("click", () => setMode("signup"));

function showSignedInUser(user) {
  const displayName = user.displayName || user.email?.split("@")[0] || "AURELIS reader";
  $("user-name").textContent = displayName;
  $("user-email").textContent = user.email || "";
  const avatar = $("user-avatar");
  if (user.photoURL) {
    avatar.src = user.photoURL;
    avatar.hidden = false;
  } else {
    avatar.removeAttribute("src");
    avatar.hidden = true;
  }
  $("auth-title").textContent = "Your reading space.";
  intro.textContent = "You are signed in to AURELIS. Your account is ready for the personal library features being built.";
  tabs.forEach((tab) => { tab.hidden = true; });
  googleButton.hidden = true;
  form.hidden = true;
  userPanel.hidden = false;
  note.textContent = "Signed in securely with Firebase Authentication.";
  setStatus("Signed in successfully.", "success");
}
function showSignedOut() {
  tabs.forEach((tab) => { tab.hidden = false; });
  googleButton.hidden = false;
  form.hidden = false;
  userPanel.hidden = true;
  note.textContent = "Your sign-in is handled by Firebase Authentication. AURELIS never sees your Google password.";
  setMode(mode);
}
function requireConfiguredFirebase() {
  const required = ["apiKey", "authDomain", "projectId", "appId"];
  return required.every((key) => {
    const value = firebaseConfig?.[key];
    return typeof value === "string" && value.length > 0 &&
      !value.startsWith("PASTE_") && !value.startsWith("YOUR_");
  });
}

if (!requireConfiguredFirebase()) {
  setStatus("Firebase setup is not finished yet. Add your web-app config, then enable Google and Email/Password sign-in in Firebase Console.", "error");
  note.textContent = "No credentials are sent or stored while Firebase is unconfigured. Your public Firebase web-app config belongs in firebase-config.js. Never add private keys or service-account files.";
  googleButton.disabled = true;
  submitButton.disabled = true;
  resetButton.disabled = true;
} else {
  try {
    const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    auth = getAuth(app);
    await setPersistence(auth, browserLocalPersistence);
    const googleProvider = new GoogleAuthProvider();
    googleProvider.setCustomParameters({ prompt: "select_account" });

    googleButton.addEventListener("click", async () => {
      setBusy(true);
      setStatus("Opening secure Google sign-in…");
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (error) {
        setStatus(friendlyError(error), "error");
      } finally {
        setBusy(false);
      }
    });

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = $("email").value.trim();
      const password = passwordInput.value;
      setBusy(true);
      setStatus(mode === "signup" ? "Creating your AURELIS account…" : "Signing you in…");
      try {
        if (mode === "signup") {
          const credential = await createUserWithEmailAndPassword(auth, email, password);
          const displayName = $("display-name").value.trim();
          if (displayName) await updateProfile(credential.user, { displayName });
          await sendEmailVerification(credential.user);
          setStatus("Account created. A verification email has been sent to your inbox.", "success");
        } else {
          await signInWithEmailAndPassword(auth, email, password);
        }
      } catch (error) {
        setStatus(friendlyError(error), "error");
      } finally {
        setBusy(false);
      }
    });

    resetButton.addEventListener("click", async () => {
      const email = $("email").value.trim();
      if (!email) {
        setStatus("Enter your email address first, then choose Forgot password.", "error");
        $("email").focus();
        return;
      }
      setBusy(true);
      try {
        await sendPasswordResetEmail(auth, email);
        setStatus("Password reset instructions have been sent if that account exists.", "success");
      } catch (error) {
        setStatus(friendlyError(error), "error");
      } finally {
        setBusy(false);
      }
    });

    signOutButton.addEventListener("click", async () => {
      setBusy(true);
      try {
        await signOut(auth);
        setStatus("You have signed out.", "success");
      } catch (error) {
        setStatus(friendlyError(error), "error");
      } finally {
        setBusy(false);
      }
    });

    onAuthStateChanged(auth, (user) => {
      if (user) showSignedInUser(user);
      else showSignedOut();
    });
  } catch (error) {
    setStatus("Firebase could not start. Check the web-app config and internet connection.", "error");
    console.error("AURELIS Firebase initialization failed:", error);
  }
}
