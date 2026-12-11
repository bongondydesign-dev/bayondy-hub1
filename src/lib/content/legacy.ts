import { resourceCategories, resources, type Resource } from "@/data/resources";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { plainTextToRich } from "./adapters";
import type { CategoryView, ProjectView, ResourceView } from "./model";

/**
 * Pont entre le catalogue intégré (`src/data/resources`) et le modèle
 * de vue. Ce catalogue est le MODE REPLI du site : tant que Firebase
 * n'est pas configuré (ou en cas d'échec Firestore), le HUB continue
 * d'afficher ses 33 ressources réelles trilingues, inchangées.
 */

export function legacyResourceToView(
  resource: Resource,
  locale: Locale,
): ResourceView {
  const t = getDictionary(locale);
  const text = resource.text[locale];

  return {
    slug: resource.slug,
    name: resource.name,
    category: resource.category,
    categoryLabel: t.resources.categoryNames[resource.category],
    type: resource.type,
    level: resource.level,
    pricing: resource.pricing,
    languages: resource.languages,
    url: resource.url,
    domain: resource.domain,
    tags: resource.tags,
    featured: Boolean(resource.featured),
    recommended: Boolean(resource.recommended),
    popular: Boolean(resource.popular),
    dateAdded: resource.dateAdded,
    lastUpdated: resource.dateAdded,
    description: text.description,
    long: plainTextToRich(text.longDescription),
    longPlain: text.longDescription,
    features: text.features,
    why: text.whyRecommended,
    logoUrl: null,
    logoAlt: null,
    source: "catalog",
  };
}

export function legacyResourceViews(locale: Locale): ResourceView[] {
  return resources.map((resource) => legacyResourceToView(resource, locale));
}

/**
 * Catégories de repli — resources : les dix catégories historiques du
 * catalogue ; projets : les univers documentés dans le brief. Les noms
 * restent traduits via le dictionnaire.
 */
export function legacyResourceCategories(locale: Locale): CategoryView[] {
  const t = getDictionary(locale);
  return resourceCategories.map((category) => ({
    slug: category.id,
    name: t.resources.categoryNames[category.id],
    icon: category.id,
    kind: "resource" as const,
    description: null,
  }));
}

export function legacyProjectCategories(locale: Locale): CategoryView[] {
  const t = getDictionary(locale);
  const names = t.projectsPage.categoryNames;
  const ids = Object.keys(names) as (keyof typeof names)[];
  return ids.map((id) => ({
    slug: id,
    name: names[id],
    icon: id,
    kind: "project" as const,
    description: null,
  }));
}

/* ------------------------------------------------------------------ */
/* Projets de repli — uniquement de vrais projets BAYONDY              */
/* ------------------------------------------------------------------ */

/**
 * Tant que Firebase n'est pas configuré, la page Projets affiche ces deux
 * réalisations réelles de l'écosystème (l'une publique, l'autre le HUB
 * lui-même). Dès que des projets sont publiés dans Firestore, ils
 * remplacent intégralement ce repli.
 */
