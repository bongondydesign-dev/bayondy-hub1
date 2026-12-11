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
import { getProjectViews } from "@/lib/content";
import { ProjectsContent } from "@/components/projects/ProjectsContent";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

interface ProjectsPageProps {
  params: Promise<{ locale: string }>;
}

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: ProjectsPageProps): Promise<Metadata> {
  const { locale: raw } = await params;
  if (!isLocale(raw)) return {};
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const url = `${SITE_URL}/${locale}/projects`;

  const languages: Record<string, string> = {
    ht: `${SITE_URL}/ht/projects`,
    fr: `${SITE_URL}/fr/projects`,
    en: `${SITE_URL}/en/projects`,
    "x-default": `${SITE_URL}/${defaultLocale}/projects`,
  };

  return {
    metadataBase: new URL(SITE_URL),
    title: t.projectsPage.metaTitle,
    description: t.projectsPage.metaDescription,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      url,
      siteName: "BAYONDY",
      title: t.projectsPage.metaTitle,
      description: t.projectsPage.metaDescription,
      locale: ogLocale[locale],
      alternateLocale: locales
        .filter((l) => l !== locale)
        .map((l) => ogLocale[l]),
      images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "BAYONDY PROJETS" }],
    },
    twitter: {
      card: "summary_large_image",
      title: t.projectsPage.metaTitle,
      description: t.projectsPage.metaDescription,
      images: ["/opengraph-image.png"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function ProjectsPage({ params }: ProjectsPageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = getDictionary(locale);
  const tr = t.projectsPage;

  const views = await getProjectViews(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "BAYONDY PROJETS",
    url: `${SITE_URL}/${locale}/projects`,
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

      <main id="main">
        {/* HERO */}
        <section className="relative pt-34 pb-14 md:pt-44 md:pb-16">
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
          </div>
        </section>

        {/* CONTENU — vedette + grille, rafraîchi depuis le CMS */}
        <section className="pb-24 md:pb-32" aria-label={tr.hero.eyebrow}>
          <ProjectsContent locale={locale} initial={views} />
        </section>
      </main>

      <Footer locale={locale} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
