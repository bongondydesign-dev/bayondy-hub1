"use client";

import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
  endAt,
  getCountFromServer,
  getDoc,
  getDocs,
  getFirestore,
  limit as fbLimit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  startAfter,
  startAt,
  updateDoc,
  where,
  type DocumentData,
  type Firestore,
  type QueryDocumentSnapshot,
} from "firebase/firestore";

/**
 * Couche données BAYONDY ADMIN — SDK Firebase complet (écritures).
 *
 * ÉCONOMIE SPARK (§18) :
 *   — statistiques du dashboard : requêtes d'agrégation count()
 *     (1 lecture par compteur, aucun téléchargement de documents) ;
 *   — listes : pagination par curseur (20/page, orderBy champ simple —
 *     aucun index composite requis) ;
 *   — recherche : requête de plage sur le préfixe du titre (index
 *     simple automatique) ;
 *   — aucun listener temps réel : une lecture à l'ouverture de page,
 *     une écriture par action — jamais de flux permanent ;
 *   — compteurs de contenus associés (suppression de catégorie) :
 *     count() également.
 *
 * SÉCURITÉ (§19) : chaque écriture passe par Firestore et est validée
 * par firestore.rules (document admins/{uid} exigé). Un client non
 * admin reçoit permission-denied, même en forgeant la requête.
 */

import { getFirebaseApp, isFirebaseConfigured } from "./config";

/* ------------------------------------------------------------------ */
/* Instance Firestore « complète » réservée à l'administration         */
/* ------------------------------------------------------------------ */

/**
 * Le site public passe par le SDK lite (lectures REST, bundle réduit).
 * Les écritures de l'admin exigent le SDK complet (setDoc / updateDoc /
 * deleteDoc / count()) : on crée ici une instance distincte sur la MÊME
 * application Firebase — les deux coexistent sans conflit.
 */
let cachedAdminDb: Firestore | null = null;

function getAdminFirestore(): Firestore | null {
  const app = getFirebaseApp();
  if (!isFirebaseConfigured() || !app) return null;
  if (cachedAdminDb) return cachedAdminDb;
  cachedAdminDb = getFirestore(app);

  /* Développement local sur les émulateurs (aucun effet en production). */
  const emulatorHost = process.env.NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST;
  if (emulatorHost) {
    const [host, port] = emulatorHost.split(":");
    connectFirestoreEmulator(cachedAdminDb, host || "127.0.0.1", Number(port) || 8080);
  }

  return cachedAdminDb;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

export function requireDb(): Firestore {
  const db = getAdminFirestore();
  if (!db) {
    throw new Error("Firebase n'est pas configuré — vérifiez .env.local.");
  }
  return db;
}

/**
 * Firestore rejette toute valeur `undefined` (contrairement à `null`).
 * Les formulaires omettent volontairement des champs (ex. `locales`
 * vide) : cette purge récursive garantit des écritures toujours
 * valides, sans dépendre d'un réglage du SDK.
 */
export function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const [key, entry] of Object.entries(value as Record<string, unknown>)) {
      if (entry === undefined) continue;
      out[key] = stripUndefined(entry);
    }
    return out as T;
  }
  return value;
}

export type TimestampLike = { toDate(): Date } | string | null | undefined;

export function toIso(value: TimestampLike): string | null {
  if (!value) return null;
  if (typeof value === "string") {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed.toISOString();
  }
  try {
    return value.toDate().toISOString();
  } catch {
    return null;
  }
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string")
    : [];
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

/** Message d'erreur lisible pour les codes Firestore courants. */
export function firestoreErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";
  const messages: Record<string, string> = {
    "permission-denied":
      "Action refusée par les règles Firestore — votre compte n'a pas le rôle administrateur.",
    unavailable: "Firebase injoignable — vérifiez le réseau puis réessayez.",
    "failed-precondition":
      "Requête impossible : la base n'accepte pas cette opération dans son état actuel.",
    "not-found": "Document introuvable — il a peut-être déjà été supprimé.",
  };
  return (
    messages[code] ??
    (error instanceof Error ? error.message : "Opération impossible — réessayez.")
  );
}

