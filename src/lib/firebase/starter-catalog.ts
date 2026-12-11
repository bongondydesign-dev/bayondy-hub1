"use client";

import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { resourceCategories, resources, type Resource } from "@/data/resources";
import { getDictionary, type Dictionary } from "@/data/translations";
import { legacyProjectViews } from "@/lib/content/legacy";
import type { Locale } from "@/lib/i18n";
import { requireDb, saveSiteSettings, stripUndefined } from "./admin-data";
import { handleFirestoreError, OperationType } from "./errors";

/**
 * Importation explicite (à la demande uniquement — jamais automatique au
 * chargement) du catalogue initial BAYONDY vers Firestore :
 *   - 15 catégories (10 resources + 5 projets)
 *   - 33 resources trilingues
 *   - 2 projets BAYONDY (AKADEMI + HUB)
 *   - settings/site (catalogSeeded: true)
 *
 * Respecte strictement firestore.rules : vérifie getDoc et ne crée que
 * les documents manquants (createdAt == serverTimestamp(), updatedAt ==
 * serverTimestamp()). Les documents déjà présents sont conservés intacts.
 */

const TYPE_TO_FIRESTORE: Record<Resource["type"], string> = {
  outil: "Tool",
  site: "Website",
  cours: "Course",
  ebook: "Ebook",
  template: "Template",
  logiciel: "Software",
  article: "Article",
  kit: "Kit",
  ressource: "Other",
};

const LEVEL_TO_FIRESTORE: Record<Resource["level"], string> = {
  debutant: "Beginner",
  intermediaire: "Intermediate",
  avance: "Advanced",
  tous: "AllLevels",
};

const PRICING_TO_FIRESTORE: Record<Resource["pricing"], string> = {
  gratuit: "Free",
  freemium: "Freemium",
  "gratuit-inscription": "FreeWithRegistration",
  payant: "Paid",
};

const STATUS_TO_FIRESTORE: Record<string, string> = {
  inProgress: "InProgress",
  completed: "Completed",
  archived: "Archived",
};

const PROJECT_CATEGORY_DEFS = [
  { slug: "ai", icon: "sparkles", type: "Project", order: 10 },
  { slug: "education", icon: "graduation-cap", type: "Both", order: 20 },
  { slug: "content", icon: "film", type: "Project", order: 30 },
  { slug: "saas", icon: "layers", type: "Project", order: 40 },
  { slug: "outils", icon: "zap", type: "Project", order: 50 },
];

const RESOURCE_CATEGORY_ORDER: Record<string, number> = {
  ia: 10,
  web: 20,
  design: 30,
  developpement: 40,
  creation: 50,
  etudes: 60,
  freelance: 70,
  entrepreneuriat: 80,
  productivite: 90,
  gaming: 100,
};

const RESOURCE_CATEGORY_ICON: Record<string, string> = {
  ia: "bot",
  web: "globe",
  design: "palette",
  developpement: "code",
  creation: "clapperboard",
  etudes: "graduation-cap",
  freelance: "briefcase",
  entrepreneuriat: "rocket",
  productivite: "zap",
  gaming: "gamepad2",
};

function paragraphsToBlocks(text: string) {
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => ({ kind: "para" as const, text: part }));
}

