import { isLocale, type Locale } from "@/lib/i18n";
import { notFound } from "next/navigation";
import { getDictionary } from "@/data/translations";
import { SITE_URL } from "@/data/site";
import { Hero } from "@/components/Hero";
import { BrandSection } from "@/components/BrandSection";
import { TopicGrid } from "@/components/TopicGrid";
import { AkademiFeature } from "@/components/AkademiFeature";
import { CommunityFeature } from "@/components/CommunityFeature";
import { ProjectGrid } from "@/components/ProjectGrid";
import { ResourceGrid } from "@/components/ResourceGrid";
import { SocialLinks } from "@/components/SocialLinks";
import { FinalCTA } from "@/components/FinalCTA";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

interface LocalePageProps {
  params: Promise<{ locale: string }>;
}

/** Landing premium BAYONDY HUB — Server Components uniquement. */
export default async function LocalePage({ params }: LocalePageProps) {
  const { locale: raw } = await params;
  if (!isLocale(raw)) notFound();
  const locale: Locale = raw;
  const t = getDictionary(locale);

  /**
   * Données structurées WebSite (fiables : nom + URL du site).
   * Organization est volontairement omise tant que domaine de production
   * et réseaux sociaux ne sont pas confirmés.
   */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "BAYONDY",
    alternateName: ["BAYONDY HUB"],
    url: `${SITE_URL}/${locale}`,
    description: t.meta.description,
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
        <Hero locale={locale} />
        <BrandSection locale={locale} />
        <TopicGrid locale={locale} />
        <AkademiFeature locale={locale} />
        <CommunityFeature locale={locale} />
        <ProjectGrid locale={locale} />
        <ResourceGrid locale={locale} />
        <SocialLinks locale={locale} />
        <FinalCTA locale={locale} />
      </main>

      <Footer locale={locale} />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}
