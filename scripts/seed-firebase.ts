/**
 * SEED FIREBASE BAYONDY HUB — migration du catalogue intégré vers Firestore.
 *
 * Transfère vers Firestore :
 *   — les 33 ressources trilingues du catalogue (src/data/resources) ;
 *   — les 15 catégories (10 resources + 5 projets, noms trilingues) ;
 *   — les 2 projets réels BAYONDY (AKADEMI + HUB) ;
 *   — un document settings/site.
 *
 * IDEMPOTENCE : identifiants stables `res_<slug>` / `proj_<slug>` /
 * `cat_<slug>` + fusion (merge) — relançable sans créer de doublons.
 * Le champ `published` d'un document existant est PRÉSERVÉ : si vous
 * avez dépublié une ressource depuis la console, relancer le seed ne
 * la republie pas. Seul le contenu éditorial est rafraîchi.
 *
 * TIMESTAMPS : createdAt / updatedAt sont de vrais Timestamps Firestore
 * (serverTimestamp) ; createdAt n'est écrit qu'à la création.
 *
 * Usage :
 *   1. Créer une clé de compte de service (console Firebase →
 *      Paramètres du projet → Comptes de service → Générer une clé
 *      privée au format JSON) et la référencer :
 *        export GOOGLE_APPLICATION_CREDENTIALS=/chemin/compte-service.json
 *      — ou coller le JSON entier dans FIREBASE_SERVICE_ACCOUNT_JSON.
 *   2. Vérifier à sec (aucune écriture) :  npm run seed:firebase -- --dry-run
 *   3. Écrire :                            npm run seed:firebase
 *
 * Optionnel : FIREBASE_ADMIN_UID=<uid> crée aussi admins/{uid}
 * (rôle administrateur, cf. docs/GUIDE-FIREBASE.md §6).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cert, getApps, initializeApp, type App } from "firebase-admin/app";
import { FieldValue, getFirestore, type Firestore } from "firebase-admin/firestore";
import { resources, type Resource } from "../src/data/resources";
import { resourceCategories } from "../src/data/resources";
import { getDictionary, type Dictionary } from "../src/data/translations";
import { legacyProjectViews } from "../src/lib/content/legacy";
import type { Locale } from "../src/lib/i18n";

/* ------------------------------------------------------------------ */
/* Environnement — .env.local lu à défaut, sans dépendance dotenv      */
/* ------------------------------------------------------------------ */

