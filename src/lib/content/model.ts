/**
 * Modèle de vue — le contrat unique consommé par TOUT le frontend
 * (pages, cartes, recherche, filtres, sections vivantes).
 *
 * Deux sources possibles, une seule forme :
 *  — "firestore" : document Firebase publié, adapté par `adapters.ts` ;
 *  — "catalog"   : catalogue intégré de repli (`src/data/resources`),
 *                  utilisé tant que Firebase n'est pas configuré.
 */

import type {
  ResourceLevel,
  ResourcePricing,
  ResourceType,
} from "@/data/resources";

/* ------------------------------------------------------------------ */
/* Texte riche normalisé                                               */
/* ------------------------------------------------------------------ */

/**
 * Le texte long des fiches est normalisé en blocs simples, rendus par
 * <RichText> (server ou client). Le champ `html` est produit par le
 * sérialiseur sûr d'`adapters.ts` : texte échappé + uniquement
 * <strong>, <em>, <code> et <a>.
 */
export type RichBlock =
  | { kind: "para"; html: string }
  | { kind: "heading"; level: 3 | 4; html: string }
  | { kind: "quote"; html: string }
  | { kind: "list"; ordered: boolean; items: string[] };

/* ------------------------------------------------------------------ */
/* Catégories                                                          */
/* ------------------------------------------------------------------ */

/** Nature d'une catégorie — aligné sur FirestoreCategoryType. */
export type CategoryKind = "resource" | "project" | "both";

export interface CategoryView {
  slug: string;
  name: string;
  /** Clé d'icône du système (voir category-icons.ts), null = défaut. */
  icon: string | null;
  kind: CategoryKind;
  description: string | null;
}

/* ------------------------------------------------------------------ */
/* Resources                                                           */
/* ------------------------------------------------------------------ */

/**
 * Extension compatible de `ClientResource` : tous les champs historiques
 * (slug, name, description…) gardent leur nom, les nouveaux s'ajoutent.
 */
export interface ResourceView {
  slug: string;
  name: string;
  /** Slug de catégorie — string large pour accueillir les catégories Firestore. */
  category: string;
  /** Nom d'affichage résolu (traduction catalogue ou nom Firestore). */
  categoryLabel: string;
  type: ResourceType;
  level: ResourceLevel;
  pricing: ResourcePricing;
  /** Langues dans lesquelles la ressource elle-même est utilisable. */
  languages: string[];
  /** Site officiel réel — seule destination du bouton principal. */
  url: string;
  /** Domaine d'affichage, ex. « canva.com ». */
  domain: string;
  tags: string[];
  featured: boolean;
  recommended: boolean;
  popular: boolean;
  /** Date d'ajout (ISO). */
  dateAdded: string;
  /** Dernière mise à jour (ISO). */
  lastUpdated: string;
  /** Description courte — carte + SEO (nom historique conservé). */
  description: string;
  /** Description détaillée — fiche. */
  long: RichBlock[];
  /** Description détaillée en texte brut — recherche. */
  longPlain: string;
  /** Fonctionnalités principales — 3 à 4 points concrets. */
  features: string[];
  /** Pourquoi BAYONDY recommande cette ressource. */
  why: string;
  /** Logo Firestore (URL directe https), sinon null. */
  logoUrl: string | null;
  logoAlt: string | null;
  source: "firestore" | "catalog";
}

/* ------------------------------------------------------------------ */
/* Projets                                                             */
/* ------------------------------------------------------------------ */

export interface ProjectImageView {
  url: string;
  alt: string;
}

/** Statut de projet — aligné sur FirestoreProjectStatus (clés UI). */
export type ProjectStatus = "inProgress" | "completed" | "archived";

export interface ProjectView {
  slug: string;
  name: string;
  category: string | null;
  categoryLabel: string | null;
  status: ProjectStatus;
  description: string;
  long: RichBlock[];
  longPlain: string;
  cover: ProjectImageView | null;
  gallery: ProjectImageView[];
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  tags: string[];
  featured: boolean;
  dateCreated: string;
  lastUpdated: string;
  source: "firestore" | "catalog";
}
