import type { MetadataRoute } from "next";
import { locales, defaultLocale } from "@/lib/i18n";
import { SITE_URL } from "@/data/site";
import { getProjectSlugs, getResourceSlugs } from "@/lib/content";

// Requis pour output: "export" (déploiement statique) ; sans effet sinon.
export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const lastModified = new Date();

  /* Landing — les 3 langues, avec hreflang. */
  const homeEntries: MetadataRoute.Sitemap = locales.map((locale) => ({
    url: `${SITE_URL}/${locale}`,
    lastModified,
    changeFrequency: "weekly",
    priority: locale === defaultLocale ? 1 : 0.85,
    alternates: {
      languages: Object.fromEntries(
        locales.map((l) => [l, `${SITE_URL}/${l}`]),
      ),
    },
  }));

  /* Pages catalogue — resources et projets, par langue. */
  const indexEntries: MetadataRoute.Sitemap = (
    ["resources", "projects"] as const
  ).flatMap((section) =>
    locales.map((locale) => ({
      url: `${SITE_URL}/${locale}/${section}`,
      lastModified,
      changeFrequency: "weekly" as const,
      priority: locale === defaultLocale ? 0.9 : 0.8,
      alternates: {
        languages: Object.fromEntries(
          locales.map((l) => [l, `${SITE_URL}/${l}/${section}`]),
        ),
      },
    })),
  );

  /* Slugs publiés — CMS quand configuré, catalogue intégré sinon. */
  const [resourceSlugs, projectSlugs] = await Promise.all([
    getResourceSlugs(),
    getProjectSlugs(),
  ]);

  /* BAYONDY RESOURCES — une fiche par ressource et par langue. */
  const resourceEntries: MetadataRoute.Sitemap = resourceSlugs.flatMap(
    (entry) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}/resources/${entry.slug}`,
        lastModified: entry.updated ? new Date(entry.updated) : lastModified,
        changeFrequency: "monthly" as const,
        priority: locale === defaultLocale ? 0.7 : 0.6,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [
              l,
              `${SITE_URL}/${l}/resources/${entry.slug}`,
            ]),
          ),
        },
      })),
  );

  /* BAYONDY PROJETS — une fiche par projet et par langue. */
  const projectEntries: MetadataRoute.Sitemap = projectSlugs.flatMap(
    (entry) =>
      locales.map((locale) => ({
        url: `${SITE_URL}/${locale}/projects/${entry.slug}`,
        lastModified: entry.updated ? new Date(entry.updated) : lastModified,
        changeFrequency: "monthly" as const,
        priority: locale === defaultLocale ? 0.7 : 0.6,
        alternates: {
          languages: Object.fromEntries(
            locales.map((l) => [
              l,
              `${SITE_URL}/${l}/projects/${entry.slug}`,
            ]),
          ),
        },
      })),
  );

  return [
    ...homeEntries,
    ...indexEntries,
    ...resourceEntries,
    ...projectEntries,
  ];
}
