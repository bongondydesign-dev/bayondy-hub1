"use client";

import {
  connectAuthEmulator,
  getAuth,
  onAuthStateChanged,
  type Auth,
  type User,
} from "firebase/auth";
import { doc, getDoc } from "firebase/firestore/lite";
import { getFirebaseApp, getFirebaseDb, isFirebaseConfigured } from "./config";

/**
 * Authentification Firebase — BAYONDY ADMIN.
 *
 * STRATÉGIE ADMIN (§2, §3, §19) : être connecté ne suffit jamais. Un
 * utilisateur est administrateur si et seulement si un document existe
 * à `admins/{uid}` :
 *
 *   match /admins/{uid} {
 *     allow get: if request.auth != null && request.auth.uid == uid;
 *     allow write: if false; // console Firebase ou Admin SDK uniquement
 *   }
 *
 * La création de compte est IMPOSSIBLE depuis l'application : les
 * comptes sont gérés dans la console Firebase (Authentication →
 * Utilisateurs → Ajouter un utilisateur), puis promus admin via le
 * seed (FIREBASE_ADMIN_UID) ou la console (collection admins).
 *
 * La protection réelle des écritures est faite par firestore.rules ;
 * le garde côté interface (/admin) n'est que la première barrière.
 */

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!isFirebaseConfigured() || !app) return null;

  const auth = getAuth(app);

  /* Développement local sur les émulateurs (aucun effet en production). */
  const authEmulatorHost = process.env.NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST;
  if (authEmulatorHost) {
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

/** Connexion e-mail / mot de passe (aucune inscription publique). */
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
 * L'utilisateur courant figure-t-il dans `admins/{uid}` ?
 * Une seule lecture document, strictement personnelle (règles ci-dessus).
 */
export async function isCurrentUserAdmin(): Promise<boolean> {
  const user = getCurrentUser();
  const db = getFirebaseDb();
  if (!user || !db) return false;
  try {
    const snapshot = await getDoc(doc(db, "admins", user.uid));
    return snapshot.exists();
  } catch {
    return false;
  }
}
