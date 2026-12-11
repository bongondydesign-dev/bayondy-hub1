import type { Dictionary } from "@/data/translations";
import type {
  ResourceCategory,
  ResourceLevel,
  ResourcePricing,
  ResourceType,
} from "@/data/resources";

/**
 * Libellés sérialisables passés aux composants interactifs (recherche,
 * filtres, cartes) : le catalogue trilingue complet ne quitte jamais le
 * serveur — seule la projection de la langue active est transmise.
 */
export interface ResourceUiLabels {
  /* Noms des axes */
  categories: Record<ResourceCategory, string>;
  types: Record<ResourceType, string>;
  levels: Record<ResourceLevel, string>;
  pricing: Record<ResourcePricing, string>;

  /* Carte */
  access: string;
  free: string;
  freemium: string;
  recommended: string;
  featured: string;
  newLabel: string;
  externalLabel: string;

  /* Recherche */
  searchLabel: string;
  searchPlaceholder: string;
  searchClear: string;

  /* Bibliothèque */
  resultsSingular: string;
  resultsPlural: string;
  emptyTitle: string;
  emptyBody: string;
  reset: string;
  filterType: string;
  filterLevel: string;
  filterPricing: string;
  filterLanguage: string;
  filterFeatured: string;
  filterAll: string;
}

export function buildResourceUiLabels(t: Dictionary): ResourceUiLabels {
  return {
    categories: t.resources.categoryNames,
    types: t.resources.typeNames,
    levels: t.resources.levelNames,
    pricing: t.resources.pricingNames,
    access: t.resources.card.access,
    free: t.resources.card.free,
    freemium: t.resources.card.freemium,
    recommended: t.resources.card.recommended,
    featured: t.resources.card.featured,
    newLabel: t.resources.card.newLabel,
    externalLabel: t.a11y.externalLink,
    searchLabel: t.resources.search.label,
    searchPlaceholder: t.resources.search.placeholder,
    searchClear: t.resources.search.clear,
    resultsSingular: t.resources.library.resultsSingular,
    resultsPlural: t.resources.library.resultsPlural,
    emptyTitle: t.resources.library.emptyTitle,
    emptyBody: t.resources.library.emptyBody,
    reset: t.resources.library.reset,
    filterType: t.resources.library.filterType,
    filterLevel: t.resources.library.filterLevel,
    filterPricing: t.resources.library.filterPricing,
    filterLanguage: t.resources.library.filterLanguage,
    filterFeatured: t.resources.library.filterFeatured,
    filterAll: t.resources.library.filterAll,
  };
}
