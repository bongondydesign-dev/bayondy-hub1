import Link from "next/link";
import { ArrowUpRight, GitBranch } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import type { ProjectView } from "@/lib/content/model";
import { ProjectCover } from "./ProjectCover";

interface ProjectCardProps {
  project: ProjectView;
  locale: Locale;
}

const STATUS_DOT: Record<ProjectView["status"], string> = {
  inProgress: "bg-brand-light dot-pulse",
  completed: "bg-ice/55",
  archived: "bg-ice/30",
};

/**
 * CARTE PROJET — éditoriale premium : couverture, nom, description
 * courte, catégorie, technologies et statut. Chaque carte mène à la
 * fiche détaillée ; les liens officiels vivent sur la fiche.
 */
export function ProjectCard({ project, locale }: ProjectCardProps) {
  const t = getDictionary(locale);
  const statusLabel = t.projectsPage.statusNames[project.status];

  return (
    <article className="panel panel-hover group relative flex h-full flex-col overflow-hidden">
      <Link
        href={`/${locale}/projects/${project.slug}`}
        aria-label={project.name}
        className="relative block overflow-hidden"
      >
        <ProjectCover project={project} className="aspect-[16/9] w-full transition-transform duration-500 ease-expo group-hover:scale-[1.015]" />
      </Link>

      <div className="flex flex-1 flex-col gap-4 p-6">
        {/* En-tête : catégorie · année + statut */}
        <div className="flex items-center justify-between gap-3">
          <p className="truncate font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
            {project.categoryLabel ?? "BAYONDY"}
            {project.dateCreated ? ` · ${project.dateCreated.slice(0, 4)}` : ""}
          </p>
          <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-ice/[0.1] bg-white/[0.03] px-3 py-1 font-mono text-[0.5625rem] tracking-[0.18em] whitespace-nowrap text-ice/60 uppercase">
            <span aria-hidden="true" className={`size-1.5 rounded-full ${STATUS_DOT[project.status]}`} />
            {statusLabel}
          </span>
        </div>

        <h3 className="font-display text-[1.1875rem] leading-snug font-semibold tracking-[-0.015em] text-ice">
          <Link
            href={`/${locale}/projects/${project.slug}`}
            className="rounded-sm transition-colors duration-300 hover:text-brand-light"
          >
            {project.name}
          </Link>
        </h3>

        <p className="text-[0.875rem] leading-[1.7] text-ice/58">
          {project.description}
        </p>

        {project.technologies.length > 0 ? (
          <ul className="mt-auto flex flex-wrap gap-2 pt-1">
            {project.technologies.slice(0, 5).map((tech) => (
              <li
                key={tech}
                className="rounded-md border border-ice/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.14em] text-ice/55 uppercase"
              >
                {tech}
              </li>
            ))}
          </ul>
        ) : (
          <span className="mt-auto" />
        )}

        {/* Action — vers la fiche ; liens officiels sur la fiche */}
        <div className="hairline-t -mx-6 -mb-6 mt-4 flex items-center justify-between gap-4 px-6 py-4 transition-colors duration-300 group-hover:bg-white/[0.03]">
          <span className="font-mono text-[0.625rem] tracking-[0.16em] text-ice/45 uppercase">
            {t.projectsPage.card.viewProject}
          </span>
          <span className="inline-flex items-center gap-2.5 font-mono text-[0.625rem] tracking-[0.16em] text-brand-light uppercase">
            {project.githubUrl ? (
              <GitBranch className="size-3.5" aria-hidden="true" />
            ) : (
              <span
                aria-hidden="true"
                className="size-1 rounded-full bg-brand-light/70"
              />
            )}
            <ArrowUpRight
              className="size-3.5 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              aria-hidden="true"
            />
          </span>
        </div>
      </div>
    </article>
  );
}
