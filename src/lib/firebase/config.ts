import { getApp, getApps, initializeApp, type FirebaseApp } from "firebase/app";
import {
  connectFirestoreEmulator,
  getFirestore,
  type Firestore,
} from "firebase/firestore/lite";

/**
 * Configuration Firebase centralisée — unique point d'accès au SDK.
 *
 * Toutes les variables sont PUBLIQUES (préfixe NEXT_PUBLIC_) : c'est le
 * modèle Firebase standard, les données sont protégées par les règles
 * Firestore (firestore.rules), pas par la clé d'API. Aucun credential
 * privé ne transite ici — le service account (seed / administration)
 * reste strictement côté machine via firebase-admin.
 *
 * Sans configuration (.env.local vide), `isFirebaseConfigured()` renvoie
 * false et tout le site continue sur le catalogue intégré : le HUB ne
 * devient jamais vide, avant comme après connexion de Firebase.
 */

export const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "",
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

export function getFirebaseApp(): FirebaseApp | null {
  if (!isFirebaseConfigured()) return null;
  if (cachedApp) return cachedApp;
  cachedApp = getApps().length ? getApp() : initializeApp(firebaseConfig);
  return cachedApp;
}

/**
 * Firestore en mode « lite » (REST) : lectures de données publiées,
 * sans écoutes temps réel ni cache hors-ligne — bundle réduit et
 * empreinte réseau minimale (plan Spark). Fonctionne à l'identique
 * côté navigateur et côté Node (build statique).
 *
 * Développement local sur l'ÉMULATEUR : poser
 * NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 (et lancer
 * `npx firebase-tools emulators:start --only firestore`) — toutes les
 * lectures du site passent alors par l'émulateur, sans toucher aux
 * quotas de production.
 */
export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  if (!app) return null;
  if (cachedDb) return cachedDb;

  cachedDb = getFirestore(app);

  const emulatorHost = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST;
  if (emulatorHost) {
    const [host, port] = emulatorHost.split(":");
    connectFirestoreEmulator(cachedDb, host || "127.0.0.1", Number(port) || 8080);
  }

  return cachedDb;
}
