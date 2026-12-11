"use client";

import { ArrowUpRight, BadgeCheck } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import type { ResourceView } from "@/lib/content/model";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";
import { formatResourceDate } from "./date";
import { ResourceMark } from "./ResourceMark";
import { useResourceViews } from "./ResourcesLiveProvider";

interface FeaturedResourceProps {
  locale: Locale;
  /** Vue initiale (SSR/statique) — le contenu vivant peut la remplacer. */
  fallback: ResourceView | undefined;
}

/**
 * RESSOURCE RECOMMANDÉE — grande carte éditoriale : la ressource mise
 * en avant (champ `featured` du CMS), avec la raison de la
 * recommandation et un lien direct vers le site officiel.
 */
export function FeaturedResource({ locale, fallback }: FeaturedResourceProps) {
  const t = getDictionary(locale);
  const views = useResourceViews();
  const resource = views.find((view) => view.featured) ?? fallback;
  if (!resource) return null;

  const detailHref = `/${locale}/resources/${resource.slug}`;

  return (
    <section className="hairline-t py-24 md:py-28" aria-labelledby="resource-featured">
      <div className="shell">
        <Reveal>
          <Eyebrow>{t.resources.featured.eyebrow}</Eyebrow>
        </Reveal>

        <Reveal delay={90}>
          <article
            id="resource-featured"
            className="panel panel-hover group relative mt-8 overflow-hidden md:mt-10"
          >
            {/* Décor — grille architecturale + halo orange très discret */}
            <span
              aria-hidden="true"
              className="grid-lines pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_60%)]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/35 to-transparent"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_85%_0%,rgb(255_91_34/0.06),transparent_46%)]"
            />

            <div className="relative grid gap-10 p-7 md:grid-cols-[1.02fr_0.98fr] md:gap-12 md:p-10">
              {/* Colonne identité */}
              <div className="flex flex-col gap-6">
                <div className="flex items-start gap-4.5">
                  <ResourceMark
                    slug={resource.slug}
                    logoUrl={resource.logoUrl}
                    logoAlt={resource.logoAlt}
                    className="size-14 rounded-2xl"
                    width={112}
                    iconClassName="size-6"
                  />
                  <div className="flex min-w-0 flex-col gap-2.5 pt-0.5">
                    <h2
                      id="resource-featured"
                      className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] leading-tight font-semibold tracking-[-0.022em] text-ice"
                    >
                      {resource.name}
                    </h2>
                    <p className="font-mono text-[0.6875rem] tracking-[0.2em] text-ice/45 uppercase">
                      {resource.categoryLabel} ·{" "}
                      {t.resources.typeNames[resource.type]} ·{" "}
                      {t.resources.levelNames[resource.level]}
                    </p>
                  </div>
                </div>

                <p className="max-w-[52ch] text-[0.9375rem] leading-[1.8] text-ice/65">
                  {resource.description}
                </p>

                {resource.features.length > 0 ? (
                  <ul className="grid gap-x-8 gap-y-2.5 sm:grid-cols-2">
                    {resource.features.slice(0, 4).map((feature) => (
                      <li
                        key={feature}
                        className="flex items-start gap-2.5 text-[0.8125rem] leading-[1.6] text-ice/55"
                      >
                        <span
                          aria-hidden="true"
                          className="mt-[0.45rem] size-1 shrink-0 rounded-full bg-brand/70"
                        />
                        {feature}
                      </li>
                    ))}
                  </ul>
                ) : null}

                <p className="mt-auto inline-flex items-center gap-2 pt-2 font-mono text-[0.625rem] tracking-[0.18em] text-ice/35 uppercase">
                  {resource.domain} · {formatResourceDate(resource.dateAdded, locale)}
                </p>
              </div>

              {/* Colonne recommandation */}
              <div className="flex flex-col gap-7 md:border-l md:border-ice/[0.07] md:pl-12">
                <div className="flex flex-col gap-4">
                  <p className="inline-flex items-center gap-2.5 font-mono text-[0.625rem] tracking-[0.22em] text-brand-light uppercase">
                    <BadgeCheck className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    {t.resources.featured.whyLabel}
                  </p>
                  <blockquote className="font-display text-[1.0625rem] leading-[1.75] font-medium tracking-[-0.012em] text-ice/85">
                    {resource.why || resource.description}
                  </blockquote>
                </div>

                <div className="mt-auto flex flex-col gap-3.5 sm:flex-row sm:items-center">
                  <Button
                    href={resource.url}
                    external
                    externalLabel={`${t.resources.featured.cta} — ${resource.name} (${t.a11y.externalLink})`}
                  >
                    {t.resources.featured.cta}
                  </Button>
                  <Button href={detailHref} variant="ghost">
                    {t.resources.featured.detail}
                    <ArrowUpRight
                      className="size-4"
                      aria-hidden="true"
                    />
                  </Button>
                </div>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
