import type { ResourceLevel, ResourcePricing, ResourceType } from "@/data/resources";
import {
  type FirestoreCategoryDoc,
  type FirestoreProjectDoc,
  type FirestoreResourceDoc,
  type FirestoreTimestamp,
  type RichTextBlock,
  timestampToIso,
} from "@/lib/firebase/firestore";
import type {
  CategoryKind,
  CategoryView,
  ProjectStatus,
  ProjectView,
  ResourceView,
  RichBlock,
} from "./model";

/**
 * Adaptateurs Firestore → vues du frontend. Fonctions pures, utilisables
 * côté serveur (build) ET côté navigateur (sections vivantes) — aucune
 * dépendance serveur ici.
 *
 * Sécurité : le texte Firestore est stocké en BRUT et est TOUJOURS
 * échappé ici avant d'être rendu en HTML — seuls <strong>, <em>, <code>
 * et <a> contrôlés existent, le reste est texte.
 */

import type { Locale } from "@/lib/i18n";
/* ------------------------------------------------------------------ */
/* Correspondances d'énumérations (valeurs Firestore → clés UI)        */
/* ------------------------------------------------------------------ */

/**
 * Les valeurs canoniques Firestore sont en PascalCase (schéma du brief).
 * Les clés historiques minuscules du premier seed restent tolérées pour
 * ne jamais casser l'affichage d'anciens documents.
 */
const TYPE_MAP: Record<string, ResourceType> = {
  Tool: "outil", tool: "outil",
  Website: "site", website: "site",
  Course: "cours", course: "cours",
  Ebook: "ebook", ebook: "ebook",
  Template: "template", template: "template",
  Software: "logiciel", software: "logiciel",
  Article: "article", article: "article",
  Kit: "kit", kit: "kit",
  Other: "ressource", other: "ressource",
};

const LEVEL_MAP: Record<string, ResourceLevel> = {
  Beginner: "debutant", beginner: "debutant",
  Intermediate: "intermediaire", intermediate: "intermediaire",
  Advanced: "avance", advanced: "avance",
  AllLevels: "tous", allLevels: "tous", alllevels: "tous",
};

const PRICING_MAP: Record<string, ResourcePricing> = {
  Free: "gratuit", free: "gratuit",
  Freemium: "freemium", freemium: "freemium",
  FreeWithRegistration: "gratuit-inscription", freeWithRegistration: "gratuit-inscription",
  Paid: "payant", paid: "payant",
};

const STATUS_MAP: Record<string, ProjectStatus> = {
  InProgress: "inProgress", inProgress: "inProgress",
  Completed: "completed", completed: "completed",
  Archived: "archived", archived: "archived",
};

const KIND_MAP: Record<string, CategoryKind> = {
  Resource: "resource", resource: "resource",
  Project: "project", project: "project",
  Both: "both", both: "both",
};

/* ------------------------------------------------------------------ */
/* Sécurité des URLs et du texte en ligne                              */
/* ------------------------------------------------------------------ */

/**
 * Toute URL provenant de Firestore est validée avant usage : seuls
 * http(s) passent. Le frontend ne fait jamais confiance au contenu.
 */
export function safeExternalUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const value = raw.trim();
  if (!value) return null;
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

export function domainOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url.replace(/^https?:\/\//, "").split("/")[0] ?? url;
  }
}

const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (char) => ESCAPES[char] ?? char);
}

/* ------------------------------------------------------------------ */
/* Blocs Firestore (texte brut) → blocs d'affichage (HTML sûr)         */
/* ------------------------------------------------------------------ */

export function richTextToRich(blocks: RichTextBlock[] | null | undefined): {
  long: RichBlock[];
  plain: string;
} {
  const long: RichBlock[] = [];
  const plainParts: string[] = [];

  for (const block of blocks ?? []) {
    if (block.kind === "list") {
      const items = block.items
        .filter((item) => item.trim())
        .map((item) => escapeHtml(item));
      if (items.length === 0) continue;
      long.push({ kind: "list", ordered: block.ordered, items });
      plainParts.push(block.items.join(" "));
    } else if (block.kind === "heading") {
      const html = escapeHtml(block.text);
      if (!html) continue;
      long.push({ kind: "heading", level: block.level === 4 ? 4 : 3, html });
      plainParts.push(block.text);
    } else if (block.kind === "quote") {
      const html = escapeHtml(block.text);
      if (!html) continue;
      long.push({ kind: "quote", html });
      plainParts.push(block.text);
    } else {
      const html = escapeHtml(block.text);
      if (!html) continue;
      long.push({ kind: "para", html });
      plainParts.push(block.text);
    }
  }

  return { long, plain: plainParts.join("\n\n") };
}

/** Texte simple (du catalogue intégré) → blocs d'affichage. */
export function plainTextToRich(text: string): RichBlock[] {
  const paragraphs = text.split(/\n{2,}/).map((part) => part.trim()).filter(Boolean);
  if (paragraphs.length === 0) return [];
  return paragraphs.map((part) => ({ kind: "para", html: escapeHtml(part) }));
}

/* ------------------------------------------------------------------ */
/* Résolution des textes par langue du HUB                             */
/* ------------------------------------------------------------------ */

interface ResolvedText {
  shortDescription: string;
  description: RichBlock[];
  features: string[];
  whyRecommended: string;
}

