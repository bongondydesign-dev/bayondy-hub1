import type { Locale } from "@/lib/i18n";
import type {
  FirestoreCategoryDoc,
  FirestoreProjectDoc,
  FirestoreResourceDoc,
} from "@/lib/firebase/firestore";
import {
  firestoreCategoryToView,
  firestoreProjectToView,
  firestoreResourceToView,
} from "./adapters";
import type { CategoryView, ProjectView, ResourceView } from "./model";

/**
 * Fusion sûre entre Firestore (documents publiés) et le catalogue intégré :
 *
 *   - Si `catalogSeeded` est vrai : Firestore contient le catalogue complet ;
 *     dépublier ou supprimer une fiche du catalogue la retire réellement.
 *   - Sinon (base nouvellement provisionnée ou uniquement enrichie via /admin) :
 *     les documents publiés dans Firestore s'ajoutent aux 33 ressources et
 *     2 projets existants (et surchargent un slug identique), sans jamais les
 *     effacer ni les remplacer.
 */

export function mergeResourceViews(
  docs: FirestoreResourceDoc[] | null,
  legacy: ResourceView[],
  locale: Locale,
  catalogSeeded: boolean,
): ResourceView[] {
  if (!docs) return legacy;
  const fromDb = docs.map((doc) => firestoreResourceToView(doc, locale));
  if (catalogSeeded) return fromDb;
  const dbSlugs = new Set(fromDb.map((view) => view.slug));
  const merged = [...fromDb, ...legacy.filter((view) => !dbSlugs.has(view.slug))];
  return merged.sort((a, b) => b.dateAdded.localeCompare(a.dateAdded));
}

export function mergeProjectViews(
  docs: FirestoreProjectDoc[] | null,
  legacy: ProjectView[],
  locale: Locale,
  catalogSeeded: boolean,
): ProjectView[] {
  if (!docs) return legacy;
  const fromDb = docs.map((doc) => firestoreProjectToView(doc, locale));
  if (catalogSeeded) return fromDb;
  const dbSlugs = new Set(fromDb.map((view) => view.slug));
  const merged = [...fromDb, ...legacy.filter((view) => !dbSlugs.has(view.slug))];
  return merged.sort((a, b) => Number(b.featured) - Number(a.featured));
}

export function mergeCategoryViews(
  docs: FirestoreCategoryDoc[] | null,
  legacy: CategoryView[],
  locale: Locale,
  catalogSeeded: boolean,
): CategoryView[] {
  if (!docs) return legacy;
  const fromDb = docs.map((doc) => firestoreCategoryToView(doc, locale));
  if (catalogSeeded) return fromDb;
  const dbSlugs = new Set(fromDb.map((view) => view.slug));
  return [...fromDb, ...legacy.filter((view) => !dbSlugs.has(view.slug))];
}