/* ------------------------------------------------------------------ */
/* Documents — mêmes formes que la couche publique (lite)              */
/* ------------------------------------------------------------------ */

export type RichTextBlock =
  | { kind: "para"; text: string }
  | { kind: "heading"; text: string; level: 3 | 4 }
  | { kind: "quote"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] };

export interface AdminLocalizedText {
  shortDescription: string;
  description: RichTextBlock[];
  features: string[];
  whyRecommended: string;
}

export interface AdminResource {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  type: string;
  level: string;
  pricing: string;
  language: string[];
  officialUrl: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  tags: string[];
  features: string[];
  whyRecommended: string;
  featured: boolean;
  recommended: boolean;
  popular: boolean;
  published: boolean;
  dateAdded: string | null;
  locales?: Partial<Record<"ht" | "fr" | "en", AdminLocalizedText>>;
  createdAtIso: string | null;
  updatedAtIso: string | null;
}

export interface AdminProject {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  status: string;
  coverImageUrl: string | null;
  gallery: { url: string; alt: string }[];
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  tags: string[];
  featured: boolean;
  published: boolean;
  dateCreated: string | null;
  locales?: Partial<
    Record<"ht" | "fr" | "en", Pick<AdminLocalizedText, "shortDescription" | "description">>
  >;
  createdAtIso: string | null;
  updatedAtIso: string | null;
}

export interface AdminCategory {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  type: string;
  order: number | null;
  published: boolean;
  locales?: Partial<Record<"ht" | "fr" | "en", { name: string }>>;
  updatedAtIso: string | null;
}

export type SuggestionStatus = "Pending" | "Approved" | "Rejected";

export interface AdminSuggestion {
  id: string;
  name: string;
  url: string;
  description: string;
  category: string;
  submittedBy: string;
  status: SuggestionStatus | string;
  createdAtIso: string | null;
}

function safeRichBlocks(value: unknown): RichTextBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: RichTextBlock[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const block = raw as Record<string, unknown>;
    if (block.kind === "para" && typeof block.text === "string") {
      blocks.push({ kind: "para", text: block.text });
    } else if (block.kind === "heading" && typeof block.text === "string" && (block.level === 3 || block.level === 4)) {
      blocks.push({ kind: "heading", text: block.text, level: block.level });
    } else if (block.kind === "quote" && typeof block.text === "string") {
      blocks.push({ kind: "quote", text: block.text });
    } else if (block.kind === "list" && typeof block.ordered === "boolean" && Array.isArray(block.items)) {
      blocks.push({ kind: "list", ordered: block.ordered, items: asStringArray(block.items) });
    }
  }
  return blocks;
}

