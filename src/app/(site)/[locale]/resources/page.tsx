import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  isLocale,
  locales,
  ogLocale,
  defaultLocale,
  type Locale,
} from "@/lib/i18n";
import { getDictionary } from "@/data/translations";
import { SITE_URL } from "@/data/site";
import { resourceLevels, resourceTypes } from "@/data/resources";
import { getContentCategories, getResourceViews } from "@/lib/content";
import { countByCategory, selectFeaturedResource, selectResourceOfTheDay } from "@/lib/content/selection";
import { buildResourceUiLabels } from "@/components/resources/labels";
import { AkademiDistinction } from "@/components/resources/AkademiDistinction";
import { FeaturedResource } from "@/components/resources/FeaturedResource";
import { NewestResources } from "@/components/resources/NewestResources";
import { PopularResources } from "@/components/resources/PopularResources";
import { ResourceLibrary } from "@/components/resources/ResourceLibrary";
import { ResourceOfTheDay } from "@/components/resources/ResourceOfTheDay";
import { ResourcesLiveProvider } from "@/components/resources/ResourcesLiveProvider";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

interface ResourcesPageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: ResourcesPageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const url = `${SITE_URL}/${locale}/resources`;

  const languages: Record<string, string> = {
    ht: `${SITE_URL}/ht/resources`,
    fr: `${SITE_URL}/fr/resources`,
    en: `${SITE_URL}/en/resources`,
    "x-default": `${SITE_URL}/${defaultLocale}/resources`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title: t.resources.metaTitle,
    description: t.resources.metaDescription,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      siteName: "BAYONDY",
      title: t.resources.metaTitle,
      description: t.resources.metaDescription,
      locale: ogLocale[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => ogLocale[l]),
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "BAYONDY RESOURCES" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t.resources.metaTitle,
      description: t.resources.metaDescription,
      images: ["/opengraph-image.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ResourcesPage({ params }: ResourcesPageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const tr = t.resources;

  /* Contenu : Firestore publié quand configuré, catalogue intégré sinon. */
  const views = await getResourceViews(locale);
  const categoryViews = await getContentCategories("resource", locale);
  const uiLabels = buildResourceUiLabels(t);
  const detailBase = `/${locale}/resources`;

  const categories = categoryViews
    .map((category) => ({
      id: category.slug,
      label: category.name,
      count: countByCategory(views, category.slug),
    }))
    .filter((category) => category.count > 0);

  const types = resourceTypes
    .filter((value) => views.some((view) => view.type === value))
    .map((value) => ({ value, label: tr.typeNames[value] }));
  const levels = resourceLevels
    .filter((value) => views.some((view) => view.level === value))
    .map((value) => ({ value, label: tr.levelNames[value] }));
  const pricingOptions = (
    ["gratuit", "freemium", "gratuit-inscription", "payant"] as const
  )
    .filter((value) => views.some((view) => view.pricing === value))
    .map((value) => ({ value, label: tr.pricingNames[value] }));
  const languages = [...new Set(views.flatMap((view) => view.languages))]
    .filter((value) => value !== "other")
    .sort()
    .map((value) => ({ value, label: value.toUpperCase() }));

  const featured = selectFeaturedResource(views);
  const day = selectResourceOfTheDay(views);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BAYONDY RESOURCES",
    url: `${SITE_URL}/${locale}/resources`,
    description: tr.metaDescription,
    inLanguage: locale,
  };

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-ice"
      >
        {t.a11y.skipToContent}
      </a>

      {/* Une seule source vivante pour toute la page (recherche, filtres,
          mise en avant, nouveautés) : Firestore rafraîchit sans rebuild. */}
      <ResourcesLiveProvider initial={views} locale={locale}>
        <main id="main">
          {/* HERO — sobre, puissant, recherche immédiate */}
          <section className="relative pt-34 pb-12 md:pt-44 md:pb-16">
            <div className="shell flex flex-col gap-8">
              <div className="hero-fade" style={{ "--hd": "0.06s" } as React.CSSProperties}>
                <Eyebrow>{tr.hero.eyebrow}</Eyebrow>
              </div>

              <h1 className="max-w-4xl font-display text-[clamp(2.25rem,1.4rem+4vw,3.75rem)] leading-[1.08] font-bold tracking-[-0.032em] text-ice">
                <span className="hero-line">
                  <span
                    className="hero-line-in"
                    style={{ "--hd": "0.16s" } as React.CSSProperties}
                  >
                    {tr.hero.titleLine1}
                  </span>
                </span>
                <span className="hero-line">
                  <span
                    className="hero-line-in"
                    style={{ "--hd": "0.28s" } as React.CSSProperties}
                  >
                    {tr.hero.titleLine2}{" "}
                    <span className="bg-gradient-to-r from-brand via-brand-light to-brand bg-clip-text text-transparent">
                      {tr.hero.titleAccent}
                    </span>
                  </span>
                </span>
              </h1>

              <p
                className="hero-fade max-w-[62ch] text-[0.9375rem] leading-[1.8] text-ice/60"
                style={{ "--hd": "0.42s" } as React.CSSProperties}
              >
                {tr.hero.intro}
              </p>

              <p
                className="hero-fade font-mono text-[0.6875rem] tracking-[0.22em] text-ice/40 uppercase"
                style={{ "--hd": "0.5s" } as React.CSSProperties}
              >
                {views.length} {tr.library.resultsPlural.replace("{n}", "").trim()} ·{" "}
                {categories.length} {tr.library.categoriesLabel} · {day.name} —{" "}
                {tr.day.eyebrow}
              </p>
            </div>
          </section>

          {/* BIBLIOTHÈQUE — recherche, catégories, filtres, grille */}
          <section className="pb-24 md:pb-32" aria-label={tr.library.categoriesLabel}>
            <div className="shell">
              <ResourceLibrary
                items={views}
                locale={locale}
                labels={uiLabels}
                detailBase={detailBase}
                categories={categories}
                types={types}
                levels={levels}
                pricingOptions={pricingOptions}
                languages={languages}
              />
            </div>
          </section>

          <FeaturedResource locale={locale} fallback={featured} />
          <ResourceOfTheDay locale={locale} fallback={day} />
          <PopularResources locale={locale} labels={uiLabels} />
          <NewestResources locale={locale} />
          <AkademiDistinction locale={locale} />
        </main>
      </ResourcesLiveProvider>

      <Footer locale={locale} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
