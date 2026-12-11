"use client";

import {
  connectAuthEmulator,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithPopup,
  type Auth,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore/lite";
import { getFirebaseApp, getFirebaseDb, isFirebaseConfigured } from "./config";

/**
 * Authentification Firebase — BAYONDY ADMIN.
 *
 * Prend en charge Google Sign-In (`signInWithPopup`) configuré par
 * AI Studio ainsi que la connexion e-mail/mot de passe si activée
 * dans la console Firebase.
 *
 * STRATÉGIE ADMIN : un utilisateur est administrateur s'il correspond
 * à l'e-mail administrateur vérifié ou possède un document `admins/{uid}`.
 * La protection réelle reste dans `firestore.rules`.
 */

const BOOTSTRAPPED_ADMIN_EMAIL = "bayondyedouard@gmail.com";

let authEmulatorConnected = false;

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!isFirebaseConfigured() || !app) return null;

  const auth = getAuth(app);

  /* Développement local sur les émulateurs (aucun effet en production). */
  const authEmulatorHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  if (authEmulatorHost && !authEmulatorConnected) {
    authEmulatorConnected = true;
    const [host, port] = authEmulatorHost.split(":");
    connectAuthEmulator(
      auth,
      `http://${host || "127.0.0.1"}:${Number(port) || 9099}`,
      { disableWarnings: true },
    );
  }

  return auth;
}

/** Messages d'erreur lisibles pour les codes Firebase courants. */
const AUTH_ERRORS: Record<string, string> = {
  "auth/invalid-email": "Adresse e-mail invalide.",
  "auth/user-disabled": "Ce compte est désactivé.",
  "auth/user-not-found": "Identifiants incorrects.",
  "auth/wrong-password": "Identifiants incorrects.",
  "auth/invalid-credential": "Identifiants incorrects.",
  "auth/popup-closed-by-user": "Fenêtre de connexion fermée avant la fin.",
  "auth/popup-blocked": "La fenêtre Google a été bloquée par le navigateur.",
  "auth/too-many-requests": "Trop de tentatives — réessayez dans quelques minutes.",
  "auth/network-request-failed": "Réseau indisponible — vérifiez la connexion.",
};

export function authErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  return AUTH_ERRORS[code] ?? "Connexion impossible — réessayez.";
}

/** Connexion Google (`signInWithPopup`). */
export async function signInAdminWithGoogle(): Promise<{
  user: User | null;
  error?: string;
}> {
  const auth = getFirebaseAuth();
  if (!auth) return { user: null, error: "Firebase n'est pas configuré." };
  try {
    const provider = new GoogleAuthProvider();
    const credential = await signInWithPopup(auth, provider);
    return { user: credential.user };
  } catch (error) {
    return { user: null, error: authErrorMessage(error) };
  }
}

/** Connexion e-mail / mot de passe (optionnelle si activée dans Firebase Console). */
export async function signInAdmin(
  email: string,
  password: string,
): Promise<{ user: User | null; error?: string }> {
  const auth = getFirebaseAuth();
  if (!auth) return { user: null, error: "Firebase n'est pas configuré." };
  try {
    const { signInWithEmailAndPassword } = await import("firebase/auth");
    const credential = await signInWithEmailAndPassword(auth, email, password);
    return { user: credential.user };
  } catch (error) {
    return { user: null, error: authErrorMessage(error) };
  }
}

export async function signOutAdmin(): Promise<void> {
  const auth = getFirebaseAuth();
  if (!auth) return;
  try {
    const { signOut } = await import("firebase/auth");
    await signOut(auth);
  } catch {
    /* déconnexion : ignorer */
  }
}

/** Utilisateur courant (null si déconnecté ou Firebase non configuré). */
export function getCurrentUser(): User | null {
  return getFirebaseAuth()?.currentUser ?? null;
}

/** Observation de l'état d'authentification (résilié au démontage). */
export function observeUser(callback: (user: User | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

/**
 * L'utilisateur courant est-il administrateur ?
 * Vérifie l'e-mail admin vérifié ou l'existence de `admins/{uid}`.
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = getCurrentUser();
  if (!user) return false;
  if (user.email === BOOTSTRAPPED_ADMIN_EMAIL && user.emailVerified) {
    return true;
  }
  const db = getFirebaseDb();
  if (!db) return false;
  try {
    const snapshot = await getDoc(doc(db, "admins", user.uid));
    return snapshot.exists();
  } catch {
    return false;
  }
}
