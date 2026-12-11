import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  defaultLocale,
  isLocale,
  locales,
  ogLocale,
  type Locale,
} from "@/lib/i18n";
import { SITE_URL } from "@/data/site";
import { getProjectSlugs, getProjectViews } from "@/lib/content";
import { selectSimilarProjects } from "@/lib/content/selection";
import { PublicationGuard } from "@/components/resources/PublicationGuard";
import { ProjectDetailView } from "@/components/projects/ProjectDetailView";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";

interface ProjectDetailProps {
  params: Promise<{ locale: string; slug: string }>;
}

/* Fiches pré-générées depuis le CMS (ou le catalogue intégré). */
export async function generateStaticParams() {
  const slugs = await getProjectSlugs();
  return locales.flatMap((locale) =>
    slugs.map((entry) => ({ locale, slug: entry.slug })),
  );
}

export async function generateMetadata({
  params,
}: ProjectDetailProps): Promise<Metadata> {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) return {};
  const locale: Locale = rawLocale;
  const views = await getProjectViews(locale);
  const project = views.find((view) => view.slug === slug) ?? null;
  if (!project) return {};

  const url = `${SITE_URL}/${locale}/projects/${project.slug}`;
  const title = `${project.name} — BAYONDY PROJETS`;
  const description = project.description;

  const languages: Record<string, string> = Object.fromEntries([
    ...locales.map((l) => [l, `${SITE_URL}/${l}/projects/${project.slug}`]),
    ["x-default", `${SITE_URL}/${defaultLocale}/projects/${project.slug}`],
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

export default async function ProjectDetailPage({ params }: ProjectDetailProps) {
  const { locale: rawLocale, slug } = await params;
  if (!isLocale(rawLocale)) notFound();
  const locale: Locale = rawLocale;
  const views = await getProjectViews(locale);
  const project = views.find((view) => view.slug === slug);
  if (!project) notFound();

  const similar = selectSimilarProjects(project, views, 2);

  return (
    <>
      {/* Si le projet vient d'être dépublié dans le CMS, la fiche
          s'efface au profit d'un état « indisponible » — sans rebuild. */}
      <PublicationGuard kind="project" slug={project.slug} locale={locale}>
        <ProjectDetailView project={project} similar={similar} locale={locale} />
      </PublicationGuard>

      <Footer locale={locale} />
    </>
  );
}
