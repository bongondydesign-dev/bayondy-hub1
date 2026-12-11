import type { LucideIcon } from "lucide-react";
import { getCategoryIcon } from "@/lib/content/category-icons";
import type { ProjectView } from "@/lib/content/model";

/** Icône passée en prop — pattern recommandé par react-hooks. */
function CoverIcon({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}

interface ProjectCoverProps {
  project: ProjectView;
  className?: string;
  /** Grande variante pour la fiche. */
  large?: boolean;
}

/**
 * COUVERTURE DE PROJET — image Firestore (URL validée), ou
 * visuel génératif de la marque en l'absence d'image : grille
 * architecturale, monogramme et halo — même discipline que les univers.
 */
export function ProjectCover({
  project,
  className = "",
  large = false,
}: ProjectCoverProps) {
  if (project.cover) {
    return (
      <span
        className={`relative block overflow-hidden border border-ice/[0.08] bg-white/[0.03] ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={project.cover.url}
          alt={project.cover.alt}
          loading="lazy"
          decoding="async"
          className="size-full object-cover"
        />
      </span>
    );
  }

  const initial = project.name.charAt(0).toUpperCase();
  const Icon = getCategoryIcon(project.category);

  return (
    <span
      className={`relative block overflow-hidden border border-ice/[0.08] bg-[linear-gradient(160deg,rgb(19_23_32/0.9),rgb(11_13_19/0.96)_58%,rgb(7_8_11/1))] ${className}`}
      aria-hidden="true"
    >
      <span className="grid-lines pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_72%)]" />
      <span className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent" />
      <span className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_78%_18%,rgb(255_91_34/0.08),transparent_52%)]" />
      <span className="absolute top-5 left-5 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/35 uppercase">
        BND // {project.slug}
      </span>
      <span className="absolute inset-0 grid place-items-center">
        <span
          className={`font-display font-bold tracking-[-0.04em] text-ice/16 ${
            large
              ? "text-[clamp(6rem,16vw,11rem)]"
              : "text-[clamp(3.5rem,9vw,6.5rem)]"
          }`}
        >
          {initial}
        </span>
      </span>
      {project.category ? (
        <span className="absolute right-5 bottom-5 grid size-9 place-items-center rounded-lg border border-ice/[0.08] bg-white/[0.03] text-ice/55">
          <CoverIcon icon={Icon} className="size-4" />
        </span>
      ) : null}
    </span>
  );
}
