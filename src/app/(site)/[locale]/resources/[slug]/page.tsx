import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  defaultLocale,
  isLocale,
  locales,
  ogLocale,
  type Locale,
} from "@/lib/i18n";
import { getDictionary } from "@/data/translations";
import { SITE_URL } from "@/data/site";
import { getResourceSlugs, getResourceViews } from "@/lib/content";
import { selectSimilarResources } from "@/lib/content/selection";
import { buildResourceUiLabels } from "@/components/resources/labels";
import { AkademiDistinction } from "@/components/resources/AkademiDistinction";
import { PublicationGuard } from "@/components/resources/PublicationGuard";
import { ResourceDetailView } from "@/components/resources/ResourceDetailView";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

interface ResourceDetailProps {
  params: Promise<{ locale: string; slug: string }>;
}

/* Fiches pré-générées depuis le CMS (ou le catalogue intégré). */
export async function generateStaticParams() {
  const slugs = await getResourceSlugs();
  return locales.flatMap((locale) =>
    slugs.map((entry) => ({ locale, slug: entry.slug })),
  );
}

export async function generateMetadata({
  params,
}: ResourceDetailProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const views = await getResourceViews(locale);
  const resource = views.find((view) => view.slug === slug) ?? null;
  if (!resource) return {};

  const url = `${SITE_URL}/${locale}/resources/${resource.slug}`;
  const title = `${resource.name} — BAYONDY RESOURCES`;
  const description = resource.description;

  const languages: Record<string, string> = Object.fromEntries([
    ...locales.map((l) => [l, `${SITE_URL}/${l}/resources/${resource.slug}`]),
    ["x-default", `${SITE_URL}/${defaultLocale}/resources/${resource.slug}`],
  ]);

  return {
    metadataBase: new URL(SITE_URL),
    title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      siteName: "BAYONDY",
      title,
      description,
      locale: ogLocale[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => ogLocale[l]),
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ["/opengraph-image.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ResourceDetailPage({ params }: ResourceDetailProps) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const views = await getResourceViews(locale);
  const resource = views.find((view) => view.slug === slug);
  if (!resource) notFound();

  const t = getDictionary(locale);
  const uiLabels = buildResourceUiLabels(t);
  const similar = selectSimilarResources(resource, views, 3);

  /* Données structurées — type adapté à la nature de la ressource. */
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "BAYONDY RESOURCES",
          item: `${SITE_URL}/${locale}/resources`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: resource.name,
          item: `${SITE_URL}/${locale}/resources/${resource.slug}`,
        },
      ],
    },
    resource.type === "cours"
      ? {
          "@context": "https://schema.org",
          "@type": "Course",
          name: resource.name,
          description: resource.description,
          url: resource.url,
          inLanguage: resource.languages.join(", ") || locale,
          provider: { "@type": "Organization", name: resource.name, url: resource.url },
        }
      : resource.type === "outil" || resource.type === "logiciel"
        ? {
            "@context": "https://schema.org",
            "@type": "SoftwareApplication",
            name: resource.name,
            description: resource.description,
            url: resource.url,
            applicationCategory: resource.categoryLabel,
            operatingSystem: "Web",
            inLanguage: resource.languages.join(", ") || locale,
            ...(resource.pricing === "gratuit"
              ? {
                  offers: {
                    "@type": "Offer",
                    price: "0",
                    priceCurrency: "USD",
                  },
                }
              : {}),
          }
        : {
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: resource.name,
            description: resource.description,
            url: resource.url,
            inLanguage: resource.languages.join(", ") || locale,
          },
  ];

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ice"
      >
        {t.a11y.skipToContent}
      </a>

      {/* Si le document vient d'être dépublié dans le CMS, la fiche
          s'efface au profit d'un état « indisponible » — sans rebuild. */}
      <PublicationGuard kind="resource" slug={resource.slug} locale={locale}>
        <ResourceDetailView
          view={resource}
          similar={similar}
          locale={locale}
          labels={uiLabels}
        />
        <AkademiDistinction locale={locale} />
      </PublicationGuard>

      <Footer locale={locale} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
