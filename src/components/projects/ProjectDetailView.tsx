import Link from "next/link";
import { ArrowLeft, ArrowUpRight, GitBranch } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import type { ProjectView } from "@/lib/content/model";
import { RichText } from "@/lib/content/rich-text";
import { formatResourceDate } from "@/components/resources/date";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCover } from "./ProjectCover";

interface ProjectDetailViewProps {
  project: ProjectView;
  similar: ProjectView[];
  locale: Locale;
}

const STATUS_DOT: Record<ProjectView["status"], string> = {
  inProgress: "bg-brand-light dot-pulse",
  completed: "bg-ice/55",
  archived: "bg-ice/30",
};

/**
 * FICHE PROJET — composant de présentation neutre : rendu côté serveur
 * (fiche statique) comme côté client (fiche servie après publication).
 */
export function ProjectDetailView({ project, similar, locale }: ProjectDetailViewProps) {
  const t = getDictionary(locale);
  const td = t.projectsPage.detail;
  const detailBase = `/${locale}/projects`;
  const statusLabel = t.projectsPage.statusNames[project.status];
  const created = formatResourceDate(project.dateCreated, locale);
  const updated = formatResourceDate(project.lastUpdated.slice(0, 10), locale);

  const metaRows: { label: string; value: string }[] = [
    {
      label: td.techLabel,
      value: project.technologies.slice(0, 4).join(" · ") || "—",
    },
    { label: t.projectsPage.card.statusLabel, value: statusLabel },
    { label: td.createdLabel, value: created },
    { label: td.updatedLabel, value: updated },
  ];

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.name,
    description: project.description,
    inLanguage: locale,
    ...(project.projectUrl ? { url: project.projectUrl } : {}),
    ...(project.githubUrl ? { codeRepository: project.githubUrl } : {}),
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
        {/* FIL D'ARIANE + RETOUR */}
        <div className="shell pt-30 md:pt-36">
          <nav
            aria-label={td.breadcrumbLabel}
            className="hero-fade flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.625rem] tracking-[0.2em] uppercase"
          >
            <Link
              href={detailBase}
              className="inline-flex items-center gap-2 text-ice/50 transition-colors duration-300 hover:text-ice"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {td.backLabel}
            </Link>
            <span aria-hidden="true" className="text-ice/25">
              /
            </span>
            <Link
              href={detailBase}
              className="text-ice/50 transition-colors duration-300 hover:text-ice"
            >
              BAYONDY PROJETS
            </Link>
            <span aria-hidden="true" className="text-ice/25">
              /
            </span>
            <span aria-current="page" className="text-brand-light">
              {project.name}
            </span>
          </nav>
        </div>

        {/* EN-TÊTE : couverture large + identité */}
        <section className="shell pt-10 pb-14 md:pt-14 md:pb-16">
          <div className="flex flex-col gap-9">
            <Reveal>
              <ProjectCover project={project} large className="aspect-[16/6] w-full" />
            </Reveal>

            <div className="flex flex-col gap-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {project.categoryLabel ? (
                  <span className="rounded-full border border-ice/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                    {project.categoryLabel}
                  </span>
                ) : null}
                <span className="inline-flex items-center gap-2 rounded-full border border-ice/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                  <span aria-hidden="true" className={`size-1.5 rounded-full ${STATUS_DOT[project.status]}`} />
                  {statusLabel}
                </span>
                {project.featured ? (
                  <span className="rounded-full border border-brand/40 bg-brand/[0.1] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-brand-light uppercase">
                    {t.projectsPage.card.featuredLabel}
                  </span>
                ) : null}
              </div>

              <h1 className="font-display text-[clamp(2rem,1.4rem+3vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-ice">
                {project.name}
              </h1>

              <p className="hero-fade max-w-[64ch] text-[1.0625rem] leading-[1.8] text-ice/70">
                {project.description}
              </p>

              {project.technologies.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {project.technologies.map((tech) => (
                    <li
                      key={tech}
                      className="rounded-md border border-ice/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[0.625rem] tracking-[0.14em] text-ice/55 uppercase"
                    >
                      {tech}
                    </li>
                  ))}
                </ul>
              ) : null}

              {project.projectUrl || project.githubUrl ? (
                <div className="flex flex-wrap items-center gap-3.5">
                  {project.projectUrl ? (
                    <Button
                      href={project.projectUrl}
                      size="lg"
                      external
                      externalLabel={`${td.visitLabel} — ${project.name} (${t.a11y.externalLink})`}
                    >
                      {td.visitLabel}
                    </Button>
                  ) : null}
                  {project.githubUrl ? (
                    <Button
                      href={project.githubUrl}
                      variant="ghost"
                      external
                      externalLabel={`${td.githubLabel} — ${project.name} (${t.a11y.externalLink})`}
                    >
                      <GitBranch className="size-4" aria-hidden="true" />
                      {td.githubLabel}
                    </Button>
                  ) : null}
                </div>
              ) : null}
            </div>
          </div>
        </section>

        {/* CORPS — présentation + galerie + métadonnées */}
        <section className="hairline-t py-16 md:py-20">
          <div className="shell grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
            <div className="flex flex-col gap-12">
              {project.long.length > 0 ? (
                <Reveal>
                  <div className="flex flex-col gap-6">
                    <Eyebrow>{td.presentationLabel}</Eyebrow>
                    <RichText blocks={project.long} className="max-w-[64ch]" />
                  </div>
                </Reveal>
              ) : null}

              {project.gallery.length > 0 ? (
                <Reveal delay={80}>
                  <div className="flex flex-col gap-5">
                    <p className="font-mono text-[0.6875rem] tracking-[0.24em] text-ice/45 uppercase">
                      {td.galleryLabel}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      {project.gallery.map((image, i) => (
                        <span
                          key={`${image.url}-${i}`}
                          className="panel relative block overflow-hidden"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={image.url}
                            alt={image.alt}
                            loading="lazy"
                            decoding="async"
                            className="aspect-[16/10] w-full object-cover"
                          />
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ) : null}
            </div>

            {/* Colonne métadonnées */}
            <Reveal delay={60} className="lg:sticky lg:top-28 lg:self-start">
              <aside className="panel relative overflow-hidden">
                <div className="flex flex-col">
                  {metaRows.map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-6 border-b border-ice/[0.06] px-6 py-4"
                    >
                      <span className="font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
                        {row.label}
                      </span>
                      <span className="text-right text-[0.84rem] font-medium text-ice/80">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col gap-3 border-t border-ice/[0.06] p-6">
                  {project.projectUrl ? (
                    <a
                      href={project.projectUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/row inline-flex items-center justify-between gap-4 rounded-lg border border-ice/[0.08] bg-white/[0.02] px-4 py-3 transition-colors duration-300 hover:border-brand/30"
                    >
                      <span className="font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                        {td.visitLabel}
                      </span>
                      <ArrowUpRight
                        className="size-4 text-brand-light transition-transform duration-300 ease-expo group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5"
                        aria-hidden="true"
                      />
                    </a>
                  ) : null}
                  {project.githubUrl ? (
                    <a
                      href={project.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group/row inline-flex items-center justify-between gap-4 rounded-lg border border-ice/[0.08] bg-white/[0.02] px-4 py-3 transition-colors duration-300 hover:border-brand/30"
                    >
                      <span className="font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                        {td.githubLabel}
                      </span>
                      <GitBranch className="size-4 text-brand-light" aria-hidden="true" />
                    </a>
                  ) : null}
                  <p className="pt-1 text-[0.75rem] leading-[1.7] text-ice/45">
                    {td.disclaimer}
                  </p>
                </div>
              </aside>
            </Reveal>
          </div>
        </section>

        {/* PROJETS SIMILAIRES */}
        {similar.length > 0 ? (
          <section className="hairline-t py-24 md:py-28" aria-labelledby="similar-projects">
            <div className="shell">
              <div className="flex flex-wrap items-end justify-between gap-6">
                <h2
                  id="similar-projects"
                  className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] leading-tight font-semibold tracking-[-0.022em] text-ice"
                >
                  {td.similarTitle}
                </h2>
                <Link
                  href={detailBase}
                  className="link-line inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.18em] text-ice/55 uppercase transition-colors duration-300 hover:text-ice"
                >
                  {td.backLabel}
                </Link>
              </div>

              <div className="mt-12 grid gap-4 sm:grid-cols-2 md:gap-5">
                {similar.map((item, i) => (
                  <Reveal key={item.slug} delay={i * 60} className="h-full">
                    <SimilarProjectCard project={item} locale={locale} />
                  </Reveal>
                ))}
              </div>
            </div>
          </section>
        ) : null}
      </main>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
    </>
  );
}

/** Carte compacte pour les projets similaires. */
function SimilarProjectCard({
  project,
  locale,
}: {
  project: ProjectView;
  locale: Locale;
}) {
  const t = getDictionary(locale);
  return (
    <Link
      href={`/${locale}/projects/${project.slug}`}
      className="panel panel-hover group relative flex h-full flex-col gap-4 p-6"
    >
      <div className="flex items-center justify-between gap-3">
        <p className="truncate font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
          {project.categoryLabel ?? "BAYONDY"}
        </p>
        <span className="font-mono text-[0.625rem] tracking-[0.16em] text-ice/40 uppercase">
          {t.projectsPage.statusNames[project.status]}
        </span>
      </div>
      <h3 className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-ice transition-colors duration-300 group-hover:text-brand-light">
        {project.name}
      </h3>
      <p className="text-[0.875rem] leading-[1.7] text-ice/55">
        {project.description}
      </p>
      <span className="mt-auto inline-flex items-center gap-2 pt-1 font-mono text-[0.625rem] tracking-[0.16em] text-brand-light uppercase">
        {t.projectsPage.card.viewProject}
        <ArrowUpRight
          className="size-3.5 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
