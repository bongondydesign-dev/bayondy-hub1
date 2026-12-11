import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  where,
} from "firebase/firestore/lite";
import { getFirebaseDb, isFirebaseConfigured } from "./config";
import { handleFirestoreError, isPermissionError, OperationType } from "./errors";

/**
 * Accès Firestore — collections, types de documents et lectures publiques.
 *
 * Règles d'or :
 *  — UN SEUL ensemble de collections : resources, projects, categories,
 *    settings, suggestions (pas de dispersion) ;
 *  — le public ne lit QUE des documents `published == true` — la même
 *    contrainte est posée côté règles (firestore.rules) : un document
 *    dépublié devient immédiatement illisible, y compris côté client ;
 *  — lectures limitées (`limit`) et tris en mémoire : aucune requête ne
 *    nécessite d'index composite manuel, le quota Spark est préservé ;
 *  — chaque fonction renvoie `null` si Firebase n'est pas configuré ou
 *    en cas d'erreur : la couche contenu retombe sur le catalogue
 *    intégré, le site ne casse jamais.
 */

/* ------------------------------------------------------------------ */
/* Énumérations — valeurs canoniques Firestore (schéma du brief)       */
/* ------------------------------------------------------------------ */

export type FirestoreResourceType =
  | "Tool"
  | "Website"
  | "Course"
  | "Ebook"
  | "Template"
  | "Software"
  | "Article"
  | "Kit"
  | "Other";

export type FirestoreLevel =
  | "Beginner"
  | "Intermediate"
  | "Advanced"
  | "AllLevels";

export type FirestorePricing =
  | "Free"
  | "Freemium"
  | "FreeWithRegistration"
  | "Paid";

export type FirestoreProjectStatus = "InProgress" | "Completed" | "Archived";

export type FirestoreCategoryType = "Resource" | "Project" | "Both";

/** Langues gérées par le HUB — clés du système i18n existant. */
export type ContentLocale = "ht" | "fr" | "en";

/* ------------------------------------------------------------------ */
/* Timestamps — normalisation souple                                   */
/* ------------------------------------------------------------------ */

/**
 * Firestore renvoie des Timestamps ; le seed peut poser des ISO. Cette
 * forme union couvre les deux sans dépendre du SDK côté client.
 */
export type FirestoreTimestamp = { toDate(): Date } | string | null | undefined;

