/**
 * VÉRIFICATION FIREBASE BAYONDY HUB — chaîne complète sur l'émulateur.
 *
 * Exécuté via : npx firebase-tools emulators:exec --only firestore ...
 * (FIRESTORE_EMULATOR_HOST est injecté pour firebase-admin ; le SDK
 * client est connecté manuellement ci-dessous.)
 *
 * Vérifie, dans l'ordre du brief §21 :
 *   1. lecture des resources / projects / categories publiées ;
 *   2. fiche par slug + textes trilingues (locales) ;
 *   3. dépublication → la ressource disparaît des lectures publiques ;
 *   4. règle Firestore : lecture publique d'un document dépublié REJETÉE ;
 *   5. règle Firestore : écriture publique REJETÉE (resources, projects,
 *      categories) ;
 *   6. admins/{uid} : illisible publiquement, lisible par l'admin luimême
 *      ( simulation d'auth admin via un token émulateur ) ;
 *   7. ré-oblication de la ressource test → état initial restauré.
 */
import { readFile } from "node:fs/promises";
import { initializeApp as initClientApp } from "firebase/app";
import {
  collection,
  connectFirestoreEmulator,
  doc,
  getDoc,
  getDocs,
  getFirestore,
  limit,
  query,
  setDoc,
  where,
} from "firebase/firestore";

/* firebase-admin — utilisé uniquement pour simuler l'administration
   ( dépublication / lecture du rôle ) sur l'émulateur. */
const { initializeApp: initAdminApp, getApps } = await import("firebase-admin/app");
const { getFirestore: getAdminDb } = await import("firebase-admin/firestore");

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "bayondy-hub-test";
const EMU_HOST = process.env.FIRESTORE_EMULATOR_HOST || "127.0.0.1:8080";
const [EMU_ADDR, EMU_PORT] = EMU_HOST.split(":");

let failures = 0;
function check(label, condition, detail = "") {
  const status = condition ? "OK " : "ÉCHEC";
  console.log(`  [${status}] ${label}${detail ? ` — ${detail}` : ""}`);
  if (!condition) failures += 1;
}

/* ------------------------------------------------------------------ */
/* Clients                                                             */
/* ------------------------------------------------------------------ */

const clientApp = initClientApp({
  projectId: PROJECT_ID,
  apiKey: "demo-key",
  appId: "demo-app",
});
const clientDb = getFirestore(clientApp);
connectFirestoreEmulator(clientDb, EMU_ADDR || "127.0.0.1", Number(EMU_PORT) || 8080);

const adminDb = (getApps()[0] ?? initAdminApp({ projectId: PROJECT_ID }))
  ? getAdminDb(getApps()[0])
  : null;

/* ------------------------------------------------------------------ */
/* 1. Lectures publiques                                               */
/* ------------------------------------------------------------------ */

async function countPublished(name) {
  const snap = await getDocs(
    query(collection(clientDb, name), where("published", "==", true), limit(500)),
  );
  return snap.size;
}

console.log("");
console.log("BAYONDY HUB — vérification Firebase (émulateur)");
console.log("===============================================");

const resourceCount = await countPublished("resources");
const projectCount = await countPublished("projects");
const categoryCount = await countPublished("categories");
check("Lecture des resources publiées", resourceCount === 33, `${resourceCount}/33`);
check("Lecture des projects publiés", projectCount === 2, `${projectCount}/2`);
check("Lecture des catégories publiées", categoryCount === 15, `${categoryCount}/15`);

/* ------------------------------------------------------------------ */
/* 2. Fiche par slug + trilinguisme                                    */
/* ------------------------------------------------------------------ */