function safeLocalized(value: unknown): AdminResource["locales"] | undefined {
  if (!value || typeof value !== "object") return undefined;
  const out: NonNullable<AdminResource["locales"]> = {};
  for (const locale of ["ht", "fr", "en"] as const) {
    const raw = (value as Record<string, unknown>)[locale];
    if (!raw || typeof raw !== "object") continue;
    const entry = raw as Record<string, unknown>;
    out[locale] = {
      shortDescription: asString(entry.shortDescription),
      description: safeRichBlocks(entry.description),
      features: asStringArray(entry.features),
      whyRecommended: asString(entry.whyRecommended),
    };
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

function resourceFromSnapshot(doc: QueryDocumentSnapshot<DocumentData>): AdminResource {
  const data = doc.data();
  return {
    id: doc.id,
    title: asString(data.title),
    slug: asString(data.slug, doc.id),
    shortDescription: asString(data.shortDescription),
    description: safeRichBlocks(data.description),
    categoryId: asString(data.categoryId) || null,
    categorySlug: asString(data.categorySlug) || null,
    categoryName: asString(data.categoryName) || null,
    type: asString(data.type, "Other"),
    level: asString(data.level, "AllLevels"),
    pricing: asString(data.pricing, "Free"),
    language: asStringArray(data.language),
    officialUrl: asString(data.officialUrl),
    logoUrl: asString(data.logoUrl) || null,
    coverImageUrl: asString(data.coverImageUrl) || null,
    tags: asStringArray(data.tags),
    features: asStringArray(data.features),
    whyRecommended: asString(data.whyRecommended),
    featured: asBoolean(data.featured),
    recommended: asBoolean(data.recommended),
    popular: asBoolean(data.popular),
    published: data.published !== false,
    dateAdded: asString(data.dateAdded) || null,
    locales: safeLocalized(data.locales),
    createdAtIso: toIso(data.createdAt),
    updatedAtIso: toIso(data.updatedAt),
  };
}

function projectFromSnapshot(doc: QueryDocumentSnapshot<DocumentData>): AdminProject {
  const data = doc.data();
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  let locales: AdminProject["locales"];
  const rawLocales = data.locales;
  if (rawLocales && typeof rawLocales === "object") {
    const out: NonNullable<AdminProject["locales"]> = {};
    for (const locale of ["ht", "fr", "en"] as const) {
      const entry = (rawLocales as Record<string, unknown>)[locale];
      if (!entry || typeof entry !== "object") continue;
      const item = entry as Record<string, unknown>;
      out[locale] = {
        shortDescription: asString(item.shortDescription),
        description: safeRichBlocks(item.description),
      };
    }
    if (Object.keys(out).length > 0) locales = out;
  }
  return {
    id: doc.id,
    title: asString(data.title),
    slug: asString(data.slug, doc.id),
    shortDescription: asString(data.shortDescription),
    description: safeRichBlocks(data.description),
    categoryId: asString(data.categoryId) || null,
    categorySlug: asString(data.categorySlug) || null,
    categoryName: asString(data.categoryName) || null,
    status: asString(data.status, "InProgress"),
    coverImageUrl: asString(data.coverImageUrl) || null,
    gallery: gallery
      .filter(
        (item): item is { url: string; alt: string } =>
          Boolean(item) && typeof (item as Record<string, unknown>).url === "string",
      )
      .map((item) => ({ url: item.url, alt: asString(item.alt) })),
    projectUrl: asString(data.projectUrl) || null,
    githubUrl: asString(data.githubUrl) || null,
    technologies: asStringArray(data.technologies),
    tags: asStringArray(data.tags),
    featured: asBoolean(data.featured),
    published: data.published !== false,
    dateCreated: asString(data.dateCreated) || null,
    locales,
    createdAtIso: toIso(data.createdAt),
    updatedAtIso: toIso(data.updatedAt),
  };
}

function categoryFromSnapshot(doc: QueryDocumentSnapshot<DocumentData>): AdminCategory {
  const data = doc.data();
  let locales: AdminCategory["locales"];
  const rawLocales = data.locales;
  if (rawLocales && typeof rawLocales === "object") {
    const out: NonNullable<AdminCategory["locales"]> = {};
    for (const locale of ["ht", "fr", "en"] as const) {
      const entry = (rawLocales as Record<string, unknown>)[locale];
      if (entry && typeof entry === "object" && typeof (entry as Record<string, unknown>).name === "string") {
        out[locale] = { name: (entry as Record<string, unknown>).name as string };
      }
    }
    if (Object.keys(out).length > 0) locales = out;
  }
  return {
    id: doc.id,
    name: asString(data.name, doc.id),
    slug: asString(data.slug, doc.id),
    description: asString(data.description) || null,
    icon: asString(data.icon) || null,
    type: asString(data.type, "Resource"),
    order: typeof data.order === "number" ? data.order : null,
    published: data.published !== false,
    locales,
    updatedAtIso: toIso(data.updatedAt),
  };
}

function suggestionFromSnapshot(doc: QueryDocumentSnapshot<DocumentData>): AdminSuggestion {
  const data = doc.data();
  return {
    id: doc.id,
    name: asString(data.name),
    url: asString(data.url),
    description: asString(data.description),
    category: asString(data.category),
    submittedBy: asString(data.submittedBy),
    status: asString(data.status, "Pending"),
    createdAtIso: toIso(data.createdAt),
  };
}

/* ------------------------------------------------------------------ */
/* Statistiques dashboard — agrégations count() (1 lecture par valueur) */
/* ------------------------------------------------------------------ */

async function countWhere(
  collectionName: string,
  field: string,
  value: unknown,
): Promise<number> {
  const db = requireDb();
  const snapshot = await getCountFromServer(
    query(collection(db, collectionName), where(field, "==", value)),
  );
  return snapshot.data().count;
}

async function countAll(collectionName: string): Promise<number> {
  const db = requireDb();
  const snapshot = await getCountFromServer(query(collection(db, collectionName)));
  return snapshot.data().count;
}

export interface AdminStats {
  resourcesTotal: number;
  resourcesPublished: number;
  resourcesDraft: number;
  projectsTotal: number;
  projectsPublished: number;
  projectsDraft: number;
  categoriesTotal: number;
  suggestionsPending: number;
}

export async function fetchAdminStats(): Promise<AdminStats> {
  const [
    resourcesTotal,
    resourcesPublished,
    projectsTotal,
    projectsPublished,
    categoriesTotal,
    suggestionsPending,
  ] = await Promise.all([
    countAll("resources"),
    countWhere("resources", "published", true),
    countAll("projects"),
    countWhere("projects", "published", true),
    countAll("categories"),
    countWhere("suggestions", "status", "Pending"),
  ]);

  return {
    resourcesTotal,
    resourcesPublished,
    resourcesDraft: resourcesTotal - resourcesPublished,
    projectsTotal,
    projectsPublished,
    projectsDraft: projectsTotal - projectsPublished,
    categoriesTotal,
    suggestionsPending,
  };
}

/* ------------------------------------------------------------------ */
/* Listes — pagination par curseur (orderBy champ simple uniquement)   */
/* ------------------------------------------------------------------ */

export const ADMIN_PAGE_SIZE = 20;

export interface AdminPage<T> {
  items: T[];
  /** Curseur vers la page suivante (null = fin de liste). */
  nextCursor: QueryDocumentSnapshot<DocumentData> | null;
}

async function listPage<T>(
  collectionName: string,
  orderField: string,
  fromSnapshot: (doc: QueryDocumentSnapshot<DocumentData>) => T,
  pageSize: number,
  cursor: QueryDocumentSnapshot<DocumentData> | null,
): Promise<AdminPage<T>> {
  const db = requireDb();
  const constraints = [
    orderBy(orderField, "desc"),
    ...(cursor ? [startAfter(cursor)] : []),
    fbLimit(pageSize),
  ];
  const snapshot = await getDocs(query(collection(db, collectionName), ...constraints));
  const items = snapshot.docs.map(fromSnapshot);
  const last = snapshot.docs[snapshot.docs.length - 1] ?? null;
  return {
    items,
    nextCursor: snapshot.docs.length === pageSize && last ? last : null,
  };
}

export function listAdminResources(
  pageSize = ADMIN_PAGE_SIZE,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null,
): Promise<AdminPage<AdminResource>> {
  return listPage("resources", "updatedAt", resourceFromSnapshot, pageSize, cursor);
}

export function listAdminProjects(
  pageSize = ADMIN_PAGE_SIZE,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null,
): Promise<AdminPage<AdminProject>> {
  return listPage("projects", "updatedAt", projectFromSnapshot, pageSize, cursor);
}

export function listAdminSuggestions(
  pageSize = ADMIN_PAGE_SIZE,
  cursor: QueryDocumentSnapshot<DocumentData> | null = null,
): Promise<AdminPage<AdminSuggestion>> {
  return listPage("suggestions", "createdAt", suggestionFromSnapshot, pageSize, cursor);
}

/** Suggestions filtrées par statut — tri en mémoire (aucun index composite). */
export async function listAdminSuggestionsByStatus(
  status: SuggestionStatus,
): Promise<AdminSuggestion[]> {
  const db = requireDb();
  const snapshot = await getDocs(
    query(collection(db, "suggestions"), where("status", "==", status), fbLimit(100)),
  );
  return snapshot.docs
    .map(suggestionFromSnapshot)
    .sort((a, b) => (b.createdAtIso ?? "").localeCompare(a.createdAtIso ?? ""));
}

/** Catégories — collection volontairement petite (≤ 100), une seule lecture. */
export async function listAdminCategories(): Promise<AdminCategory[]> {
  const db = requireDb();
  const snapshot = await getDocs(
    query(collection(db, "categories"), fbLimit(100)),
  );
  return snapshot.docs
    .map(categoryFromSnapshot)
    .sort((a, b) => {
      const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
      const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    });
}

/* ------------------------------------------------------------------ */
/* Recherche — plage de préfixe sur le titre (index simple, §12)       */
/* ------------------------------------------------------------------ */

async function searchByTitle<T>(
  collectionName: string,
  orderField: string,
  searchTerm: string,
  fromSnapshot: (doc: QueryDocumentSnapshot<DocumentData>) => T,
): Promise<T[]> {
  const db = requireDb();
  const value = searchTerm.trim();
  if (!value) return [];
  // Insensible à la casse pour les majuscules : on interroge le champ
  // `title` tel quel ; le raffinement se fait côté client (filtre local).
  const snapshot = await getDocs(
    query(
      collection(db, collectionName),
      orderBy(orderField),
      startAt(value),
      endAt(value + "\uf8ff"),
      fbLimit(20),
    ),
  );
  const needle = value.toLowerCase();
  return snapshot.docs
    .map(fromSnapshot)
    .filter((item) => {
      const title = (item as { title?: string }).title ?? "";
      return title.toLowerCase().includes(needle);
    });
}

export function searchAdminResources(term: string): Promise<AdminResource[]> {
  return searchByTitle("resources", "title", term, resourceFromSnapshot);
}

export function searchAdminProjects(term: string): Promise<AdminProject[]> {
  return searchByTitle("projects", "title", term, projectFromSnapshot);
}

/** Recherche légère par nom pour les catégories (collection petite → local). */
export function filterAdminCategories(
  categories: AdminCategory[],
  term: string,
): AdminCategory[] {
  const needle = term.trim().toLowerCase();
  if (!needle) return categories;
  return categories.filter(
    (category) =>
      category.name.toLowerCase().includes(needle) ||
      category.slug.toLowerCase().includes(needle),
  );
}

/* ------------------------------------------------------------------ */
/* Fiches uniques                                                      */
/* ------------------------------------------------------------------ */

export async function getAdminResource(id: string): Promise<AdminResource | null> {
  const db = requireDb();
  const snapshot = await getDoc(doc(db, "resources", id));
  return snapshot.exists() ? resourceFromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>) : null;
}

export async function getAdminProject(id: string): Promise<AdminProject | null> {
  const db = requireDb();
  const snapshot = await getDoc(doc(db, "projects", id));
  return snapshot.exists() ? projectFromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>) : null;
}

