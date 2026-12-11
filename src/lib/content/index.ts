import { defaultLocale, type Locale } from "@/lib/i18n";
import {
  fetchPublishedCategories,
  fetchPublishedProjectBySlug,
  fetchPublishedProjects,
  fetchPublishedResourceBySlug,
  fetchPublishedResources,
  timestampToIso,
} from "@/lib/firebase/firestore";
import {
  firestoreCategoryToView,
  firestoreProjectToView,
  firestoreResourceToView,
} from "./adapters";
import {
  legacyProjectCategories,
  legacyProjectViews,
  legacyResourceCategories,
  legacyResourceViews,
} from "./legacy";
import type { CategoryView, ProjectView, ResourceView } from "./model";

/**
 * Couleur contenu unifiée — LA porte d'entrée des données pour tout le
 * frontend. Règle unique :
 *
 *   Firebase configuré    → contenu Firestore (documents publiés) ;
 *   sinon / vide / échec  → catalogue intégré de repli (aucune page
 *                           cassée, le site ne devient jamais vide).
 *
 * Toutes les fonctions sont asynchrones et serveur : elles s'exécutent
 * au build (export statique), ou à la requête avec revalidation (Vercel).
 * Le navigateur, lui, rafraîchit via `src/lib/firebase/firestore.ts`
 * ( lectures live consommées par les composants vivants ).
 */

/* ------------------------------------------------------------------ */
/* Slugs légers — génération statique et sitemap                       */
/* ------------------------------------------------------------------ */

export interface ContentSlugEntry {
  slug: string;
  updated: string | null;
}

/* ------------------------------------------------------------------ */
/* Catégories                                                          */
/* ------------------------------------------------------------------ */

export async function getContentCategories(
  kind?: "resource" | "project",
  locale: Locale = defaultLocale,
): Promise<CategoryView[]> {
  const docs = await fetchPublishedCategories();
  if (docs && docs.length > 0) {
    const views = docs.map((doc) => firestoreCategoryToView(doc, locale));
    if (!kind) return views;
    return views.filter(
      (view) => view.kind === kind || view.kind === "both",
    );
  }
  return kind === "project"
    ? legacyProjectCategories(locale)
    : legacyResourceCategories(locale);
}

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

export async function getResourceViews(
  locale: Locale,
): Promise<ResourceView[]> {
  const docs = await fetchPublishedResources();
  if (docs && docs.length > 0) {
    return docs.map((doc) => firestoreResourceToView(doc, locale));
  }
  return legacyResourceViews(locale);
}

export async function getResourceViewBySlug(
  slug: string,
  locale: Locale,
): Promise<ResourceView | null> {
  const doc = await fetchPublishedResourceBySlug(slug);
  if (doc) return firestoreResourceToView(doc, locale);
  const fallback = legacyResourceViews(locale).find(
    (view) => view.slug === slug,
  );
  return fallback ?? null;
}

export async function getResourceSlugs(): Promise<ContentSlugEntry[]> {
  const docs = await fetchPublishedResources();
  if (docs && docs.length > 0) {
    return docs.map((doc) => ({
      slug: doc.slug,
      updated:
        timestampToIso(doc.updatedAt) ??
        doc.dateAdded ??
        timestampToIso(doc.createdAt),
    }));
  }
  return legacyResourceViews(defaultLocale).map((view) => ({
    slug: view.slug,
    updated: view.lastUpdated,
  }));
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export async function getProjectViews(locale: Locale): Promise<ProjectView[]> {
  const docs = await fetchPublishedProjects();
  if (docs && docs.length > 0) {
    return docs.map((doc) => firestoreProjectToView(doc, locale));
  }
  return legacyProjectViews(locale);
}

export async function getProjectViewBySlug(
  slug: string,
  locale: Locale,
): Promise<ProjectView | null> {
  const doc = await fetchPublishedProjectBySlug(slug);
  if (doc) return firestoreProjectToView(doc, locale);
  return (
    legacyProjectViews(locale).find((view) => view.slug === slug) ?? null
  );
}

export async function getProjectSlugs(): Promise<ContentSlugEntry[]> {
  const docs = await fetchPublishedProjects();
  if (docs && docs.length > 0) {
    return docs.map((doc) => ({
      slug: doc.slug,
      updated:
        timestampToIso(doc.updatedAt) ?? timestampToIso(doc.createdAt),
    }));
  }
  return legacyProjectViews(defaultLocale).map((view) => ({
    slug: view.slug,
    updated: view.lastUpdated,
  }));
}