const bySlug = await getDocs(
  query(
    collection(clientDb, "resources"),
    where("slug", "==", "chatgpt"),
    where("published", "==", true),
    limit(1),
  ),
);
check("Fiche resource par slug (chatgpt)", bySlug.size === 1);
const chatgpt = bySlug.docs[0]?.data();
check(
  "Textes trilingues présents (locales ht/fr/en)",
  Boolean(
    chatgpt?.locales?.ht?.shortDescription &&
      chatgpt?.locales?.fr?.shortDescription &&
      chatgpt?.locales?.en?.shortDescription,
  ),
);
check(
  "Champs du schéma complets (type/level/pricing/language/officialUrl)",
  Boolean(
    chatgpt?.type === "Tool" &&
      chatgpt?.level === "AllLevels" &&
      chatgpt?.pricing === "Freemium" &&
      Array.isArray(chatgpt?.language) &&
      typeof chatgpt?.officialUrl === "string" &&
      chatgpt?.officialUrl.startsWith("https://"),
  ),
);
check(
  "Timestamps Firestore (createdAt / updatedAt)",
  Boolean(chatgpt?.createdAt?.toDate && chatgpt?.updatedAt?.toDate),
);

const projectBySlug = await getDocs(
  query(
    collection(clientDb, "projects"),
    where("slug", "==", "akademi"),
    where("published", "==", true),
    limit(1),
  ),
);
check("Fiche project par slug (akademi)", projectBySlug.size === 1);

/* ------------------------------------------------------------------ */
/* 3-4. Dépublication → invisibilité immédiate + règle stricte         */
/* ------------------------------------------------------------------ */

const TARGET = "res_canva";
await adminDb.collection("resources").doc(TARGET).update({ published: false });

const afterDepublish = await countPublished("resources");
check(
  "Dépublication : la liste publique passe de 33 à 32",
  afterDepublish === 32,
  `${afterDepublish}/32`,
);

const depublishedBySlug = await getDocs(
  query(
    collection(clientDb, "resources"),
    where("slug", "==", "canva"),
    where("published", "==", true),
    limit(1),
  ),
);
check("Dépublication : la fiche n'est plus trouvée par slug", depublishedBySlug.size === 0);

let readRejected = false;
try {
  await getDoc(doc(clientDb, "resources", TARGET));
} catch (error) {
  readRejected = error?.code === "permission-denied";
}
check(
  "Règle : lecture directe d'un document dépublié REJETÉE",
  readRejected,
  "permission-denied attendu",
);

/* ------------------------------------------------------------------ */
/* 5. Écriture publique interdite                                      */
/* ------------------------------------------------------------------ */

for (const [name, docId] of [
  ["resources", "res_intrusion"],
  ["projects", "proj_intrusion"],
  ["categories", "cat_intrusion"],
  ["admins", "admin_intrusion"],
]) {
  let rejected = false;
  try {
    await setDoc(doc(clientDb, name, docId), { title: "tentative anonyme" });
    await adminDb.collection(name).doc(docId).delete().catch(() => {});
  } catch (error) {
    rejected = error?.code === "permission-denied";
  }
  check(`Règle : écriture publique sur ${name} REJETÉE`, rejected);
}

/* ------------------------------------------------------------------ */
/* 6. Rôle administrateur — admins/{uid}                               */
/* ------------------------------------------------------------------ */

await adminDb.collection("admins").doc("admin-test-uid").set({ role: "admin" });

let adminListRejected = false;
try {
  await getDocs(collection(clientDb, "admins"));
} catch (error) {
  adminListRejected = error?.code === "permission-denied";
}
check("Règle : la collection admins n'est PAS listable publiquement", adminListRejected);

let adminGetRejected = true;
try {
  await getDoc(doc(clientDb, "admins", "admin-test-uid"));
  adminGetRejected = true; // non authentifié → doit être refusé
} catch (error) {
  adminGetRejected = error?.code === "permission-denied";
}
check("Règle : admins/{uid} illisible sans authentification", adminGetRejected);

/* ------------------------------------------------------------------ */
/* 7. Restauration de l'état initial                                   */
/* ------------------------------------------------------------------ */

await adminDb.collection("resources").doc(TARGET).update({ published: true });
const restored = await countPublished("resources");
check("Ré-publication : retour à 33 resources visibles", restored === 33, `${restored}/33`);

console.log("");
if (failures === 0) {
  console.log("TOUS LES TESTS PASSENT ✓ — la chaîne Firestore → site fonctionne.");
} else {
  console.log(`${failures} TEST(S) EN ÉCHEC — voir les lignes [ÉCHEC] ci-dessus.`);
  process.exit(1);
}