function htmlToText(html: string): string {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

async function createIfMissing(
  collectionName: string,
  docId: string,
  payload: Record<string, unknown>,
): Promise<boolean> {
  const db = requireDb();
  const path = `${collectionName}/${docId}`;
  try {
    const ref = doc(db, collectionName, docId);
    const snap = await getDoc(ref);
    if (snap.exists()) return false;
    await setDoc(ref, {
      ...stripUndefined(payload),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return true;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function importStarterCategories(): Promise<number> {
  const tFr = getDictionary("fr");
  const tHt = getDictionary("ht");
  const tEn = getDictionary("en");

  let created = 0;

  for (const cat of resourceCategories) {
    const ok = await createIfMissing("categories", `cat_${cat.id}`, {
      name: tFr.resources.categoryNames[cat.id],
      slug: cat.id,
      description: null,
      icon: RESOURCE_CATEGORY_ICON[cat.id] ?? "book-open",
      type: cat.id === "web" ? "Both" : "Resource",
      order: RESOURCE_CATEGORY_ORDER[cat.id] ?? 200,
      published: true,
      locales: {
        ht: { name: tHt.resources.categoryNames[cat.id] },
        fr: { name: tFr.resources.categoryNames[cat.id] },
        en: { name: tEn.resources.categoryNames[cat.id] },
      },
    });
    if (ok) created += 1;
  }

  for (const def of PROJECT_CATEGORY_DEFS) {
    const key = def.slug as keyof Dictionary["projectsPage"]["categoryNames"];
    const ok = await createIfMissing("categories", `cat_${def.slug}`, {
      name: tFr.projectsPage.categoryNames[key],
      slug: def.slug,
      description: null,
      icon: def.icon,
      type: def.type,
      order: def.order,
      published: true,
      locales: {
        ht: { name: tHt.projectsPage.categoryNames[key] },
        fr: { name: tFr.projectsPage.categoryNames[key] },
        en: { name: tEn.projectsPage.categoryNames[key] },
      },
    });
    if (ok) created += 1;
  }

  return created;
}

export async function importStarterCatalog(): Promise<{
  categories: number;
  resources: number;
  projects: number;
}> {
  const categories = await importStarterCategories();
  const categoryNames = getDictionary("fr").resources.categoryNames;

  let resCreated = 0;
  for (const resource of resources) {
    const ht = resource.text.ht;
    const ok = await createIfMissing("resources", `res_${resource.slug}`, {
      title: resource.name,
      slug: resource.slug,
      shortDescription: ht.description.slice(0, 500),
      description: paragraphsToBlocks(ht.longDescription).slice(0, 100),
      categoryId: `cat_${resource.category}`,
      categorySlug: resource.category,
      categoryName: categoryNames[resource.category],
      type: TYPE_TO_FIRESTORE[resource.type] ?? "Other",
      level: LEVEL_TO_FIRESTORE[resource.level] ?? "AllLevels",
      pricing: PRICING_TO_FIRESTORE[resource.pricing] ?? "Free",
      language: resource.languages.slice(0, 20),
      officialUrl: resource.url,
      logoUrl: null,
      coverImageUrl: null,
      tags: resource.tags.slice(0, 30),
      features: ht.features.slice(0, 50),
      whyRecommended: ht.whyRecommended.slice(0, 2000),
      featured: Boolean(resource.featured),
      recommended: Boolean(resource.recommended),
      popular: Boolean(resource.popular),
      published: true,
      dateAdded: resource.dateAdded,
      locales: {
        ht: {
          shortDescription: resource.text.ht.description,
          description: paragraphsToBlocks(resource.text.ht.longDescription),
          features: resource.text.ht.features,
          whyRecommended: resource.text.ht.whyRecommended,
        },
        fr: {
          shortDescription: resource.text.fr.description,
          description: paragraphsToBlocks(resource.text.fr.longDescription),
          features: resource.text.fr.features,
          whyRecommended: resource.text.fr.whyRecommended,
        },
        en: {
          shortDescription: resource.text.en.description,
          description: paragraphsToBlocks(resource.text.en.longDescription),
          features: resource.text.en.features,
          whyRecommended: resource.text.en.whyRecommended,
        },
      },
    });
    if (ok) resCreated += 1;
  }

  let projCreated = 0;
  const projectCategorySlug: Record<string, string> = {
    akademi: "education",
    hub: "web",
  };
  for (const slug of ["akademi", "hub"] as const) {
    const views = (["ht", "fr", "en"] as Locale[]).map((locale) => ({
      locale,
      view: legacyProjectViews(locale).find((p) => p.slug === slug)!,
    }));
    const ref = views[0].view;
    const catSlug = projectCategorySlug[slug];
    const catKey = catSlug as keyof Dictionary["projectsPage"]["categoryNames"];
    const catName = getDictionary("fr").projectsPage.categoryNames[catKey] ?? "Web";
    const ok = await createIfMissing("projects", `proj_${slug}`, {
      title: ref.name,
      slug,
      shortDescription: ref.description.slice(0, 500),
      description: ref.long
        .filter((b) => b.kind === "para")
        .map((b) => ({ kind: "para" as const, text: htmlToText(b.html) })),
      categoryId: `cat_${catSlug}`,
      categorySlug: catSlug,
      categoryName: catName,
      status: STATUS_TO_FIRESTORE[ref.status] ?? "InProgress",
      coverImageUrl: null,
      gallery: [],
      projectUrl: ref.projectUrl,
      githubUrl: ref.githubUrl,
      technologies: ref.technologies,
      tags: ref.tags,
      featured: ref.featured,
      published: true,
      dateCreated: ref.dateCreated,
      locales: Object.fromEntries(
        views.map(({ locale, view }) => [
          locale,
          {
            shortDescription: view.description,
            description: view.long
              .filter((b) => b.kind === "para")
              .map((b) => ({ kind: "para" as const, text: htmlToText(b.html) })),
          },
        ]),
      ),
    });
    if (ok) projCreated += 1;
  }

  await saveSiteSettings({
    siteName: "BAYONDY HUB",
    defaultLocale: "ht",
    locales: ["ht", "fr", "en"],
    catalogSeeded: true,
  });

  return { categories, resources: resCreated, projects: projCreated };
}
