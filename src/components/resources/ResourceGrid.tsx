import type { ResourceView } from "@/lib/content/model";
import type { ResourceUiLabels } from "./labels";
import { ResourceCard } from "./ResourceCard";

interface ResourceGridProps {
  resources: ResourceView[];
  labels: ResourceUiLabels;
  detailBase: string;
  className?: string;
}

/** Grille de cartes ressources — 1 / 2 / 3 colonnes, respiration constante. */
export function ResourceGrid({
  resources,
  labels,
  detailBase,
  className = "",
}: ResourceGridProps) {
  return (
    <div className={`grid gap-4 sm:grid-cols-2 xl:grid-cols-3 ${className}`}>
      {resources.map((resource) => (
        <ResourceCard
          key={resource.slug}
          resource={resource}
          labels={labels}
          detailBase={detailBase}
        />
      ))}
    </div>
  );
}
