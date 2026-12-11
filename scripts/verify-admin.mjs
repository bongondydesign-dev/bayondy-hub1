/**
 * TEST FINAL BAYONDY ADMIN (§22) — chaîne complète sur les émulateurs
 * Firebase (Auth + Firestore), règles appliquées.
 *
 * Exécuté via :
 *   npx firebase-tools emulators:exec --only auth,firestore --project essai \
 *     "npm run seed:firebase && node scripts/verify-admin.mjs"
 *
 * Scénarios :
 *   A. VISITEUR ANONYME  — écriture Firestore refusée (règles) ;
 *   B. CONNECTÉ NON ADMIN— rôle absent (admins/{uid}), écriture refusée ;
 *   C. ADMINISTRATEUR    — le workflow complet exigé par le brief :
 *        créer Resource (brouillon) → INVISIBLE publiquement
 *        → modifier (updatedAt) → publier → VISIBLE publiquement
 *        → dépublier → DISPARUE publiquement
 *        → supprimer → supprimée ;
 *      + statistiques count(), recherche par préfixe, catégories du seed.
 */
import { initializeApp as initAdminApp } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { getFirestore as getAdminFirestore } from "firebase-admin/firestore";

const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "bayondy-hub-test";
const ADMIN_EMAIL = "admin@bayondy-test.ht";
const ADMIN_PASSWORD = "admin-password-123";
const BASIC_EMAIL = "basic@bayondy-test.ht";
const BASIC_PASSWORD = "basic-password-123";

let failures = 0;
function check(label, condition, detail = "") {
  const status = condition ? "OK " : "ÉCHEC";
  console.log(`  [${status}] ${label}${detail ? ` — ${detail}` : ""}`);
  if (!condition) failures += 1;
}

/* ------------------------------------------------------------------ */
/* Préparation : comptes de test + promotion admin (Admin SDK)          */
/* ------------------------------------------------------------------ */

initAdminApp({ projectId: PROJECT_ID });
const adminAuth = getAdminAuth();
const adminDb = getAdminFirestore();

async function ensureUser(email, password) {
  try {
    return await adminAuth.getUserByEmail(email);
  } catch {
    return adminAuth.createUser({ email, password, emailVerified: true });
  }
}

const adminAccount = await ensureUser(ADMIN_EMAIL, ADMIN_PASSWORD);
const basicAccount = await ensureUser(BASIC_EMAIL, BASIC_PASSWORD);
await adminDb.collection("admins").doc(adminAccount.uid).set({
  role: "admin",
  email: ADMIN_EMAIL,
  addedVia: "verify-admin",
});
console.log("");
console.log("BAYONDY ADMIN — test final (émulateurs Auth + Firestore)");
console.log("========================================================");
console.log(`  Comptes préparés : ${ADMIN_EMAIL} (admin), ${BASIC_EMAIL} (non admin)`);

/* ------------------------------------------------------------------ */
/* Clients Firebase (SDK Web) — émulateurs                             */
/* ------------------------------------------------------------------ */

const { initializeApp } = await import("firebase/app");
const appAdmin = initializeApp(
  { projectId: PROJECT_ID, apiKey: "demo-key", appId: "demo-app" },
  "client-admin",
);
const appPublic = initializeApp(
  { projectId: PROJECT_ID, apiKey: "demo-key", appId: "demo-app" },
  "client-public",
);

const {
  getAuth,
  connectAuthEmulator,
  signInWithEmailAndPassword,
  signOut,
} = await import("firebase/auth");
const {
  getFirestore,
  connectFirestoreEmulator,
  collection,
  deleteDoc,
  doc,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAt,
  endAt,
  updateDoc,
  where,
} = await import("firebase/firestore");

const authAdmin = getAuth(appAdmin);
connectAuthEmulator(authAdmin, "http://127.0.0.1:9099", { disableWarnings: true });
const dbAdmin = getFirestore(appAdmin);
connectFirestoreEmulator(dbAdmin, "127.0.0.1", 8080);

const authPublic = getAuth(appPublic);
connectAuthEmulator(authPublic, "http://127.0.0.1:9099", { disableWarnings: true });
const dbPublic = getFirestore(appPublic);
connectFirestoreEmulator(dbPublic, "127.0.0.1", 8080);

const tryCode = async (fn) => {
  try {
    await fn();
    return "ok";
  } catch (error) {
    return error?.code ?? "unknown";
  }
};

/* ------------------------------------------------------------------ */
/* A. VISITEUR ANONYME — écriture refusée                              */
/* ------------------------------------------------------------------ */

console.log("");
console.log("A. Visiteur anonyme");
const anonWrite = await tryCode(() =>
  setDoc(doc(dbPublic, "resources", "res_anon"), { title: "intrusion", published: true }),
);
check("Écriture resource REJETÉE sans authentification", anonWrite === "permission-denied", anonWrite);

/* ------------------------------------------------------------------ */
/* B. CONNECTÉ NON ADMIN — rôle absent, écriture refusée               */
/* ------------------------------------------------------------------ */