function loadEnvFile() {
  for (const name of [".env.local", ".env"]) {
    try {
      const raw = readFileSync(resolve(process.cwd(), name), "utf8");
      for (const line of raw.split("\n")) {
        const match = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
        if (match && !process.env[match[1]]) {
          process.env[match[1]] = match[2].replace(/^["']|["']$/g, "");
        }
      }
    } catch {
      /* fichier absent : on ignore */
    }
  }
}
loadEnvFile();

const DRY_RUN = process.argv.includes("--dry-run");
const IS_EMULATOR = Boolean(process.env.FIRESTORE_EMULATOR_HOST);
const PROJECT_ID = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "";
const CREDENTIALS_PATH = process.env.GOOGLE_APPLICATION_CREDENTIALS || "";
const CREDENTIALS_JSON = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || "";
const ADMIN_UID = process.env.FIREBASE_ADMIN_UID || "";

/* ------------------------------------------------------------------ */
/* Correspondances catalogue (clés UI) → valeurs Firestore (brief)     */
/* ------------------------------------------------------------------ */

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

const LOCALES: Locale[] = ["ht", "fr", "en"];

/* ------------------------------------------------------------------ */
/* Catégories — ids stables, noms trilingues depuis les dictionnaires  */
/* ------------------------------------------------------------------ */

const PROJECT_CATEGORY_DEFS: {
  slug: string;
  icon: string;
  type: string;
  order: number;
}[] = [
  { slug: "ai", icon: "sparkles", type: "Project", order: 10 },
  { slug: "education", icon: "graduation-cap", type: "Both", order: 20 },
  { slug: "content", icon: "film", type: "Project", order: 30 },
  { slug: "saas", icon: "layers", type: "Project", order: 40 },
  { slug: "outils", icon: "zap", type: "Project", order: 50 },
];

const RESOURCE_CATEGORY_TYPE: Record<string, string> = {
  web: "Both",
};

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

const catId = (slug: string) => `cat_${slug}`;

interface CategoryPayload {
  name: string;
  slug: string;
  description: string | null;
  icon: string;
  type: string;
  order: number;
  published: boolean;
  locales: Record<string, { name: string }>;
}

function buildCategories(): CategoryPayload[] {
  const t = getDictionary("fr");
  const categories: CategoryPayload[] = [];

  for (const category of resourceCategories) {
    categories.push({
      name: t.resources.categoryNames[category.id],
      slug: category.id,
      description: null,
      icon: RESOURCE_CATEGORY_ICON[category.id] ?? "book-open",
      type: RESOURCE_CATEGORY_TYPE[category.id] ?? "Resource",
      order: RESOURCE_CATEGORY_ORDER[category.id] ?? 200,
      published: true,
      locales: {
        ht: { name: getDictionary("ht").resources.categoryNames[category.id] },
        fr: { name: t.resources.categoryNames[category.id] },
        en: { name: getDictionary("en").resources.categoryNames[category.id] },
      },
    });
  }

  for (const definition of PROJECT_CATEGORY_DEFS) {
    const names = {
      ht: getDictionary("ht").projectsPage.categoryNames[
        definition.slug as keyof Dictionary["projectsPage"]["categoryNames"]
      ],
      fr:
        t.projectsPage.categoryNames[
          definition.slug as keyof Dictionary["projectsPage"]["categoryNames"]
        ],
      en: getDictionary("en").projectsPage.categoryNames[
        definition.slug as keyof Dictionary["projectsPage"]["categoryNames"]
      ],
    };
    categories.push({
      name: names.fr,
      slug: definition.slug,
      description: null,
      icon: definition.icon,
      type: definition.type,
      order: definition.order,
      published: true,
      locales: { ht: { name: names.ht }, fr: { name: names.fr }, en: { name: names.en } },
    });
  }

  return categories;
}

/* ------------------------------------------------------------------ */
/* Resources — 33 entrées trilingues du catalogue                      */
/* ------------------------------------------------------------------ */

function paragraphsToBlocks(text: string) {
  return text
    .split(/\n{2,}/)
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => ({ kind: "para" as const, text: part }));
}

function localizedResourceText(resource: Resource, locale: Locale) {
  const text = resource.text[locale];
  return {
    shortDescription: text.description,
    description: paragraphsToBlocks(text.longDescription),
    features: text.features,
    whyRecommended: text.whyRecommended,
  };
}

interface ResourcePayload {
  title: string;
  slug: string;
  shortDescription: string;
  description: { kind: "para"; text: string }[];
  categoryId: string;
  categorySlug: string;
  categoryName: string;
  type: string;
  level: string;
  pricing: string;
  language: string[];
  officialUrl: string;
  logoUrl: string | null;
  coverImageUrl: string | null;
  tags: string[];
  features: string[];
  whyRecommended: string;
  featured: boolean;
  recommended: boolean;
  popular: boolean;
  published: boolean;
  dateAdded: string;
  locales: Record<string, ReturnType<typeof localizedResourceText>>;
}

function buildResourcePayload(resource: Resource): ResourcePayload {
  const ht = resource.text.ht;
  const categoryNames = getDictionary("fr").resources.categoryNames;
  return {
    title: resource.name,
    slug: resource.slug,
    shortDescription: ht.description,
    description: paragraphsToBlocks(ht.longDescription),
    categoryId: catId(resource.category),
    categorySlug: resource.category,
    categoryName: categoryNames[resource.category],
    type: TYPE_TO_FIRESTORE[resource.type],
    level: LEVEL_TO_FIRESTORE[resource.level],
    pricing: PRICING_TO_FIRESTORE[resource.pricing],
    language: resource.languages,
    officialUrl: resource.url,
    logoUrl: null,
    coverImageUrl: null,
    tags: resource.tags,
    features: ht.features,
    whyRecommended: ht.whyRecommended,
    featured: Boolean(resource.featured),
    recommended: Boolean(resource.recommended),
    popular: Boolean(resource.popular),
    published: true,
    dateAdded: resource.dateAdded,
    locales: {
      ht: localizedResourceText(resource, "ht"),
      fr: localizedResourceText(resource, "fr"),
      en: localizedResourceText(resource, "en"),
    },
  };
}

/* ------------------------------------------------------------------ */
/* Projets — 2 réalisations réelles (source : repli du site)           */
/* ------------------------------------------------------------------ */

const PROJECT_CATEGORY_SLUG: Record<string, string> = {
  akademi: "education",
  hub: "web",
};

/** Inverse l'échappement sûr des vues de repli → texte brut Firestore. */
function htmlToText(html: string): string {
  return html
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

interface ProjectPayload {
  title: string;
  slug: string;
  shortDescription: string;
  description: { kind: "para"; text: string }[];
  categoryId: string;
  categorySlug: string;
  categoryName: string | null;
  status: string;
  coverImageUrl: string | null;
  gallery: unknown[];
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  tags: string[];
  featured: boolean;
  published: boolean;
  dateCreated: string;
  locales: Record<string, { shortDescription: string; description: { kind: "para"; text: string }[] }>;
}

function buildProjectPayload(slug: "akademi" | "hub"): ProjectPayload {
  const views = LOCALES.map((locale) => ({
    locale,
    view: legacyProjectViews(locale).find((project) => project.slug === slug)!,
  }));
  const reference = views[0].view;

  const categorySlug = PROJECT_CATEGORY_SLUG[slug];
  const categoryName =
    getDictionary("fr").projectsPage.categoryNames[
      categorySlug as keyof Dictionary["projectsPage"]["categoryNames"]
    ] ?? null;

  return {
    title: reference.name,
    slug,
    shortDescription: reference.description,
    description: reference.long
      .filter((block) => block.kind === "para")
      .map((block) => ({ kind: "para" as const, text: htmlToText(block.html) })),
    categoryId: catId(categorySlug),
    categorySlug,
    categoryName,
    status: STATUS_TO_FIRESTORE[reference.status] ?? "InProgress",
    coverImageUrl: null,
    gallery: [],
    projectUrl: reference.projectUrl,
    githubUrl: reference.githubUrl,
    technologies: reference.technologies,
    tags: reference.tags,
    featured: reference.featured,
    published: true,
    dateCreated: reference.dateCreated,
    locales: Object.fromEntries(
      views.map(({ locale, view }) => [
        locale,
        {
          shortDescription: view.description,
          description: view.long
            .filter((block) => block.kind === "para")
            .map((block) => ({
              kind: "para" as const,
              text: htmlToText(block.html),
            })),
        },
      ]),
    ),
  };
}

/* ------------------------------------------------------------------ */
/* Écriture idempotte                                                  */
/* ------------------------------------------------------------------ */

async function writeDocument(
  db: Firestore,
  collectionName: string,
  docId: string,
  payload: Record<string, unknown>,
): Promise<"created" | "updated"> {
  const ref = db.collection(collectionName).doc(docId);
  const existing = await ref.get();

  if (!existing.exists) {
    await ref.set({
      ...payload,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    return "created";
  }

  /**
   * Document existant : on rafraîchit le contenu — seul le contenu
   * éditorial est écrasé ; `published` et `createdAt` sont conservés
   * (une dépublication manuelle n'est jamais annulée par le seed).
   */
  const previous = existing.data() as Record<string, unknown> | undefined;
  await ref.set(
    {
      ...payload,
      published:
        typeof previous?.published === "boolean" ? previous.published : true,
      updatedAt: FieldValue.serverTimestamp(),
    },
    { merge: true },
  );
  return "updated";
}

async function main() {
  const categories = buildCategories();
  const resourcePayloads = resources.map(buildResourcePayload);
  const projectPayloads = [
    buildProjectPayload("akademi"),
    buildProjectPayload("hub"),
  ];

  console.log("");
  console.log("BAYONDY HUB — seed Firebase");
  console.log("===========================");
  console.log(`  Projet Firebase : ${PROJECT_ID || "(MANQUANT)"}`);
  console.log(`  Credentials     : ${CREDENTIALS_JSON ? "JSON inline" : CREDENTIALS_PATH || "(MANQUANT)"}`);
  console.log(`  Mode            : ${DRY_RUN ? "DRY-RUN (aucune écriture)" : "écriture réelle"}`);
  console.log("");
  console.log(
    `  À écrire : ${categories.length} catégories · ${resourcePayloads.length} resources · ${projectPayloads.length} projets · 1 settings`,
  );
  console.log("");

  if (
    !DRY_RUN &&
    !IS_EMULATOR &&
    (!PROJECT_ID || (!CREDENTIALS_PATH && !CREDENTIALS_JSON))
  ) {
    console.error(
      [
        "SEED IMPOSSIBLE — configuration manquante.",
        "",
        "Variables requises (.env.local ou terminal) :",
        "  NEXT_PUBLIC_FIREBASE_PROJECT_ID      console.firebase.google.com → Paramètres du projet",
        "  GOOGLE_APPLICATION_CREDENTIALS       chemin du JSON de compte de service",
        "  — ou —",
        "  FIREBASE_SERVICE_ACCOUNT_JSON        contenu JSON du compte de service",
        "",
        "Créer la clé : console Firebase → Paramètres du projet →",
        "Comptes de service → Générer une clé privée (voir docs/GUIDE-FIREBASE.md §5).",
        "",
        "Test sans écriture : npm run seed:firebase -- --dry-run",
        "",
      ].join("\n"),
    );
    process.exit(1);
  }

  const counts = new Map<string, { created: number; updated: number }>([
    ["categories", { created: 0, updated: 0 }],
    ["resources", { created: 0, updated: 0 }],
    ["projects", { created: 0, updated: 0 }],
    ["settings", { created: 0, updated: 0 }],
    ["admins", { created: 0, updated: 0 }],
  ]);

  if (DRY_RUN) {
    console.log("Aperçu (3 premières resources) :");
    for (const payload of resourcePayloads.slice(0, 3)) {
      console.log(
        `  res_${payload.slug}  →  ${payload.title} [${payload.type}/${payload.level}/${payload.pricing}] cat=${payload.categorySlug}`,
      );
    }
    console.log("");
    console.log("DRY-RUN TERMINÉ — données valides, aucune écriture effectuée.");
    process.exit(0);
  }

  /* Initialisation Admin SDK — l'émulateur (FIRESTORE_EMULATOR_HOST)
     n'exige aucun credential ; en production, le compte de service. */
  const app: App =
    getApps()[0] ??
    initializeApp({
      ...(IS_EMULATOR
        ? {}
        : {
            credential: CREDENTIALS_JSON
              ? cert(JSON.parse(CREDENTIALS_JSON))
              : cert(resolve(CREDENTIALS_PATH)),
          }),
      projectId: PROJECT_ID,
    });
  const db = getFirestore(app);

  for (const category of categories) {
    const result = await writeDocument(
      db,
      "categories",
      catId(category.slug),
      category as unknown as Record<string, unknown>,
    );
    const bucket = counts.get("categories")!;
    bucket[result] += 1;
  }

  for (const payload of resourcePayloads) {
    const result = await writeDocument(
      db,
      "resources",
      `res_${payload.slug}`,
      payload as unknown as Record<string, unknown>,
    );
    const bucket = counts.get("resources")!;
    bucket[result] += 1;
  }

  for (const payload of projectPayloads) {
    const result = await writeDocument(
      db,
      "projects",
      `proj_${payload.slug}`,
      payload as unknown as Record<string, unknown>,
    );
    const bucket = counts.get("projects")!;
    bucket[result] += 1;
  }

  await writeDocument(
    db,
    "settings",
    "site",
    {
      siteName: "BAYONDY HUB",
      defaultLocale: "ht",
      locales: LOCALES,
      catalogSeeded: true,
    },
  );
  counts.set("settings", { created: counts.get("settings")!.created + 1, updated: 0 });

  if (ADMIN_UID) {
    const result = await writeDocument(
      db,
      "admins",
      ADMIN_UID,
      { role: "admin", addedVia: "seed" },
    );
    const bucket = counts.get("admins")!;
    bucket[result] += 1;
  }

  /* Vérification immédiate — lecture des collections écrites. */
  const [resourcesCount, projectsCount, categoriesCount] = await Promise.all([
    db.collection("resources").count().get(),
    db.collection("projects").count().get(),
    db.collection("categories").count().get(),
  ]);

  console.log("SEED TERMINÉ ✓");
  console.log("");
  console.log(
    `  categories : ${counts.get("categories")!.created} créées, ${counts.get("categories")!.updated} mises à jour`,
  );
  console.log(
    `  resources  : ${counts.get("resources")!.created} créées, ${counts.get("resources")!.updated} mises à jour`,
  );
  console.log(
    `  projects   : ${counts.get("projects")!.created} créés, ${counts.get("projects")!.updated} mis à jour`,
  );
  if (ADMIN_UID) console.log(`  admins     : admins/${ADMIN_UID} prêt`);
  console.log("");
  console.log(
    `  Vérification Firestore : resources=${resourcesCount.data().count} · projects=${projectsCount.data().count} · categories=${categoriesCount.data().count}`,
  );
  console.log("");
  console.log("Étapes suivantes :");
  console.log("  1. Déployer les règles :  firebase deploy --only firestore:rules");
  console.log("  2. Rebuild du site avec les variables Firebase (contenu statique) ;");
  console.log("     sinon le site reste sur le catalogue intégré en attendant.");
  console.log("");
}

main().catch((error) => {
  console.error("SEED ÉCHOUÉ :", error instanceof Error ? error.message : error);
  process.exit(1);
});
