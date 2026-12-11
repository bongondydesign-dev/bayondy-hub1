import {
  Bot,
  Globe,
  Palette,
  Code,
  Clapperboard,
  GraduationCap,
  Briefcase,
  Rocket,
  Zap,
  Gamepad2,
  type LucideIcon,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { CATALOG_EDUCATION } from "./resources-catalog-1";
import { CATALOG_DEV_LIFE } from "./resources-catalog-2";
import { CATALOG_WORK } from "./resources-catalog-3";

/**
 * BAYONDY RESOURCES — modèle de données de la bibliothèque.
 *
 * Règles éditoriales :
 *  1. Aucune ressource fictive. Chaque entrée pointe vers le site officiel
 *     réel, vérifié, de l'outil référencé.
 *  2. Aucune statistique inventée : pas de compteurs d'utilisateurs ni de
 *     classements — seuls les comptes calculés sur ce fichier sont affichés.
 *  3. BAYONDY ne possède ni n'héberge ces services : les fiches le disent.
 *  4. La structure est volontairement plate et extensible : ajouter une
 *     ressource = ajouter une entrée dans un catalogue (trilingue).
 */

export type ResourceCategory =
  | "ia"
  | "web"
  | "design"
  | "developpement"
  | "creation"
  | "etudes"
  | "freelance"
  | "entrepreneuriat"
  | "productivite"
  | "gaming";

export type ResourceType =
  | "outil"
  | "site"
  | "cours"
  | "ebook"
  | "template"
  | "logiciel"
  | "article"
  | "kit"
  | "ressource";

export type ResourceLevel = "debutant" | "intermediaire" | "avance" | "tous";

/**
 * Quatre niveaux d'accès (brief CMS) : le catalogue intégré n'utilise
 * que les deux premiers, les deux autres existent pour le CMS.
 */
export type ResourcePricing =
  | "gratuit"
  | "freemium"
  | "gratuit-inscription"
  | "payant";

/** Textes éditoriaux d'une ressource, pour chaque langue du HUB. */
export interface ResourceText {
  /** Description courte — carte + métadonnées SEO. */
  description: string;
  /** Description détaillée — fiche. */
  longDescription: string;
  /** Fonctionnalités principales — 3 à 4 points concrets. */
  features: string[];
  /** Pourquoi BAYONDY recommande cette ressource. */
  whyRecommended: string;
}

export interface Resource {
  slug: string;
  name: string;
  category: ResourceCategory;
  type: ResourceType;
  level: ResourceLevel;
  /** Langues dans lesquelles la ressource elle-même est utilisable. */
  languages: string[];
  pricing: ResourcePricing;
  /** Site officiel réel — seule destination du bouton principal. */
  url: string;
  /** Domaine d'affichage (ex. « canva.com »). */
  domain: string;
  /** Mots-clés de recherche, multilingues. */
  tags: string[];
  /** Mis en avant sur la page catalogue (grande carte). */
  featured?: boolean;
  /** Badge « Recommandé » sur les cartes. */
  recommended?: boolean;
  /** Sélection « Les ressources les plus utiles ». */
  popular?: boolean;
  /** Date d'ajout à la bibliothèque (ISO). */
  dateAdded: string;
  text: Record<Locale, ResourceText>;
}

/* ------------------------------------------------------------------ */
/* Catégories                                                          */
/* ------------------------------------------------------------------ */

export const resourceCategories: { id: ResourceCategory; icon: LucideIcon }[] = [
  { id: "ia", icon: Bot },
  { id: "web", icon: Globe },
  { id: "design", icon: Palette },
  { id: "developpement", icon: Code },
  { id: "creation", icon: Clapperboard },
  { id: "etudes", icon: GraduationCap },
  { id: "freelance", icon: Briefcase },
  { id: "entrepreneuriat", icon: Rocket },
  { id: "productivite", icon: Zap },
  { id: "gaming", icon: Gamepad2 },
];

export const resourceTypes: ResourceType[] = [
  "outil",
  "site",
  "cours",
  "ebook",
  "template",
  "logiciel",
  "article",
  "kit",
  "ressource",
];

export const resourceLevels: ResourceLevel[] = [
  "debutant",
  "intermediaire",
  "avance",
  "tous",
];

export const resourcePricing: ResourcePricing[] = ["gratuit", "freemium"];

/* ------------------------------------------------------------------ */
/* Catalogue                                                           */
/* ------------------------------------------------------------------ */

/** Ordre d'affichage : groupé par catégorie, ordre éditorial. */
export const resources: Resource[] = [
  ...CATALOG_EDUCATION,
  ...CATALOG_DEV_LIFE,
  ...CATALOG_WORK,
];

/* ------------------------------------------------------------------ */
/* Accesseurs                                                          */
/* ------------------------------------------------------------------ */

export function getResourceBySlug(slug: string): Resource | undefined {
  return resources.find((r) => r.slug === slug);
}

/** Ressource mise en avant (grande carte « Ressource recommandée »). */
export function getFeaturedResource(): Resource | undefined {
  return resources.find((r) => r.featured);
}

/** Sélection manuelle « Les ressources les plus utiles ». */
export function getPopularResources(): Resource[] {
  return resources.filter((r) => r.popular);
}

/** Ressources récemment ajoutées, la plus récente d'abord. */
export function getNewResources(count = 4): Resource[] {
  return [...resources]
    .sort((a, b) => b.dateAdded.localeCompare(a.dateAdded))
    .slice(0, count);
}

/**
 * Ressource du jour — rotation déterministe calculée sur la date du build.
 * Aucune base de données : la fonction vit entièrement sur les données
 * statiques, et change de ressource chaque jour au rebuild suivant.
 */
export function getResourceOfTheDay(): Resource {
  const day = Math.floor(Date.now() / 86_400_000);
  return resources[day % resources.length]!;
}

/** Ressources similaires : même catégorie, celle-ci exclue. */
export function getSimilarResources(
  resource: Resource,
  count = 3,
): Resource[] {
  const sameCategory = resources.filter(
    (r) => r.category === resource.category && r.slug !== resource.slug,
  );
  const rest = resources.filter(
    (r) => r.category !== resource.category && r.slug !== resource.slug,
  );
  const pick = (list: Resource[]) =>
    [...list].sort((a, b) => Number(b.popular ?? false) - Number(a.popular ?? false));
  return [...pick(sameCategory), ...pick(rest)].slice(0, count);
}

export function countByCategory(category: ResourceCategory): number {
  return resources.filter((r) => r.category === category).length;
}

/* ------------------------------------------------------------------ */
/* Projection client                                                   */
/* ------------------------------------------------------------------ */

/**
 * Projection légère d'une ressource pour les composants interactifs
 * (recherche, filtres) : on ne transmet que les textes de la langue
 * active, jamais tout le catalogue trilingue.
 */
export interface ClientResource {
  slug: string;
  name: string;
  category: ResourceCategory;
  type: ResourceType;
  level: ResourceLevel;
  pricing: ResourcePricing;
  url: string;
  domain: string;
  tags: string[];
  recommended: boolean;
  popular: boolean;
  dateAdded: string;
  description: string;
}

export function toClientResources(locale: Locale): ClientResource[] {
  return resources.map((r) => ({
    slug: r.slug,
    name: r.name,
    category: r.category,
    type: r.type,
    level: r.level,
    pricing: r.pricing,
    url: r.url,
    domain: r.domain,
    tags: r.tags,
    recommended: r.recommended ?? false,
    popular: r.popular ?? false,
    dateAdded: r.dateAdded,
    description: r.text[locale].description,
  }));
}