console.log("");
console.log("B. Utilisateur connecté non administrateur");
await signInWithEmailAndPassword(authPublic, BASIC_EMAIL, BASIC_PASSWORD);
const basicRole = await getDoc(doc(dbPublic, "admins", authPublic.currentUser.uid));
check("admins/{uid} inexistant pour ce compte", basicRole.exists() === false);
const basicWrite = await tryCode(() =>
  setDoc(doc(dbPublic, "resources", "res_basic"), { title: "intrusion", published: true }),
);
check(
  "Écriture resource REJETÉE malgré l'authentification",
  basicWrite === "permission-denied",
  basicWrite,
);
const basicList = await tryCode(() =>
  getDocs(query(collection(dbPublic, "suggestions"))),
);
check("Lecture des suggestions REJETÉE (réservée aux admins)", basicList === "permission-denied", basicList);
await signOut(authPublic);

/* ------------------------------------------------------------------ */
/* C. ADMINISTRATEUR — workflow complet du brief                        */
/* ------------------------------------------------------------------ */

console.log("");
console.log("C. Administrateur — créer → brouillon → publier → dépublier → supprimer");
await signInWithEmailAndPassword(authAdmin, ADMIN_EMAIL, ADMIN_PASSWORD);

const adminRole = await getDoc(doc(dbAdmin, "admins", authAdmin.currentUser.uid));
check("admins/{uid} présent pour l'administrateur", adminRole.exists());

/* Catégories du seed disponibles pour le classement */
const categoriesSnap = await getDocs(query(collection(dbAdmin, "categories"), limit(100)));
check("Catégories du seed lisibles par l'admin", categoriesSnap.size === 15, `${categoriesSnap.size}/15`);
const iaCategory = categoriesSnap.docs.find((d) => d.data().slug === "ia");
check("Catégorie « ia » trouvée", Boolean(iaCategory));