/**
 * Un document peut porter ses textes par langue (`locales`) : le seed
 * alimente ht / fr / en depuis le catalogue trilingue. Sans map (contenu
 * monolingue ajouté depuis la console), les champs racine s'appliquent.
 */
function resolveResourceText(
  doc: FirestoreResourceDoc,
  locale: Locale,
): ResolvedText {
  const root: ResolvedText = {
    shortDescription: doc.shortDescription,
    description: richTextToRich(doc.description).long,
    features: doc.features,
    whyRecommended: doc.whyRecommended,
  };
  const localized = doc.locales?.[locale];
  if (!localized) return root;
  return {
    shortDescription: localized.shortDescription || root.shortDescription,
    description: localized.description.length
      ? richTextToRich(localized.description).long
      : root.description,
    features: localized.features.length ? localized.features : root.features,
    whyRecommended: localized.whyRecommended || root.whyRecommended,
  };
}

function resolveProjectText(
  doc: FirestoreProjectDoc,
  locale: Locale,
): { shortDescription: string; long: RichBlock[] } {
  const rootLong = richTextToRich(doc.description).long;
  const localized = doc.locales?.[locale];
  if (!localized) {
    return { shortDescription: doc.shortDescription, long: rootLong };
  }
  return {
    shortDescription: localized.shortDescription || doc.shortDescription,
    long: localized.description.length
      ? richTextToRich(localized.description).long
      : rootLong,
  };
}

/* ------------------------------------------------------------------ */
/* Dates                                                               */
/* ------------------------------------------------------------------ */

/**
 * Les timestamps Firestore (createdAt / updatedAt) sont convertis en
 * ISO pour la vue ; `dateAdded` éditoriale reste une date simple.
 */
function isoOrNow(value: FirestoreTimestamp, fallback: string): string {
  return timestampToIso(value) ?? fallback;
}

/* ------------------------------------------------------------------ */
/* Document → vue                                                      */
/* ------------------------------------------------------------------ */

export function firestoreResourceToView(
  doc: FirestoreResourceDoc,
  locale: Locale,
): ResourceView {
  const url = safeExternalUrl(doc.officialUrl) ?? "";
  const text = resolveResourceText(doc, locale);
  const updated = isoOrNow(doc.updatedAt, doc.dateAdded ?? new Date().toISOString());

  return {
    slug: doc.slug,
    name: doc.title,
    category: doc.categorySlug ?? "autre",
    categoryLabel: doc.categoryName ?? "Autre",
    type: TYPE_MAP[doc.type] ?? "ressource",
    level: LEVEL_MAP[doc.level] ?? "tous",
    pricing: PRICING_MAP[doc.pricing] ?? "gratuit",
    languages: doc.language ?? [],
    url,
    domain: domainOf(url || ""),
    tags: doc.tags ?? [],
    featured: Boolean(doc.featured),
    recommended: Boolean(doc.recommended),
    popular: Boolean(doc.popular),
    dateAdded: doc.dateAdded ?? updated.slice(0, 10),
    lastUpdated: updated,
    description: text.shortDescription,
    long: text.description,
    longPlain: richTextToRich(doc.description).plain,
    features: text.features,
    why: text.whyRecommended,
    logoUrl: safeExternalUrl(doc.logoUrl),
    logoAlt: doc.logoUrl ? `Logo de ${doc.title}` : null,
    source: "firestore",
  };
}

export function firestoreProjectToView(
  doc: FirestoreProjectDoc,
  locale: Locale,
): ProjectView {
  const text = resolveProjectText(doc, locale);
  const updated = isoOrNow(
    doc.updatedAt,
    isoOrNow(doc.createdAt, new Date().toISOString()),
  );

  const gallery = doc.gallery
    .map((image, index) => ({
      url: safeExternalUrl(image.url) ?? "",
      alt: image.alt || `Visuel ${index + 1} — ${doc.title}`,
    }))
    .filter((image) => image.url !== "");

  const coverUrl = safeExternalUrl(doc.coverImageUrl);

  return {
    slug: doc.slug,
    name: doc.title,
    category: doc.categorySlug ?? null,
    categoryLabel: doc.categoryName ?? null,
    status: STATUS_MAP[doc.status] ?? "inProgress",
    description: text.shortDescription,
    long: text.long,
    longPlain: richTextToRich(doc.description).plain,
    cover: coverUrl
      ? { url: coverUrl, alt: doc.coverImageUrl ? `Visuel du projet ${doc.title}` : "" }
      : null,
    gallery,
    projectUrl: safeExternalUrl(doc.projectUrl),
    githubUrl: safeExternalUrl(doc.githubUrl),
    technologies: doc.technologies ?? [],
    tags: doc.tags ?? [],
    featured: Boolean(doc.featured),
    dateCreated: doc.dateCreated ?? isoOrNow(doc.createdAt, updated).slice(0, 10),
    lastUpdated: updated,
    source: "firestore",
  };
}

export function firestoreCategoryToView(
  doc: FirestoreCategoryDoc,
  locale: Locale = "ht",
): CategoryView {
  return {
    slug: doc.slug,
    name: doc.locales?.[locale]?.name || doc.name,
    icon: doc.icon ?? null,
    kind: KIND_MAP[doc.type] ?? "resource",
    description: doc.description ?? null,
  };
}
