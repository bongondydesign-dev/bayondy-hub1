import type { Locale } from "@/lib/i18n";
import type {
  ResourceCategory,
  ResourceLevel,
  ResourcePricing,
  ResourceType,
} from "@/data/resources";

/** Statuts de projet — alignés sur Firestore (clés UI). */
export type ProjectStatusKey = "inProgress" | "completed" | "archived";

/** Catégories de projets du catalogue de repli. */
export type ProjectCategoryKey =
  | "web"
  | "ai"
  | "education"
  | "content"
  | "saas"
  | "outils";

/**
 * Contrat unique des traductions BAYONDY HUB.
 * Chaque fichier de locale (ht / fr / en) doit satisfaire ce type — la
 * compilation échoue si une clé manque dans une langue.
 */
export interface Dictionary {
  locale: Locale;
  meta: {
    title: string;
    description: string;
  };
  a11y: {
    skipToContent: string;
    openMenu: string;
    closeMenu: string;
    mainNav: string;
    languageNav: string;
    externalLink: string;
  };
  nav: {
    home: string;
    explore: string;
    akademi: string;
    community: string;
    projects: string;
    resources: string;
    socials: string;
  };
  hero: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    titleAccent: string;
    description: string;
    primaryCta: string;
    secondaryCta: string;
    note: string;
  };
  brand: {
    eyebrow: string;
    title: string;
    body: string[];
    pillars: { title: string; text: string }[];
    quote: string;
  };
  univers: {
    eyebrow: string;
    title: string;
    description: string;
    items: Record<
      "web" | "gaming" | "ai" | "money" | "projects" | "resources",
      { title: string; description: string; cta: string; tag: string }
    >;
  };
  akademi: {
    eyebrow: string;
    titleLine1: string;
    titleLine2: string;
    titleAccent: string;
    body: string;
    compareTitle: string;
    hubLabel: string;
    hubTag: string;
    hubPoints: string[];
    akademiLabel: string;
    akademiTag: string;
    akademiPoints: string[];
    cta: string;
    urlLabel: string;
    disclaimer: string;
  };
  community: {
    eyebrow: string;
    title: string;
    body: string;
    values: { title: string; text: string }[];
    ctaLabel: string;
    ctaPending: string;
    ctaPendingNote: string;
  };
  projects: {
    eyebrow: string;
    title: string;
    description: string;
    emptyTitle: string;
    emptyBody: string;
    emptyTag: string;
  };
  /** Page PROJETS complète (/[locale]/projects) + fiches. */
  projectsPage: {
    metaTitle: string;
    metaDescription: string;
    hero: {
      eyebrow: string;
      titleLine1: string;
      titleLine2: string;
      titleAccent: string;
      intro: string;
    };
    statusNames: Record<ProjectStatusKey, string>;
    categoryNames: Record<ProjectCategoryKey, string>;
    card: {
      statusLabel: string;
      techLabel: string;
      viewProject: string;
      featuredLabel: string;
    };
    detail: {
      backLabel: string;
      breadcrumbLabel: string;
      presentationLabel: string;
      galleryLabel: string;
      techLabel: string;
      linksLabel: string;
      visitLabel: string;
      githubLabel: string;
      createdLabel: string;
      updatedLabel: string;
      similarTitle: string;
      disclaimer: string;
      unavailableTitle: string;
      unavailableBody: string;
    };
    emptyTitle: string;
    emptyBody: string;
    emptyTag: string;
  };
  resources: {
    /** Métadonnées SEO de la page catalogue. */
    metaTitle: string;
    metaDescription: string;
    hero: {
      eyebrow: string;
      titleLine1: string;
      titleLine2: string;
      titleAccent: string;
      intro: string;
    };
    search: {
      label: string;
      placeholder: string;
      clear: string;
    };
    library: {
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
      categoriesLabel: string;
    };
    card: {
      access: string;
      free: string;
      freemium: string;
      recommended: string;
      featured: string;
      newLabel: string;
    };
    categoryNames: Record<ResourceCategory, string>;
    typeNames: Record<ResourceType, string>;
    levelNames: Record<ResourceLevel, string>;
    pricingNames: Record<ResourcePricing, string>;
    /** Chapitre RESOURCES de la page d'accueil. */
    home: {
      eyebrow: string;
      title: string;
      description: string;
      picksLabel: string;
      ctaTitle: string;
      ctaBody: string;
      cta: string;
    };
    featured: {
      eyebrow: string;
      whyLabel: string;
      cta: string;
      detail: string;
    };
    day: {
      eyebrow: string;
      whyLabel: string;
      cta: string;
    };
    popular: {
      eyebrow: string;
      title: string;
      description: string;
    };
    newest: {
      eyebrow: string;
      title: string;
      description: string;
      addedLabel: string;
    };
    detail: {
      backLabel: string;
      breadcrumbLabel: string;
      featuresTitle: string;
      officialNote: string;
      disclaimer: string;
      metaCategory: string;
      metaType: string;
      metaLevel: string;
      metaLanguages: string;
      metaPricing: string;
      metaAdded: string;
      metaUpdated: string;
      similarTitle: string;
      unavailableTitle: string;
      unavailableBody: string;
    };
    akademi: {
      eyebrow: string;
      title: string;
      body: string;
    };
  };
  socials: {
    eyebrow: string;
    title: string;
    description: string;
    pending: string;
    pendingYT: string;
    pendingAria: string;
  };
  finalCta: {
    eyebrow: string;
    titleA: string;
    titleAccent: string;
    titleB: string;
    body: string;
    primary: string;
    secondary: string;
  };
  footer: {
    tagline: string;
    blurb: string;
    navTitle: string;
    ecosystemTitle: string;
    infosTitle: string;
    statusLabel: string;
    statusValue: string;
    rights: string;
    version: string;
  };
}
