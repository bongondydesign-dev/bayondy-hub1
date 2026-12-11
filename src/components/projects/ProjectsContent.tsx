"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, FolderOpen } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { legacyProjectViews } from "@/lib/content/legacy";
import { mergeProjectViews } from "@/lib/content/merge";
import type { ProjectView } from "@/lib/content/model";
import { selectFeaturedProject } from "@/lib/content/selection";
import {
  fetchPublicSiteSettings,
  fetchPublishedProjects,
} from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { ProjectCard } from "./ProjectCard";
import { ProjectCover } from "./ProjectCover";

interface ProjectsContentProps {
  locale: Locale;
  initial: ProjectView[];
}

/**
 * CONTENU PROJETS — rendu initial statique (SEO) puis rafraîchi depuis
 * Firestore (documents publiés) : publier → apparaît, dépublier →
 * disparaît, sans rebuild. Échec réseau = affichage initial conservé.
 */
export function ProjectsContent({ locale, initial }: ProjectsContentProps) {
  const t = getDictionary(locale);
  const [views, setViews] = useState<ProjectView[]>(initial);

  useEffect(() => {
    let cancelled = false;
    Promise.all([fetchPublishedProjects(), fetchPublicSiteSettings()]).then(
      ([docs, siteSettings]) => {
        if (cancelled || !docs) return;
        setViews(
          mergeProjectViews(
            docs,
            legacyProjectViews(locale),
            locale,
            siteSettings?.catalogSeeded === true,
          ),
        );
      },
    );
    return () => {
      cancelled = true;
    };
  }, [locale]);

  const featured = useMemo(() => selectFeaturedProject(views), [views]);
  const rest = useMemo(
    () => views.filter((view) => view.slug !== featured?.slug),
    [views, featured],
  );

  const techCount = useMemo(
    () => new Set(views.flatMap((view) => view.technologies)).size,
    [views],
  );

  if (views.length === 0) {
    return (
      <div className="shell">
        <Reveal>
          <div className="panel tick-frame relative mx-auto flex min-h-[240px] max-w-3xl flex-col items-center justify-center gap-5 border-dashed px-8 py-14 text-center">
            <span className="grid size-10 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] text-ice/40">
              <FolderOpen className="size-4" strokeWidth={1.5} aria-hidden="true" />
            </span>
            <div className="flex flex-col items-center gap-2.5">
              <p className="font-mono text-[0.625rem] tracking-[0.26em] text-brand/70 uppercase">
                {t.projectsPage.emptyTag}
              </p>
              <h2 className="font-display text-[1.3125rem] font-semibold tracking-[-0.015em] text-ice/90">
                {t.projectsPage.emptyTitle}
              </h2>
              <p className="max-w-md text-[0.875rem] leading-[1.7] text-ice/55">
                {t.projectsPage.emptyBody}
              </p>
            </div>
            <span
              className="font-mono text-[0.625rem] tracking-[0.3em] text-ice/28"
              aria-hidden="true"
            >
              000 / ∞
            </span>
          </div>
        </Reveal>
      </div>
    );
  }

  return (
    <div className="shell flex flex-col gap-14 md:gap-16">
      {/* Ligne technique — comptes réels, calculés sur le contenu publié */}
      <p className="font-mono text-[0.6875rem] tracking-[0.22em] text-ice/40 uppercase">
        {views.length} {t.nav.projects.toUpperCase()} · {techCount}{" "}
        {t.projectsPage.card.techLabel.toUpperCase()} ·{" "}
        {t.projectsPage.card.statusLabel.toUpperCase()}
      </p>

      {/* PROJET EN VEDETTE — grande carte éditoriale */}
      {featured ? (
        <Reveal>
          <article className="panel panel-hover group relative overflow-hidden">
            <span
              aria-hidden="true"
              className="grid-lines pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_65%)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/35 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_88%_0%,rgb(255_91_34/0.07),transparent_48%)]"
            />

            <div className="relative grid md:grid-cols-[1.05fr_0.95fr]">
              <Link
                href={`/${locale}/projects/${featured.slug}`}
                aria-label={featured.name}
                className="relative block overflow-hidden"
              >
                <ProjectCover
                  project={featured}
                  large
                  className="h-full min-h-[260px] w-full transition-transform duration-500 ease-expo group-hover:scale-[1.012] md:border-r md:border-ice/[0.07]"
                />
              </Link>

              <div className="relative flex flex-col gap-5 p-7 md:p-9">
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span className="font-mono text-[0.6875rem] tracking-[0.24em] text-brand-light uppercase">
                    {t.projectsPage.card.featuredLabel}
                  </span>
                  <span className="font-mono text-[0.625rem] tracking-[0.18em] text-ice/35 uppercase">
                    {featured.categoryLabel ?? "BAYONDY"}
                    {featured.dateCreated
                      ? ` · ${featured.dateCreated.slice(0, 4)}`
                      : ""}
                  </span>
                </p>

                <h2 className="font-display text-[clamp(1.5rem,1.2rem+1.6vw,2.125rem)] leading-tight font-semibold tracking-[-0.022em] text-ice">
                  <Link
                    href={`/${locale}/projects/${featured.slug}`}
                    className="rounded-sm transition-colors duration-300 hover:text-brand-light"
                  >
                    {featured.name}
                  </Link>
                </h2>

                <p className="max-w-[54ch] text-[0.9375rem] leading-[1.8] text-ice/65">
                  {featured.description}
                </p>

                {featured.technologies.length > 0 ? (
                  <ul className="flex flex-wrap gap-2">
                    {featured.technologies.slice(0, 6).map((tech) => (
                      <li
                        key={tech}
                        className="rounded-md border border-ice/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.14em] text-ice/55 uppercase"
                      >
                        {tech}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <div className="mt-auto flex flex-col gap-3.5 pt-2 sm:flex-row sm:items-center">
                  <Button href={`/${locale}/projects/${featured.slug}`} variant="ghost">
                    {t.projectsPage.card.viewProject}
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </Button>
                  {featured.projectUrl ? (
                    <Button
                      href={featured.projectUrl}
                      external
                      externalLabel={`${t.projectsPage.detail.visitLabel} — ${featured.name} (${t.a11y.externalLink})`}
                    >
                      {t.projectsPage.detail.visitLabel}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      ) : null}

      {/* GRILLE ÉDITORIALE */}
      {rest.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 md:gap-5">
          {rest.map((project, i) => (
            <Reveal key={project.slug} delay={i * 70} className="h-full">
              <ProjectCard project={project} locale={locale} />
            </Reveal>
          ))}
        </div>
      ) : null}
    </div>
  );
}
