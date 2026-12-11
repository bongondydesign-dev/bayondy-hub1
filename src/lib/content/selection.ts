import type { ProjectView, ResourceView } from "./model";

/**
 * Sélections éditoriales pures — mêmes règles pour le contenu CMS et
 * pour le catalogue de repli, côté serveur comme côté navigateur.
 */

/** La ressource mise en avant (grande carte « Ressource recommandée »). */
export function selectFeaturedResource(
  views: ResourceView[],
): ResourceView | undefined {
  return views.find((view) => view.featured);
}

/** Sélection manuelle « Les ressources les plus utiles ». */
export function selectPopularResources(views: ResourceView[]): ResourceView[] {
  return views.filter((view) => view.popular);
}

/** Ressources récemment ajoutées, la plus récente d'abord. */
export function selectNewResources(
  views: ResourceView[],
  count = 4,
): ResourceView[] {
  return [...views]
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .slice(0, count);
}

/**
 * Ressource du jour — rotation déterministe sur la date du jour.
 * Zéro base de données, zéro hasard : le même jour montre la même
 * ressource, partout.
 */
export function selectResourceOfTheDay(views: ResourceView[]): ResourceView {
  const day = Math.floor(Date.now() / 86_400_000);
  return views[day % views.length] ?? views[0]!;
}

/** Ressources similaires : même catégorie d'abord, puis les recommandées. */
export function selectSimilarResources(
  current: ResourceView,
  views: ResourceView[],
  count = 3,
): ResourceView[] {
  const others = views.filter((view) => view.slug !== current.slug);
  const sameCategory = others.filter(
    (view) => view.category === current.category,
  );
  const rest = others.filter((view) => view.category !== current.category);
  const pick = (list: ResourceView[]) =>
    [...list].sort(
      (a, b) =>
        Number(b.popular) - Number(a.popular) ||
        Number(b.recommended) - Number(a.recommended),
    );
  return [...pick(sameCategory), ...pick(rest)].slice(0, count);
}

/** Le projet mis en avant, sinon le premier de la liste. */
export function selectFeaturedProject(
  views: ProjectView[],
): ProjectView | undefined {
  return views.find((view) => view.featured) ?? views[0];
}

/** Projets similaires : même catégorie d'abord. */
export function selectSimilarProjects(
  current: ProjectView,
  views: ProjectView[],
  count = 2,
): ProjectView[] {
  const others = views.filter((view) => view.slug !== current.slug);
  const sameCategory = current.category
    ? others.filter((view) => view.category === current.category)
    : [];
  const rest = current.category
    ? others.filter((view) => view.category !== current.category)
    : others;
  const pick = (list: ProjectView[]) =>
    [...list].sort(
      (a, b) => Number(b.featured) - Number(a.featured),
    );
  return [...pick(sameCategory), ...pick(rest)].slice(0, count);
}

/** Compte par catégorie — uniquement des chiffres réellement calculés. */
export function countByCategory(
  views: ResourceView[],
  category: string,
): number {
  return views.filter((view) => view.category === category).length;
}