/* ------------------------------------------------------------------ */
/* Slug — unicité (§7) : une lecture indexée par vérification          */
/* ------------------------------------------------------------------ */

export async function slugExists(
  kind: "resources" | "projects",
  slug: string,
  excludeId?: string,
): Promise<boolean> {
  const db = requireDb();
  const snapshot = await getDocs(
    query(
      collection(db, kind),
      where("slug", "==", slug),
      fbLimit(2),
    ),
  );
  if (snapshot.empty) return false;
  if (snapshot.size === 1) {
    const only = snapshot.docs[0];
    return excludeId ? only.id !== excludeId : true;
  }
  return true;
}

/* ------------------------------------------------------------------ */
/* Écritures — Resources                                               */
/* ------------------------------------------------------------------ */

export interface ResourcePayload {
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  type: string;
  level: string;
  pricing: string;
  language: string[];
  officialUrl: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  tags: string[];
  features: string[];
  whyRecommended: string;
  featured: boolean;
  recommended: boolean;
  popular: boolean;
  published: boolean;
  dateAdded: string;
  locales?: Partial<Record<"ht" | "fr" | "en", AdminLocalizedText>>;
}

export async function createResource(payload: ResourcePayload): Promise<string> {
  const db = requireDb();
  const ref = doc(collection(db, "resources"));
  await setDoc(ref, {
    ...stripUndefined(payload),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateResource(
  id: string,
  payload: Partial<ResourcePayload>,
): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, "resources", id),
    { ...stripUndefined(payload), updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function setResourcePublished(id: string, published: boolean): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "resources", id), {
    published,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteResource(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "resources", id));
}

/* ------------------------------------------------------------------ */
/* Écritures — Projects                                                */
/* ------------------------------------------------------------------ */

export interface ProjectPayload {
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  status: string;
  coverImageUrl: string | null;
  gallery: { url: string; alt: string }[];
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  tags: string[];
  featured: boolean;
  published: boolean;
  dateCreated: string;
  locales?: Partial<
    Record<"ht" | "fr" | "en", Pick<AdminLocalizedText, "shortDescription" | "description">>
  >;
}

export async function createProject(payload: ProjectPayload): Promise<string> {
  const db = requireDb();
  const ref = doc(collection(db, "projects"));
  await setDoc(ref, {
    ...stripUndefined(payload),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateProject(
  id: string,
  payload: Partial<ProjectPayload>,
): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, "projects", id),
    { ...stripUndefined(payload), updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function setProjectPublished(id: string, published: boolean): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "projects", id), {
    published,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteProject(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "projects", id));
}

/* ------------------------------------------------------------------ */
/* Écritures — Categories                                              */
/* ------------------------------------------------------------------ */

export interface CategoryPayload {
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  type: string;
  order: number;
  published: boolean;
  locales?: Partial<Record<"ht" | "fr" | "en", { name: string }>>;
}

export async function createCategory(payload: CategoryPayload): Promise<string> {
  const db = requireDb();
  const ref = doc(db, "categories", `cat_${payload.slug}`);
  await setDoc(ref, {
    ...stripUndefined(payload),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref.id;
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>,
): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, "categories", id),
    { ...stripUndefined(payload), updatedAt: serverTimestamp() },
    { merge: true },
  );
}

export async function deleteCategory(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "categories", id));
}