const FALLBACK_PROJECTS: Record<Locale, ProjectView[]> = {
  ht: [
    {
      slug: "akademi",
      name: "BAYONDY AKADEMI",
      category: "education",
      categoryLabel: "Edikasyon",
      status: "inProgress",
      description:
        "Platfòm edikasyon ofisyèl BAYONDY : fòmasyon estriktire, kont etidyan ak swivi pwogresyon — an kreyòl.",
      long: [
        {
          kind: "para",
          html: "BAYONDY AKADEMI se platfòm fòmasyon ekosistèm nan. Li akeyi kont etidyan yo, fòmasyon videyo estriktire, epi yon espas administrasyon pou ekip lan — tout an kreyòl ayisyen.",
        },
        {
          kind: "para",
          html: "HUB la we w chemen an ; AKADEMI se kote aprantisaj rèl la fèt. De espas sa yo konplète youn lòt, san doublon.",
        },
      ],
      longPlain:
        "BAYONDY AKADEMI se platfòm fòmasyon ekosistèm nan : kont etidyan, fòmasyon videyo, swivi pwogresyon.",
      cover: null,
      gallery: [],
      projectUrl: "https://bayondy.vercel.app",
      githubUrl: null,
      technologies: [],
      tags: ["akademi", "fòmasyon", "edikasyon", "videyo", "kreyòl"],
      featured: true,
      dateCreated: "2025-01-01",
      lastUpdated: "2025-01-01",
      source: "catalog",
    },
    {
      slug: "hub",
      name: "BAYONDY HUB",
      category: "web",
      categoryLabel: "Web",
      status: "inProgress",
      description:
        "Pòt ofisyèl ekosistèm nan : resous, pwojè, AKADEMI, kominote ak rezo — nan twa lang, san koute.",
      long: [
        {
          kind: "para",
          html: "BAYONDY HUB se pòt antre dijital ekosistèm nan. Li oryante chon vizitè bò bon inivè : bibliyotèk RESOURCES la, pwojè yo, AKADEMI, kominote a ak rezo ofisyèl yo.",
        },
        {
          kind: "para",
          html: "Sit la bati sou Next.js ak Tailwind CSS, sèvi ak Firebase kòm baz done — tout kontni RESOURCES ak PROJETS jere san manyen kòd la.",
        },
      ],
      longPlain:
        "BAYONDY HUB se pòt antre dijital ekosistèm nan : resous, pwojè, AKADEMI, kominote, rezo.",
      cover: null,
      gallery: [],
      projectUrl: null,
      githubUrl: null,
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase"],
      tags: ["hub", "pòtay", "portail", "next.js", "firebase"],
      featured: false,
      dateCreated: "2025-06-01",
      lastUpdated: "2025-06-01",
      source: "catalog",
    },
  ],
  fr: [
    {
      slug: "akademi",
      name: "BAYONDY AKADEMI",
      category: "education",
      categoryLabel: "Éducation",
      status: "inProgress",
      description:
        "La plateforme éducative officielle BAYONDY : formations structurées, comptes étudiants et suivi de progression — en créole.",
      long: [
        {
          kind: "para",
          html: "BAYONDY AKADEMI est la plateforme de formation de l'écosystème. Elle accueille les comptes étudiants, des formations vidéo structurées et un espace d'administration pour l'équipe — le tout en créole haïtien.",
        },
        {
          kind: "para",
          html: "Le HUB montre le chemin ; AKADEMI, c'est là que l'apprentissage a réellement lieu. Les deux espaces se complètent, sans doublon.",
        },
      ],
      longPlain:
        "BAYONDY AKADEMI est la plateforme de formation de l'écosystème : comptes étudiants, formations vidéo structurées, suivi de progression.",
      cover: null,
      gallery: [],
      projectUrl: "https://bayondy.vercel.app",
      githubUrl: null,
      technologies: [],
      tags: ["akademi", "formation", "éducation", "vidéo", "créole"],
      featured: true,
      dateCreated: "2025-01-01",
      lastUpdated: "2025-01-01",
      source: "catalog",
    },
    {
      slug: "hub",
      name: "BAYONDY HUB",
      category: "web",
      categoryLabel: "Web",
      status: "inProgress",
      description:
        "Le portail officiel de l'écosystème : resources, projets, AKADEMI, communauté et réseaux — en trois langues, sans friction.",
      long: [
        {
          kind: "para",
          html: "BAYONDY HUB est la porte d'entrée numérique de l'écosystème. Il oriente chaque visiteur vers le bon univers : la bibliothèque RESOURCES, les projets, AKADEMI, la communauté et les réseaux officiels.",
        },
        {
          kind: "para",
          html: "Le site est construit sur Next.js et Tailwind CSS, avec Firebase comme base de données — tout le contenu RESOURCES et PROJETS se gère sans toucher au code.",
        },
      ],
      longPlain:
        "BAYONDY HUB est la porte d'entrée numérique de l'écosystème : resources, projets, AKADEMI, communauté, réseaux.",
      cover: null,
      gallery: [],
      projectUrl: null,
      githubUrl: null,
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase"],
      tags: ["hub", "portail", "porte", "next.js", "firebase"],
      featured: false,
      dateCreated: "2025-06-01",
      lastUpdated: "2025-06-01",
      source: "catalog",
    },
  ],
  en: [
    {
      slug: "akademi",
      name: "BAYONDY AKADEMI",
      category: "education",
      categoryLabel: "Education",
      status: "inProgress",
      description:
        "BAYONDY's official learning platform: structured courses, student accounts and progress tracking — in Haitian Creole.",
      long: [
        {
          kind: "para",
          html: "BAYONDY AKADEMI is the learning platform of the ecosystem. It hosts student accounts, structured video courses and an administration space for the team — all in Haitian Creole.",
        },
        {
          kind: "para",
          html: "The HUB shows the way; AKADEMI is where the actual learning happens. The two spaces complete each other, with no overlap.",
        },
      ],
      longPlain:
        "BAYONDY AKADEMI is the learning platform of the ecosystem: student accounts, structured video courses, progress tracking.",
      cover: null,
      gallery: [],
      projectUrl: "https://bayondy.vercel.app",
      githubUrl: null,
      technologies: [],
      tags: ["akademi", "learning", "education", "video", "creole"],
      featured: true,
      dateCreated: "2025-01-01",
      lastUpdated: "2025-01-01",
      source: "catalog",
    },
    {
      slug: "hub",
      name: "BAYONDY HUB",
      category: "web",
      categoryLabel: "Web",
      status: "inProgress",
      description:
        "The official gateway of the ecosystem: resources, projects, AKADEMI, community and socials — in three languages, zero friction.",
      long: [
        {
          kind: "para",
          html: "BAYONDY HUB is the digital gateway of the ecosystem. It points every visitor to the right universe: the RESOURCES library, the projects, AKADEMI, the community and the official socials.",
        },
        {
          kind: "para",
          html: "The site is built on Next.js and Tailwind CSS, with Firebase as the data layer — all RESOURCES and PROJECTS content is managed without touching the code.",
        },
      ],
      longPlain:
        "BAYONDY HUB is the digital gateway of the ecosystem: resources, projects, AKADEMI, community, socials.",
      cover: null,
      gallery: [],
      projectUrl: null,
      githubUrl: null,
      technologies: ["Next.js", "TypeScript", "Tailwind CSS", "Firebase"],
      tags: ["hub", "gateway", "portal", "next.js", "firebase"],
      featured: false,
      dateCreated: "2025-06-01",
      lastUpdated: "2025-06-01",
      source: "catalog",
    },
  ],
};

export function legacyProjectViews(locale: Locale): ProjectView[] {
  return FALLBACK_PROJECTS[locale];
}
