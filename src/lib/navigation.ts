import type { Locale } from "./i18n";
import { getDictionary } from "@/data/translations";
import { AKADEMI_URL } from "@/data/site";

/**
 * Identifiants des sections de la landing page, localisés par langue
 * (ancres SEO-friendly : /fr#projets, /ht#pwoje, /en#projects…).
 */
export function sectionIds(locale: Locale) {
  switch (locale) {
    case "ht":
      return {
        univers: "eksplore",
        akademi: "akademi",
        community: "kominote",
        projects: "pwoje",
        resources: "resous",
        networks: "rezo",
      } as const;
    case "en":
      return {
        univers: "explore",
        akademi: "akademi",
        community: "community",
        projects: "projects",
        resources: "resources",
        networks: "networks",
      } as const;
    default:
      return {
        univers: "univers",
        akademi: "akademi",
        community: "communaute",
        projects: "projets",
        resources: "ressources",
        networks: "reseaux",
      } as const;
  }
}

export interface NavItem {
  label: string;
  href: string;
  section:
    | "home"
    | "univers"
    | "akademi"
    | "community"
    | "projects"
    | "resources"
    | "socials";
}

/**
 * Navigation principale — conforme au brief HUB : BAYONDY (logo),
 * Resources, Projects, Akademi (bouton orange du header), Community,
 * Socials, Language. Les univers restent joignables via « Eksplore ».
 */
export function navItems(locale: Locale): NavItem[] {
  const t = getDictionary(locale).nav;
  const ids = sectionIds(locale);
  const base = `/${locale}`;
  return [
    { label: t.home, href: base, section: "home" },
    { label: t.explore, href: `${base}#${ids.univers}`, section: "univers" },
    /* BAYONDY RESOURCES — véritable page catalogue. */
    { label: t.resources, href: `${base}/resources`, section: "resources" },
    /* BAYONDY PROJETS — véritable page projets. */
    { label: t.projects, href: `${base}/projects`, section: "projects" },
    { label: t.community, href: `${base}#${ids.community}`, section: "community" },
    { label: t.socials, href: `${base}#${ids.networks}`, section: "socials" },
  ];
}

export function akademiExternalLabel(locale: Locale): string {
  return getDictionary(locale).a11y.externalLink;
}

export const AKADEMI_LINK = AKADEMI_URL;
