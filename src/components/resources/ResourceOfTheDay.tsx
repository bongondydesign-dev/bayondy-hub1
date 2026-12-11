"use client";

import { useEffect, useState } from "react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { selectResourceOfTheDay } from "@/lib/content/selection";
import type { ResourceView } from "@/lib/content/model";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";
import { formatResourceDate } from "./date";
import { ResourceMark } from "./ResourceMark";
import { useResourceViews } from "./ResourcesLiveProvider";

interface ResourceOfTheDayProps {
  locale: Locale;
  /** Vue initiale calculée côté serveur — évite tout décalage d'hydratation. */
  fallback: ResourceView;
}

/**
 * RESSOURCE DU JOUR — rotation déterministe (un cran par jour). La
 * sélection initiale vient du serveur ; le jour changeant, le client
 * recalcule après montage, sans décalage d'hydratation.
 */
export function ResourceOfTheDay({ locale, fallback }: ResourceOfTheDayProps) {
  const t = getDictionary(locale);
  const views = useResourceViews();
  const [resource, setResource] = useState<ResourceView>(fallback);

  useEffect(() => {
    /* Microtask : la rotation dépend de la date du jour — système
       externe ; setState asynchrone conforme aux règles react-hooks. */
    let cancelled = false;
    Promise.resolve().then(() => {
      if (!cancelled && views.length > 0) {
        setResource(selectResourceOfTheDay(views));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [views]);

  return (
    <section className="hairline-t py-24 md:py-28" aria-labelledby="resource-day">
      <div className="shell">
        <Reveal>
          <article className="panel relative overflow-hidden px-7 py-9 md:px-10 md:py-11">
            {/* Fil d'ariane orange côté gauche — guidance, très discret */}
            <span
              aria-hidden="true"
              className="absolute inset-y-6 left-0 w-px bg-gradient-to-b from-transparent via-brand/45 to-transparent"
            />

            <div className="relative grid gap-8 lg:grid-cols-[auto_1fr_auto] lg:items-center lg:gap-12">
              <div className="flex flex-col gap-5">
                <ResourceMark
                  slug={resource.slug}
                  logoUrl={resource.logoUrl}
                  logoAlt={resource.logoAlt}
                  className="size-16 rounded-2xl"
                  width={128}
                  iconClassName="size-7"
                />
              </div>

              <div className="flex min-w-0 flex-col gap-3.5">
                <p className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <span
                    id="resource-day"
                    className="font-mono text-[0.6875rem] tracking-[0.24em] text-brand-light uppercase"
                  >
                    {t.resources.day.eyebrow}
                  </span>
                  <span className="font-mono text-[0.625rem] tracking-[0.18em] text-ice/35 uppercase">
                    {formatResourceDate(resource.dateAdded, locale)} ·{" "}
                    {resource.categoryLabel} · {t.resources.typeNames[resource.type]}
                  </span>
                </p>

                <h2 className="font-display text-[clamp(1.375rem,1.1rem+1.2vw,1.875rem)] leading-tight font-semibold tracking-[-0.02em] text-ice">
                  {resource.name}
                </h2>

                <p className="max-w-[60ch] text-[0.9375rem] leading-[1.75] text-ice/60">
                  {resource.description}
                </p>

                <p className="max-w-[60ch] text-[0.875rem] leading-[1.7] text-ice/50">
                  <span className="font-mono text-[0.625rem] tracking-[0.2em] text-ice/40 uppercase">
                    {t.resources.day.whyLabel} —{" "}
                  </span>
                  {resource.why || resource.description}
                </p>
              </div>

              <div className="flex lg:justify-end">
                <Button href={`/${locale}/resources/${resource.slug}`} variant="ghost">
                  {t.resources.day.cta}
                </Button>
              </div>
            </div>
          </article>
        </Reveal>
      </div>
    </section>
  );
}