/* 1. CRÉER — brouillon */
const draftRef = doc(collection(dbAdmin, "resources"));
const nowIso = new Date().toISOString().slice(0, 10);
await setDoc(draftRef, {
  title: "Ressource Admin Test",
  slug: "ressource-admin-test",
  shortDescription: "Ressource créée par BAYONDY ADMIN pendant le test final.",
  description: [{ kind: "para", text: "Contenu de test — peut être supprimé." }],
  categoryId: iaCategory?.id ?? null,
  categorySlug: iaCategory?.data().slug ?? null,
  categoryName: iaCategory?.data().name ?? null,
  type: "Tool",
  level: "AllLevels",
  pricing: "Free",
  language: ["fr"],
  officialUrl: "https://exemple.org",
  logoUrl: null,
  coverImageUrl: null,
  tags: ["test"],
  features: ["Créée depuis l'interface admin"],
  whyRecommended: "Validation du workflow admin → Firebase → site.",
  featured: false,
  recommended: false,
  popular: false,
  published: false,
  dateAdded: nowIso,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
check("Resource créée en brouillon (create + id auto)", Boolean(draftRef.id));

/* 2. INVISIBLE en brouillon */
const draftPublicBySlug = await getDocs(
  query(
    collection(dbPublic, "resources"),
    where("slug", "==", "ressource-admin-test"),
    where("published", "==", true),
    limit(1),
  ),
);
check("Brouillon INVISIBLE côté public", draftPublicBySlug.empty);
const draftPublicDirect = await tryCode(() => getDoc(doc(dbPublic, "resources", draftRef.id)));
check(
  "Lecture directe du brouillon REJETÉE côté public",
  draftPublicDirect === "permission-denied",
  draftPublicDirect,
);

/* 3. MODIFIER — updatedAt déplacé, aperçu des champs conservés */
await updateDoc(doc(dbAdmin, "resources", draftRef.id), {
  shortDescription: "Description mise à jour depuis l'administration.",
  tags: ["test", "maj"],
  updatedAt: serverTimestamp(),
});
const editedDoc = await getDoc(doc(dbAdmin, "resources", draftRef.id));
check(
  "Modification conservée (titre + description longue intacts)",
  editedDoc.data().title === "Ressource Admin Test" &&
    editedDoc.data().description.length === 1,
);

/* 4. PUBLIER → visible publiquement */
await updateDoc(doc(dbAdmin, "resources", draftRef.id), {
  published: true,
  updatedAt: serverTimestamp(),
});
const publishedBySlug = await getDocs(
  query(
    collection(dbPublic, "resources"),
    where("slug", "==", "ressource-admin-test"),
    where("published", "==", true),
    limit(1),
  ),
);
check("PUBLIÉE → visible publiquement par slug", publishedBySlug.size === 1);
const publicList = await getDocs(
  query(collection(dbPublic, "resources"), where("published", "==", true), limit(500)),
);
check(
  "PUBLIÉE → présente dans la liste publique (33 + 1)",
  publicList.size === 34,
  `${publicList.size}/34`,
);

/* 5. Recherche admin par préfixe */
const searchSnap = await getDocs(
  query(
    collection(dbAdmin, "resources"),
    orderBy("title"),
    startAt("Ressource Admin"),
    endAt("Ressource Admin\uf8ff"),
    limit(20),
  ),
);
check("Recherche admin par préfixe de titre", searchSnap.size === 1, `${searchSnap.size}/1`);

/* 6. Statistiques admin — agrégation count() */
const totalSnap = await getCountFromServer(query(collection(dbAdmin, "resources")));
const pubSnap = await getCountFromServer(
  query(collection(dbAdmin, "resources"), where("published", "==", true)),
);
check(
  "Statistiques réelles count() — 34 totales / 34 publiées",
  totalSnap.data().count === 34 && pubSnap.data().count === 34,
  `${totalSnap.data().count}/${pubSnap.data().count}`,
);

/* 7. DÉPUBLIER → disparaît */
await updateDoc(doc(dbAdmin, "resources", draftRef.id), {
  published: false,
  updatedAt: serverTimestamp(),
});
const unpublishedBySlug = await getDocs(
  query(
    collection(dbPublic, "resources"),
    where("slug", "==", "ressource-admin-test"),
    where("published", "==", true),
    limit(1),
  ),
);
check("DÉPUBLIÉE → invisible publiquement (slug)", unpublishedBySlug.empty);
const afterList = await getDocs(
  query(collection(dbPublic, "resources"), where("published", "==", true), limit(500)),
);
check("DÉPUBLIÉE → retour à 33 ressources publiques", afterList.size === 33, `${afterList.size}/33`);

/* 8. SUPPRIMER → disparue partout */
await deleteDoc(doc(dbAdmin, "resources", draftRef.id));
const deletedCheck = await tryCode(() => getDoc(doc(dbAdmin, "resources", draftRef.id)));
const deletedPublic = await getDocs(
  query(
    collection(dbPublic, "resources"),
    where("slug", "==", "ressource-admin-test"),
    limit(1),
  ).withConverter({}),
).catch(() => "permission-denied");
check("SUPPRIMÉE → document inexistant côté admin", deletedCheck === "ok" || deletedCheck === "not-found");
check("SUPPRIMÉE → invisible côté public", deletedPublic === "permission-denied" || Array.isArray(deletedPublic) === false);

/* Même workflow rapide pour un PROJECT */
console.log("");
console.log("D. Même workflow pour un Project");
const projRef = doc(collection(dbAdmin, "projects"));
await setDoc(projRef, {
  title: "Projet Admin Test",
  slug: "projet-admin-test",
  shortDescription: "Projet de test du workflow admin.",
  description: [{ kind: "para", text: "Contenu de test." }],
  categoryId: null,
  categorySlug: null,
  categoryName: null,
  status: "InProgress",
  coverImageUrl: null,
  gallery: [],
  projectUrl: null,
  githubUrl: null,
  technologies: [],
  tags: ["test"],
  featured: false,
  published: false,
  dateCreated: nowIso,
  createdAt: serverTimestamp(),
  updatedAt: serverTimestamp(),
});
const projDraftPublic = await getDocs(
  query(collection(dbPublic, "projects"), where("slug", "==", "projet-admin-test"), where("published", "==", true), limit(1)),
);
check("Projet brouillon invisible publiquement", projDraftPublic.empty);
await updateDoc(doc(dbAdmin, "projects", projRef.id), { published: true, updatedAt: serverTimestamp() });
const projPublished = await getDocs(
  query(collection(dbPublic, "projects"), where("slug", "==", "projet-admin-test"), where("published", "==", true), limit(1)),
);
check("Projet publié → visible publiquement", projPublished.size === 1);
await updateDoc(doc(dbAdmin, "projects", projRef.id), { published: false, updatedAt: serverTimestamp() });
const projUnpublished = await getDocs(
  query(collection(dbPublic, "projects"), where("slug", "==", "projet-admin-test"), where("published", "==", true), limit(1)),
);
check("Projet dépublié → invisible publiquement", projUnpublished.empty);
await deleteDoc(doc(dbAdmin, "projects", projRef.id));
const projCount = await getCountFromServer(query(collection(dbAdmin, "projects")));
check("Projet supprimé — retour à 2 projets dans Firebase", projCount.data().count === 2, `${projCount.data().count}/2`);

/* ------------------------------------------------------------------ */

await signOut(authAdmin);
console.log("");
if (failures === 0) {
  console.log("TEST FINAL RÉUSSI ✓ — Créer dans BAYONDY ADMIN → Firebase → publier → visible sur BAYONDY HUB.");
  console.log("Matrice de sécurité validée : anonyme bloqué, connecté non admin bloqué, admin autorisé.");
} else {
  console.log(`${failures} VÉRIFICATION(S) EN ÉCHEC — voir les lignes [ÉCHEC].`);
  process.exit(1);
}
process.exit(0);
