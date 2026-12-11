import { defaultLocale, type Locale } from "@/lib/i18n";
import {
  fetchPublicSiteSettings,
  fetchPublishedCategories,
  fetchPublishedProjectBySlug,
  fetchPublishedProjects,
  fetchPublishedResourceBySlug,
  fetchPublishedResources,
  timestampToIso,
} from "@/lib/firebase/firestore";
import {
  firestoreProjectToView,
  firestoreResourceToView,
} from "./adapters";
import {
  legacyProjectCategories,
  legacyProjectViews,
  legacyResourceCategories,
  legacyResourceViews,
} from "./legacy";
import {
  mergeCategoryViews,
  mergeProjectViews,
  mergeResourceViews,
} from "./merge";
import type { CategoryView, ProjectView, ResourceView } from "./model";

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
  const [docs, siteSettings] = await Promise.all([
    fetchPublishedCategories(),
    fetchPublicSiteSettings(),
  ]);
  const legacy =
    kind === "project"
      ? legacyProjectCategories(locale)
      : kind === "resource"
        ? legacyResourceCategories(locale)
        : [
            ...legacyResourceCategories(locale),
            ...legacyProjectCategories(locale),
          ];
  const merged = mergeCategoryViews(
    docs,
    legacy,
    locale,
    siteSettings?.catalogSeeded === true,
  );
  if (!kind) return merged;
  return merged.filter((view) => view.kind === kind || view.kind === "both");
}

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

export async function getResourceViews(
  locale: Locale,
): Promise<ResourceView[]> {
  const [docs, siteSettings] = await Promise.all([
    fetchPublishedResources(),
    fetchPublicSiteSettings(),
  ]);
  return mergeResourceViews(
    docs,
    legacyResourceViews(locale),
    locale,
    siteSettings?.catalogSeeded === true,
  );
}

export async function getResourceViewBySlug(
  slug: string,
  locale: Locale,
): Promise<ResourceView | null> {
  const [doc, siteSettings] = await Promise.all([
    fetchPublishedResourceBySlug(slug),
    fetchPublicSiteSettings(),
  ]);
  if (doc) return firestoreResourceToView(doc, locale);
  if (siteSettings?.catalogSeeded) return null;
  const fallback = legacyResourceViews(locale).find(
    (view) => view.slug === slug,
  );
  return fallback ?? null;
}

export async function getResourceSlugs(): Promise<ContentSlugEntry[]> {
  const [docs, siteSettings] = await Promise.all([
    fetchPublishedResources(),
    fetchPublicSiteSettings(),
  ]);
  const fromDb = (docs ?? []).map((doc) => ({
    slug: doc.slug,
    updated:
      timestampToIso(doc.updatedAt) ??
      doc.dateAdded ??
      timestampToIso(doc.createdAt),
  }));
  if (siteSettings?.catalogSeeded) return fromDb;
  const dbSlugs = new Set(fromDb.map((entry) => entry.slug));
  const legacy = legacyResourceViews(defaultLocale)
    .filter((view) => !dbSlugs.has(view.slug))
    .map((view) => ({
      slug: view.slug,
      updated: view.lastUpdated,
    }));
  return [...fromDb, ...legacy];
}

/* ------------------------------------------------------------------ */
/* Projects                                                            */
/* ------------------------------------------------------------------ */

export async function getProjectViews(locale: Locale): Promise<ProjectView[]> {
  const [docs, siteSettings] = await Promise.all([
    fetchPublishedProjects(),
    fetchPublicSiteSettings(),
  ]);
  return mergeProjectViews(
    docs,
    legacyProjectViews(locale),
    locale,
    siteSettings?.catalogSeeded === true,
  );
}

export async function getProjectViewBySlug(
  slug: string,
  locale: Locale,
): Promise<ProjectView | null> {
  const [doc, siteSettings] = await Promise.all([
    fetchPublishedProjectBySlug(slug),
    fetchPublicSiteSettings(),
  ]);
  if (doc) return firestoreProjectToView(doc, locale);
  if (siteSettings?.catalogSeeded) return null;
  return (
    legacyProjectViews(locale).find((view) => view.slug === slug) ?? null
  );
}

export async function getProjectSlugs(): Promise<ContentSlugEntry[]> {
  const [docs, siteSettings] = await Promise.all([
    fetchPublishedProjects(),
    fetchPublicSiteSettings(),
  ]);
  const fromDb = (docs ?? []).map((doc) => ({
    slug: doc.slug,
    updated:
      timestampToIso(doc.updatedAt) ?? timestampToIso(doc.createdAt),
  }));
  if (siteSettings?.catalogSeeded) return fromDb;
  const dbSlugs = new Set(fromDb.map((entry) => entry.slug));
  const legacy = legacyProjectViews(defaultLocale)
    .filter((view) => !dbSlugs.has(view.slug))
    .map((view) => ({
      slug: view.slug,
      updated: view.lastUpdated,
    }));
  return [...fromDb, ...legacy];
}
