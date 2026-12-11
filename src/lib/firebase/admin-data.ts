"use client";

import {
  collection,
  connectFirestoreEmulator,
  deleteDoc,
  doc,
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

import { firebaseConfig, getFirebaseApp, isFirebaseConfigured } from "./config";
import {
  handleFirestoreError,
  OperationType,
  parseFirestoreErrorInfo,
} from "./errors";

/* ------------------------------------------------------------------ */
/* Instance Firestore « complète » réservée à l'administration         */
/* ------------------------------------------------------------------ */

let cachedAdminDb: Firestore | null = null;

function getAdminFirestore(): Firestore | null {
  const app = getFirebaseApp();
  if (!isFirebaseConfigured() || !app) return null;
  if (cachedAdminDb) return cachedAdminDb;
  cachedAdminDb = getFirestore(app, firebaseConfig.firestoreDatabaseId);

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
  const info = parseFirestoreErrorInfo(error);
  const rawMessage = info ? info.error : error instanceof Error ? error.message : "";
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : rawMessage.includes("Missing or insufficient permissions") ||
          rawMessage.includes("permission-denied") ||
          rawMessage.includes("PERMISSION_DENIED")
        ? "permission-denied"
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
    (rawMessage || "Opération impossible — réessayez.")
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
  try {
    const snapshot = await getCountFromServer(
      query(collection(db, collectionName), where(field, "==", value)),
    );
    return snapshot.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

async function countAll(collectionName: string): Promise<number> {
  const db = requireDb();
  try {
    const snapshot = await getCountFromServer(query(collection(db, collectionName)));
    return snapshot.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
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
  try {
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
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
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
  try {
    const snapshot = await getDocs(
      query(collection(db, "suggestions"), where("status", "==", status), fbLimit(100)),
    );
    return snapshot.docs
      .map(suggestionFromSnapshot)
      .sort((a, b) => (b.createdAtIso ?? "").localeCompare(a.createdAtIso ?? ""));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "suggestions");
  }
}

/** Catégories — collection volontairement petite (≤ 100), une seule lecture. */
export async function listAdminCategories(): Promise<AdminCategory[]> {
  const db = requireDb();
  try {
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
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, "categories");
  }
}

/* ------------------------------------------------------------------ */
/* Recherche — insensible à la casse sur ensemble borné (§12)          */
/* ------------------------------------------------------------------ */

async function searchCollection<T>(
  collectionName: string,
  orderField: string,
  searchTerm: string,
  fromSnapshot: (doc: QueryDocumentSnapshot<DocumentData>) => T,
  toSearchText: (item: T) => string,
): Promise<T[]> {
  const db = requireDb();
  const needle = searchTerm.trim().toLowerCase();
  if (!needle) return [];
  try {
    const snapshot = await getDocs(
      query(
        collection(db, collectionName),
        orderBy(orderField, "desc"),
        fbLimit(100),
      ),
    );
    return snapshot.docs
      .map(fromSnapshot)
      .filter((item) => toSearchText(item).toLowerCase().includes(needle))
      .slice(0, 25);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, collectionName);
  }
}

export function searchAdminResources(term: string): Promise<AdminResource[]> {
  return searchCollection(
    "resources",
    "updatedAt",
    term,
    resourceFromSnapshot,
    (item) =>
      `${item.title} ${item.slug} ${item.categoryName ?? ""} ${item.tags.join(" ")} ${item.shortDescription}`,
  );
}

export function searchAdminProjects(term: string): Promise<AdminProject[]> {
  return searchCollection(
    "projects",
    "updatedAt",
    term,
    projectFromSnapshot,
    (item) =>
      `${item.title} ${item.slug} ${item.categoryName ?? ""} ${item.tags.join(" ")} ${item.shortDescription}`,
  );
}

export function searchAdminSuggestions(term: string): Promise<AdminSuggestion[]> {
  return searchCollection(
    "suggestions",
    "createdAt",
    term,
    suggestionFromSnapshot,
    (item) =>
      `${item.name} ${item.url} ${item.description} ${item.category} ${item.submittedBy}`,
  );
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

export interface AdminGlobalSearchResult {
  resources: AdminResource[];
  projects: AdminProject[];
  categories: AdminCategory[];
  suggestions: AdminSuggestion[];
}

export async function searchAllAdmin(
  term: string,
): Promise<AdminGlobalSearchResult> {
  const value = term.trim();
  if (!value) {
    return { resources: [], projects: [], categories: [], suggestions: [] };
  }
  const [resources, projects, allCategories, suggestions] = await Promise.all([
    searchAdminResources(value),
    searchAdminProjects(value),
    listAdminCategories(),
    searchAdminSuggestions(value),
  ]);
  return {
    resources: resources.slice(0, 5),
    projects: projects.slice(0, 5),
    categories: filterAdminCategories(allCategories, value).slice(0, 5),
    suggestions: suggestions.slice(0, 5),
  };
}

/* ------------------------------------------------------------------ */
/* Fiches uniques                                                      */
/* ------------------------------------------------------------------ */

export async function getAdminResource(id: string): Promise<AdminResource | null> {
  const db = requireDb();
  const path = `resources/${id}`;
  try {
    const snapshot = await getDoc(doc(db, "resources", id));
    return snapshot.exists() ? resourceFromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function getAdminProject(id: string): Promise<AdminProject | null> {
  const db = requireDb();
  const path = `projects/${id}`;
  try {
    const snapshot = await getDoc(doc(db, "projects", id));
    return snapshot.exists() ? projectFromSnapshot(snapshot as QueryDocumentSnapshot<DocumentData>) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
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
  try {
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
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, kind);
  }
}

/* ------------------------------------------------------------------ */
/* Sanitization — bornes conformes à firebase-blueprint.json           */
/* ------------------------------------------------------------------ */

function clampStr(value: string, max: number): string {
  return value.trim().slice(0, max);
}

function clampOptStr(value: string | null | undefined, max: number): string | null | undefined {
  if (value === undefined) return undefined;
  if (value === null) return null;
  return value.trim().slice(0, max) || null;
}

function sanitizeResourcePayload<T extends Partial<ResourcePayload>>(payload: T): T {
  const out = { ...payload } as Record<string, unknown>;
  if (typeof payload.title === "string") out.title = clampStr(payload.title, 200);
  if (typeof payload.slug === "string") out.slug = clampStr(payload.slug, 200);
  if (typeof payload.shortDescription === "string") out.shortDescription = clampStr(payload.shortDescription, 500);
  if (Array.isArray(payload.description)) out.description = payload.description.slice(0, 100);
  if (payload.categoryId !== undefined) out.categoryId = clampOptStr(payload.categoryId, 128);
  if (payload.categorySlug !== undefined) out.categorySlug = clampOptStr(payload.categorySlug, 200);
  if (payload.categoryName !== undefined) out.categoryName = clampOptStr(payload.categoryName, 200);
  if (typeof payload.officialUrl === "string") out.officialUrl = clampStr(payload.officialUrl, 1000);
  if (payload.logoUrl !== undefined) out.logoUrl = clampOptStr(payload.logoUrl, 1000);
  if (payload.coverImageUrl !== undefined) out.coverImageUrl = clampOptStr(payload.coverImageUrl, 1000);
  if (Array.isArray(payload.language)) out.language = payload.language.slice(0, 20);
  if (Array.isArray(payload.tags)) out.tags = payload.tags.slice(0, 30);
  if (Array.isArray(payload.features)) out.features = payload.features.slice(0, 50);
  if (typeof payload.whyRecommended === "string") out.whyRecommended = clampStr(payload.whyRecommended, 2000);
  if (typeof payload.dateAdded === "string") out.dateAdded = clampStr(payload.dateAdded, 50);
  return out as T;
}

function sanitizeProjectPayload<T extends Partial<ProjectPayload>>(payload: T): T {
  const out = { ...payload } as Record<string, unknown>;
  if (typeof payload.title === "string") out.title = clampStr(payload.title, 200);
  if (typeof payload.slug === "string") out.slug = clampStr(payload.slug, 200);
  if (typeof payload.shortDescription === "string") out.shortDescription = clampStr(payload.shortDescription, 500);
  if (Array.isArray(payload.description)) out.description = payload.description.slice(0, 100);
  if (payload.categoryId !== undefined) out.categoryId = clampOptStr(payload.categoryId, 128);
  if (payload.categorySlug !== undefined) out.categorySlug = clampOptStr(payload.categorySlug, 200);
  if (payload.categoryName !== undefined) out.categoryName = clampOptStr(payload.categoryName, 200);
  if (payload.coverImageUrl !== undefined) out.coverImageUrl = clampOptStr(payload.coverImageUrl, 1000);
  if (Array.isArray(payload.gallery)) out.gallery = payload.gallery.slice(0, 30);
  if (payload.projectUrl !== undefined) out.projectUrl = clampOptStr(payload.projectUrl, 1000);
  if (payload.githubUrl !== undefined) out.githubUrl = clampOptStr(payload.githubUrl, 1000);
  if (Array.isArray(payload.technologies)) out.technologies = payload.technologies.slice(0, 50);
  if (Array.isArray(payload.tags)) out.tags = payload.tags.slice(0, 30);
  if (typeof payload.dateCreated === "string") out.dateCreated = clampStr(payload.dateCreated, 50);
  return out as T;
}

function sanitizeCategoryPayload<T extends Partial<CategoryPayload>>(payload: T): T {
  const out = { ...payload } as Record<string, unknown>;
  if (typeof payload.name === "string") out.name = clampStr(payload.name, 120);
  if (typeof payload.slug === "string") out.slug = clampStr(payload.slug, 120);
  if (payload.description !== undefined) out.description = clampOptStr(payload.description, 500);
  if (payload.icon !== undefined) out.icon = clampOptStr(payload.icon, 50);
  return out as T;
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
  try {
    await setDoc(ref, {
      ...stripUndefined(sanitizeResourcePayload(payload)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `resources/${ref.id}`);
  }
}

export async function updateResource(
  id: string,
  payload: Partial<ResourcePayload>,
): Promise<void> {
  const db = requireDb();
  const path = `resources/${id}`;
  try {
    await setDoc(
      doc(db, "resources", id),
      { ...stripUndefined(sanitizeResourcePayload(payload)), updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setResourcePublished(id: string, published: boolean): Promise<void> {
  const db = requireDb();
  const path = `resources/${id}`;
  try {
    await updateDoc(doc(db, "resources", id), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteResource(id: string): Promise<void> {
  const db = requireDb();
  const path = `resources/${id}`;
  try {
    await deleteDoc(doc(db, "resources", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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
  try {
    await setDoc(ref, {
      ...stripUndefined(sanitizeProjectPayload(payload)),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `projects/${ref.id}`);
  }
}

export async function updateProject(
  id: string,
  payload: Partial<ProjectPayload>,
): Promise<void> {
  const db = requireDb();
  const path = `projects/${id}`;
  try {
    await setDoc(
      doc(db, "projects", id),
      { ...stripUndefined(sanitizeProjectPayload(payload)), updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function setProjectPublished(id: string, published: boolean): Promise<void> {
  const db = requireDb();
  const path = `projects/${id}`;
  try {
    await updateDoc(doc(db, "projects", id), {
      published,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteProject(id: string): Promise<void> {
  const db = requireDb();
  const path = `projects/${id}`;
  try {
    await deleteDoc(doc(db, "projects", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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
  const clean = sanitizeCategoryPayload(payload);
  const id = `cat_${clean.slug}`;
  const path = `categories/${id}`;
  try {
    const ref = doc(db, "categories", id);
    await setDoc(ref, {
      ...stripUndefined(clean),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCategory(
  id: string,
  payload: Partial<CategoryPayload>,
): Promise<void> {
  const db = requireDb();
  const path = `categories/${id}`;
  try {
    await setDoc(
      doc(db, "categories", id),
      { ...stripUndefined(sanitizeCategoryPayload(payload)), updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCategory(id: string): Promise<void> {
  const db = requireDb();
  const path = `categories/${id}`;
  try {
    await deleteDoc(doc(db, "categories", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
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
  const path = `suggestions/${id}`;
  try {
    await updateDoc(doc(db, "suggestions", id), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteSuggestion(id: string): Promise<void> {
  const db = requireDb();
  const path = `suggestions/${id}`;
  try {
    await deleteDoc(doc(db, "suggestions", id));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

/* ------------------------------------------------------------------ */
/* Écritures — Settings                                                */
/* ------------------------------------------------------------------ */

export interface SiteSettings {
  siteName: string;
  defaultLocale: string;
  locales: string[];
  catalogSeeded?: boolean;
}

export async function fetchSiteSettings(): Promise<SiteSettings | null> {
  const db = requireDb();
  try {
    const snapshot = await getDoc(doc(db, "settings", "site"));
    if (!snapshot.exists()) return null;
    const data = snapshot.data();
    return {
      siteName: asString(data.siteName, "BAYONDY HUB"),
      defaultLocale: asString(data.defaultLocale, "ht"),
      locales: asStringArray(data.locales),
      catalogSeeded: data.catalogSeeded === true,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, "settings/site");
  }
}

export async function saveSiteSettings(settings: SiteSettings): Promise<void> {
  const db = requireDb();
  try {
    const sanitized: SiteSettings = {
      siteName: clampStr(settings.siteName, 120),
      defaultLocale: ["ht", "fr", "en"].includes(settings.defaultLocale)
        ? settings.defaultLocale
        : "ht",
      locales: settings.locales.slice(0, 10),
      ...(typeof settings.catalogSeeded === "boolean"
        ? { catalogSeeded: settings.catalogSeeded }
        : {}),
    };
    await setDoc(
      doc(db, "settings", "site"),
      { ...stripUndefined(sanitized), updatedAt: serverTimestamp() },
      { merge: true },
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, "settings/site");
  }
}
