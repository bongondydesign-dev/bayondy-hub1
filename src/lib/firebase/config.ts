import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore/lite";
import appletConfig from "../../../firebase-applet-config.json";

/**
 * Configuration Firebase centralisée — unique point d'accès au SDK.
 *
 * Lit `firebase-applet-config.json` (provisionné par AI Studio), avec
 * possibilité de surcharge par variables `NEXT_PUBLIC_FIREBASE_*`.
 * Passe explicitement `firestoreDatabaseId` à `getFirestore()` pour
 * cibler la base nommée Enterprise Edition.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || appletConfig.apiKey || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || appletConfig.authDomain || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || appletConfig.projectId || "",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || appletConfig.storageBucket || "",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ||
    appletConfig.messagingSenderId ||
    "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || appletConfig.appId || "",
  firestoreDatabaseId: appletConfig.firestoreDatabaseId || "(default)",
};

/** Firebase est-il prêt ? (apiKey + projectId + appId suffisent pour lire Firestore) */
export function isFirebaseConfigured(): boolean {
  return Boolean(
    firebaseConfig.apiKey && firebaseConfig.projectId && firebaseConfig.appId,
  );
}

/** Storage est-il disponible ? (optionnel : non provisionné sur certains projets Spark) */
export function isFirebaseStorageConfigured(): boolean {
  return Boolean(isFirebaseConfigured() && firebaseConfig.storageBucket);
}

/* ------------------------------------------------------------------ */
/* Instances paresseuses et partagées                                  */
/* ------------------------------------------------------------------ */

let cachedApp: FirebaseApp | null = null;
let cachedDb: Firestore | null = null;
let connectionTested = false;

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (cachedDb) return cachedDb;

  cachedDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);

  const emulatorHost = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST;
  if (emulatorHost) {
    const [host, port] = emulatorHost.split(":");
    connectFirestoreEmulator(cachedDb, host || "127.0.0.1", Number(port) || 8080);
  }

  return cachedDb;
}

/**
 * Vérification de connexion Firestore au démarrage (navigateur uniquement).
 * Appelle `getDocFromServer` pour détecter une mauvaise configuration
 * (« the client is offline ») dès l'ouverture de l'application.
 */
export async function testConnection(): Promise<void> {
  if (typeof window === "undefined" || connectionTested) return;
  const app = getFirebaseApp();
  if (!app) return;
  connectionTested = true;

  try {
    const { doc, getDocFromServer, getFirestore: getFullFirestore } = await import(
      "firebase/firestore"
    );
    const db = getFullFirestore(app, firebaseConfig.firestoreDatabaseId);
    await getDocFromServer(doc(db, "test", "connection"));
  } catch (error) {
    if (error instanceof Error && error.message.includes("the client is offline")) {
      console.error("Please check your Firebase configuration.");
    }
  }
}

if (typeof window !== "undefined") {
  void testConnection();
}