export function timestampToIso(value: FirestoreTimestamp): string | null {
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

/* ------------------------------------------------------------------ */
/* Texte riche — blocs simples, sérialisés sans HTML libre             */
/* ------------------------------------------------------------------ */

/**
 * Le texte long des fiches est stocké en blocs de TEXTE BRUT (jamais de
 * HTML) : le rendu échappe tout, puis n'autorise que la structure —
 * aucun contenu malveillant ne peut atteindre le DOM, même si un
 * document était modifié directement dans la console.
 */
export type RichTextBlock =
  | { kind: "para"; text: string }
  | { kind: "heading"; text: string; level: 3 | 4 }
  | { kind: "quote"; text: string }
  | { kind: "list"; ordered: boolean; items: string[] };

/* ------------------------------------------------------------------ */
/* Documents                                                           */
/* ------------------------------------------------------------------ */

export interface FirestoreLocalizedText {
  shortDescription: string;
  description: RichTextBlock[];
  features: string[];
  whyRecommended: string;
}

export interface FirestoreResourceDoc {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  /** Référence `categories/{categoryId}` (id du document). */
  categoryId: string | null;
  /** Copie dénormalisée — évite une lecture supplémentaire par fiche. */
  categorySlug: string | null;
  categoryName: string | null;
  type: FirestoreResourceType | string;
  level: FirestoreLevel | string;
  pricing: FirestorePricing | string;
  /** Langues d'usage de la ressource elle-même (ex. ["fr","en"]). */
  language: string[];
  officialUrl: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  tags: string[];
  features: string[];
  whyRecommended: string;
  featured: boolean;
  recommended: boolean;
  /** Sélection « ressources les plus utiles » (extension éditoriale HUB). */
  popular: boolean;
  published: boolean;
  /** Date d'ajout éditoriale (ISO) — ordre d'affichage de la bibliothèque. */
  dateAdded: string | null;
  /**
   * Textes éditoriaux par langue du HUB. Absent = les champs racine
   * s'appliquent à toutes les langues (contenu monolingue).
   */
  locales?: Partial<Record<ContentLocale, FirestoreLocalizedText>>;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface FirestoreProjectImage {
  url: string;
  alt: string;
}

export interface FirestoreProjectDoc {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  description: RichTextBlock[];
  categoryId: string | null;
  categorySlug: string | null;
  categoryName: string | null;
  status: FirestoreProjectStatus | string;
  coverImageUrl: string | null;
  gallery: FirestoreProjectImage[];
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  tags: string[];
  featured: boolean;
  published: boolean;
  /** Date de création éditoriale (ISO) — affichage ; sinon createdAt. */
  dateCreated: string | null;
  locales?: Partial<
    Record<ContentLocale, Pick<FirestoreLocalizedText, "shortDescription" | "description">>
  >;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export interface FirestoreCategoryDoc {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  type: FirestoreCategoryType | string;
  order: number | null;
  published: boolean;
  /** Nom par langue du HUB (extension trilingue ; sinon `name`). */
  locales?: Partial<Record<ContentLocale, { name: string }>>;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

/* ------------------------------------------------------------------ */
/* Lectures publiques                                                  */
/* ------------------------------------------------------------------ */

const MAX_RESOURCES = 300;
const MAX_PROJECTS = 100;
const MAX_CATEGORIES = 100;

function logFailure(scope: string, error: unknown): null {
  console.warn(
    `[firebase] Lecture Firestore impossible (${scope}), repli sur le catalogue intégré :`,
    error instanceof Error ? error.message : error,
  );
  return null;
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function asBoolean(value: unknown): boolean {
  return value === true;
}

function safeRichBlocks(value: unknown): RichTextBlock[] {
  if (!Array.isArray(value)) return [];
  const blocks: RichTextBlock[] = [];
  for (const raw of value) {
    if (!raw || typeof raw !== "object") continue;
    const block = raw as Record<string, unknown>;
    if (block.kind === "para" && typeof block.text === "string") {
      blocks.push({ kind: "para", text: block.text });
    } else if (
      (block.kind === "heading") &&
      typeof block.text === "string" &&
      (block.level === 3 || block.level === 4)
    ) {
      blocks.push({ kind: "heading", text: block.text, level: block.level });
    } else if (block.kind === "quote" && typeof block.text === "string") {
      blocks.push({ kind: "quote", text: block.text });
    } else if (
      block.kind === "list" &&
      typeof block.ordered === "boolean" &&
      Array.isArray(block.items)
    ) {
      blocks.push({
        kind: "list",
        ordered: block.ordered,
        items: asStringArray(block.items),
      });
    }
  }
  return blocks;
}

function safeLocalized(
  value: unknown,
): Partial<Record<ContentLocale, FirestoreLocalizedText>> | undefined {
  if (!value || typeof value !== "object") return undefined;
  const out: Partial<Record<ContentLocale, FirestoreLocalizedText>> = {};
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

function resourceFromSnapshot(id: string, data: Record<string, unknown>): FirestoreResourceDoc {
  return {
    id,
    title: asString(data.title),
    slug: asString(data.slug, id),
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
    createdAt: (data.createdAt ?? null) as FirestoreTimestamp,
    updatedAt: (data.updatedAt ?? null) as FirestoreTimestamp,
  };
}

function projectFromSnapshot(id: string, data: Record<string, unknown>): FirestoreProjectDoc {
  const gallery = Array.isArray(data.gallery) ? data.gallery : [];
  return {
    id,
    title: asString(data.title),
    slug: asString(data.slug, id),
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
          Boolean(item) &&
          typeof (item as Record<string, unknown>).url === "string" &&
          Boolean((item as Record<string, unknown>).url),
      )
      .map((item) => ({ url: item.url, alt: asString(item.alt) })),
    projectUrl: asString(data.projectUrl) || null,
    githubUrl: asString(data.githubUrl) || null,
    technologies: asStringArray(data.technologies),
    tags: asStringArray(data.tags),
    featured: asBoolean(data.featured),
    published: data.published !== false,
    dateCreated: asString(data.dateCreated) || null,
    locales: safeLocalized(data.locales),
    createdAt: (data.createdAt ?? null) as FirestoreTimestamp,
    updatedAt: (data.updatedAt ?? null) as FirestoreTimestamp,
  };
}

function categoryFromSnapshot(id: string, data: Record<string, unknown>): FirestoreCategoryDoc {
  let locales: FirestoreCategoryDoc["locales"];
  const rawLocales = data.locales;
  if (rawLocales && typeof rawLocales === "object") {
    locales = {};
    for (const locale of ["ht", "fr", "en"] as const) {
      const entry = (rawLocales as Record<string, unknown>)[locale];
      if (entry && typeof entry === "object" && typeof (entry as Record<string, unknown>).name === "string") {
        locales![locale] = { name: (entry as Record<string, unknown>).name as string };
      }
    }
    if (Object.keys(locales).length === 0) locales = undefined;
  }
  return {
    id,
    name: asString(data.name, id),
    slug: asString(data.slug, id),
    description: asString(data.description) || null,
    icon: asString(data.icon) || null,
    type: asString(data.type, "Resource"),
    order: typeof data.order === "number" ? data.order : null,
    published: data.published !== false,
    locales,
    createdAt: (data.createdAt ?? null) as FirestoreTimestamp,
    updatedAt: (data.updatedAt ?? null) as FirestoreTimestamp,
  };
}

async function getPublished<T>(
  scope: string,
  collectionName: string,
  fromSnapshot: (id: string, data: Record<string, unknown>) => T,
  max: number,
): Promise<T[] | null> {
  const db = getFirebaseDb();
  if (!isFirebaseConfigured() || !db) return null;
  try {
    const snapshot = await getDocs(
      query(collection(db, collectionName), where("published", "==", true), limit(max)),
    );
    return snapshot.docs.map((doc) =>
      fromSnapshot(doc.id, doc.data() as Record<string, unknown>),
    );
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, collectionName);
    }
    return logFailure(scope, error);
  }
}

/** Resources publiées — ordonnées par date d'ajout décroissante (mémoire). */
export async function fetchPublishedResources(): Promise<FirestoreResourceDoc[] | null> {
  const docs = await getPublished(
    "resources",
    "resources",
    resourceFromSnapshot,
    MAX_RESOURCES,
  );
  if (!docs) return docs;
  return docs.sort((a, b) =>
    (b.dateAdded ?? "").localeCompare(a.dateAdded ?? ""),
  );
}

/** Projets publiés — mis en avant d'abord, puis par date (mémoire). */
export async function fetchPublishedProjects(): Promise<FirestoreProjectDoc[] | null> {
  const docs = await getPublished(
    "projects",
    "projects",
    projectFromSnapshot,
    MAX_PROJECTS,
  );
  if (!docs) return docs;
  return docs.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    const updatedA = timestampToIso(a.updatedAt) ?? "";
    const updatedB = timestampToIso(b.updatedAt) ?? "";
    return updatedB.localeCompare(updatedA);
  });
}

/** Catégories publiées — ordonnées par `order` puis nom (mémoire). */
export async function fetchPublishedCategories(): Promise<FirestoreCategoryDoc[] | null> {
  const docs = await getPublished(
    "categories",
    "categories",
    categoryFromSnapshot,
    MAX_CATEGORIES,
  );
  if (!docs) return docs;
  return docs.sort((a, b) => {
    const orderA = a.order ?? Number.MAX_SAFE_INTEGER;
    const orderB = b.order ?? Number.MAX_SAFE_INTEGER;
    if (orderA !== orderB) return orderA - orderB;
    return a.name.localeCompare(b.name);
  });
}

/* ------------------------------------------------------------------ */
/* Lecture par slug — une seule lecture document                       */
/* ------------------------------------------------------------------ */

/**
 * Présence d'un slug dans la liste publiée ?
 *  — `true` / `false` : vérifié (une seule lecture indexée) ;
 *  — `null` : indéterminé (Firebase non configuré ou erreur) —
 *    l'appelant garde le contenu statique initial.
 *
 * Filtres d'égalité uniquement : aucun index composite requis, la règle
 * Firestore `published == true` est satisfaite par la requête elle-même.
 */
export async function isSlugPublished(
  kind: "resource" | "project",
  slug: string,
): Promise<boolean | null> {
  const db = getFirebaseDb();
  if (!isFirebaseConfigured() || !db || !slug) return null;
  try {
    const snapshot = await getDocs(
      query(
        collection(db, kind === "resource" ? "resources" : "projects"),
        where("slug", "==", slug),
        where("published", "==", true),
        limit(1),
      ),
    );
    return !snapshot.empty;
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, kind === "resource" ? "resources" : "projects");
    }
    return logFailure(`${kind}:slug:${slug}`, error);
  }
}

