import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { ResourceView } from "@/lib/content/model";
import type { ResourceUiLabels } from "./labels";
import { ResourceMark } from "./ResourceMark";

interface ResourceCardProps {
  resource: ResourceView;
  labels: ResourceUiLabels;
  /** Base des fiches : "/{locale}/resources". */
  detailBase: string;
}

/**
 * CARTE RESSOURCE — éditoriale, pas marketplace : monogramme ou logo,
 * nom, ligne mono catégorie · type, description courte, badges sobres
 * et une seule action principale vers le site officiel réel.
 */
export function ResourceCard({ resource, labels, detailBase }: ResourceCardProps) {
  const pricingLabel = labels.pricing[resource.pricing] ?? resource.pricing;
  const isNew = isNewResource(resource);

  return (
    <article className="panel panel-hover group relative flex h-full flex-col overflow-hidden">
      <div className="flex flex-1 flex-col gap-5 p-6 pb-5">
        {/* En-tête : identité, nom, ligne technique, badge d'accès */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3.5">
            <ResourceMark slug={resource.slug} logoUrl={resource.logoUrl} logoAlt={resource.logoAlt} />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h3 className="truncate font-display text-[1.0625rem] font-semibold tracking-[-0.015em] text-ice">
                <Link
                  href={`${detailBase}/${resource.slug}`}
                  className="rounded-sm transition-colors duration-300 hover:text-brand-light"
                >
                  {resource.name}
                </Link>
              </h3>
              <p className="truncate font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
                {resource.categoryLabel} · {labels.types[resource.type]}
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-3 py-1 font-mono text-[0.625rem] tracking-[0.14em] whitespace-nowrap uppercase ${
              resource.pricing === "gratuit"
                ? "border border-brand/25 bg-brand/[0.07] text-brand-light"
                : "border border-ice/[0.1] bg-white/[0.03] text-ice/55"
            }`}
          >
            {pricingLabel}
          </span>
        </div>

        {/* Description courte — répond à « à quoi ça sert ? » */}
        <p className="text-[0.875rem] leading-[1.7] text-ice/58">
          {resource.description}
        </p>

        {resource.recommended || resource.featured || isNew ? (
          <span className="mt-auto flex flex-wrap gap-2">
            {resource.featured ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/40 bg-brand/[0.12] px-3 py-1 font-mono text-[0.5625rem] tracking-[0.2em] text-brand-light uppercase">
                <span aria-hidden="true" className="size-1 rounded-full bg-brand-light" />
                {labels.featured}
              </span>
            ) : null}
            {resource.recommended ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.06] px-3 py-1 font-mono text-[0.5625rem] tracking-[0.2em] text-brand-light uppercase">
                <span aria-hidden="true" className="size-1 rounded-full bg-brand-light" />
                {labels.recommended}
              </span>
            ) : null}
            {isNew && !resource.featured && !resource.recommended ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-ice/[0.12] bg-white/[0.03] px-3 py-1 font-mono text-[0.5625rem] tracking-[0.2em] text-ice/60 uppercase">
                <span aria-hidden="true" className="size-1 rounded-full bg-ice/50" />
                {labels.newLabel}
              </span>
            ) : null}
          </span>
        ) : null}
      </div>

      {/* Action principale — toujours le site officiel, jamais un miroir */}
      <a
        href={resource.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${labels.access} — ${resource.name} (${labels.externalLabel})`}
        className="hairline-t flex items-center justify-between gap-4 px-6 py-4 transition-colors duration-300 hover:bg-white/[0.04]"
      >
        <span className="font-mono text-[0.625rem] tracking-[0.16em] text-ice/45 uppercase">
          {labels.levels[resource.level]}
        </span>
        <span className="inline-flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.16em] text-brand-light uppercase">
          {labels.access}
          <ArrowUpRight
            className="size-3.5 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            aria-hidden="true"
          />
        </span>
      </a>
    </article>
  );
}

/** Badge « Nouvelle » : ressource ajoutée il y a moins de 45 jours. */
function isNewResource(resource: ResourceView): boolean {
  const added = new Date(`${resource.dateAdded}T00:00:00Z`).getTime();
  if (Number.isNaN(added)) return false;
  return Date.now() - added < 45 * 86_400_000;
}
