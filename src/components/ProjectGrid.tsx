import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "./ui/SectionHeading";
import { Reveal } from "./ui/Reveal";
import { getProjectViews } from "@/lib/content";
import { selectFeaturedProject } from "@/lib/content/selection";
import { ProjectCard } from "./projects/ProjectCard";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface ProjectGridProps {
  locale: Locale;
}

/**
 * PROJETS — chapitre 04, vitrine de la page PROJETS.
 * Règle absolue : aucun projet fictif. Le contenu vient du CMS
 * (documents publiés) ou du catalogue de repli (deux réalisations
 * réelles) ; s'il n'y a rien du tout, un état élégant est affiché.
 */
export async function ProjectGrid({ locale }: ProjectGridProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);
  const projects = await getProjectViews(locale);
  const featured = selectFeaturedProject(projects);
  const rest = projects.filter((project) => project.slug !== featured?.slug);

  return (
    <section
      id={ids.projects}
      className="scroll-mt-28 border-t border-ice/[0.06] py-24 md:py-32"
    >
      <div className="shell">
        <SectionHeading
          eyebrow={t.projects.eyebrow}
          title={t.projects.title}
          description={t.projects.description}
          index="04 / 06"
          meta="BND // V.2"
        />

        <div className="mt-14 md:mt-16">
          {projects.length === 0 ? (
            <Reveal>
              <div className="panel tick-frame relative mx-auto flex min-h-[240px] max-w-3xl flex-col items-center justify-center gap-5 border-dashed px-8 py-14 text-center">
                <div className="flex flex-col items-center gap-2.5">
                  <p className="font-mono text-[0.625rem] tracking-[0.26em] text-brand/70 uppercase">
                    {t.projects.emptyTag}
                  </p>
                  <h3 className="font-display text-[1.3125rem] font-semibold tracking-[-0.015em] text-ice/90">
                    {t.projects.emptyTitle}
                  </h3>
                  <p className="max-w-md text-[0.875rem] leading-[1.7] text-ice/55">
                    {t.projects.emptyBody}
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
          ) : (
            <div className="flex flex-col gap-10 md:gap-12">
              <div
                className={`grid gap-4 md:gap-5 ${
                  rest.length > 0 ? "md:grid-cols-2" : "mx-auto max-w-2xl"
                }`}
              >
                {featured ? (
                  <Reveal className="h-full">
                    <ProjectCard project={featured} locale={locale} />
                  </Reveal>
                ) : null}
                {rest.map((project, i) => (
                  <Reveal key={project.slug} delay={(i + 1) * 80} className="h-full">
                    <ProjectCard project={project} locale={locale} />
                  </Reveal>
                ))}
              </div>

              <Reveal>
                <div className="flex justify-center">
                  <a
                    href={`/${locale}/projects`}
                    className="link-line group inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.2em] text-ice/55 uppercase transition-colors duration-300 hover:text-ice"
                  >
                    {projects.length} {t.projects.title} — BAYONDY
                    <ArrowUpRight
                      className="size-3.5 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      aria-hidden="true"
                    />
                  </a>
                </div>
              </Reveal>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