async function fetchPublishedBySlug<T>(
  scope: string,
  collectionName: string,
  slug: string,
  fromSnapshot: (id: string, data: Record<string, unknown>) => T,
): Promise<T | null> {
  const db = getFirebaseDb();
  if (!isFirebaseConfigured() || !db || !slug) return null;
  try {
    const snapshot = await getDocs(
      query(
        collection(db, collectionName),
        where("slug", "==", slug),
        where("published", "==", true),
        limit(1),
      ),
    );
    const doc = snapshot.docs[0];
    return doc ? fromSnapshot(doc.id, doc.data() as Record<string, unknown>) : null;
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.LIST, collectionName);
    }
    return logFailure(scope, error);
  }
}

/** Fiche ressource publiée par slug — `null` si absente ou dépubliée. */
export function fetchPublishedResourceBySlug(
  slug: string,
): Promise<FirestoreResourceDoc | null> {
  return fetchPublishedBySlug(
    `resource:${slug}`,
    "resources",
    slug,
    resourceFromSnapshot,
  );
}

/** Fiche projet publiée par slug — `null` si absente ou dépubliée. */
export function fetchPublishedProjectBySlug(
  slug: string,
): Promise<FirestoreProjectDoc | null> {
  return fetchPublishedBySlug(
    `project:${slug}`,
    "projects",
    slug,
    projectFromSnapshot,
  );
}

export interface PublicSiteSettings {
  catalogSeeded: boolean;
}

/** Réglages publics (`settings/site`) — indique si le catalogue de base est importé. */
export async function fetchPublicSiteSettings(): Promise<PublicSiteSettings | null> {
  const db = getFirebaseDb();
  if (!isFirebaseConfigured() || !db) return null;
  try {
    const snapshot = await getDoc(doc(db, "settings", "site"));
    if (!snapshot.exists()) return { catalogSeeded: false };
    const data = snapshot.data() as Record<string, unknown>;
    return { catalogSeeded: data.catalogSeeded === true };
  } catch (error) {
    if (isPermissionError(error)) {
      handleFirestoreError(error, OperationType.GET, "settings/site");
    }
    return logFailure("settings:site", error);
  }
}