/** Comptes d'usages avant suppression (ADMIN §10) — deux count(). */
export async function categoryUsage(id: string): Promise<{
  resources: number;
  projects: number;
}> {
  const [resources, projects] = await Promise.all([
    countWhere("resources", "categoryId", id),
    countWhere("projects", "categoryId", id),
  ]);
  return { resources, projects };
}

/* ------------------------------------------------------------------ */
/* Écritures — Suggestions                                             */
/* ------------------------------------------------------------------ */

export async function setSuggestionStatus(
  id: string,
  status: SuggestionStatus,
): Promise<void> {
  const db = requireDb();
  await updateDoc(doc(db, "suggestions", id), {
    status,
    updatedAt: serverTimestamp(),
  });
}

export async function deleteSuggestion(id: string): Promise<void> {
  const db = requireDb();
  await deleteDoc(doc(db, "suggestions", id));
}

/* ------------------------------------------------------------------ */
/* Écritures — Settings                                                */
/* ------------------------------------------------------------------ */

export interface SiteSettings {
  siteName: string;
  defaultLocale: string;
  locales: string[];
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const db = requireDb();
  const snapshot = await getDoc(doc(db, "settings", "site"));
  if (!snapshot.exists()) return null;
  const data = snapshot.data();
  return {
    siteName: asString(data.siteName, "BAYONDY HUB"),
    defaultLocale: asString(data.defaultLocale, "ht"),
    locales: asStringArray(data.locales),
  };
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const db = requireDb();
  await setDoc(
    doc(db, "settings", "site"),
    { ...stripUndefined(settings), updatedAt: serverTimestamp() },
    { merge: true },
  );
}
