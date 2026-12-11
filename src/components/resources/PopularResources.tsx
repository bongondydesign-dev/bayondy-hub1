"use client";

import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { selectPopularResources } from "@/lib/content/selection";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { ResourceCard } from "./ResourceCard";
import { useResourceViews } from "./ResourcesLiveProvider";

interface PopularResourcesProps {
  locale: Locale;
  labels: import("./labels").ResourceUiLabels;
}

/**
 * LES PLUS UTILES — sélection manuelle (champ `popular` du catalogue /
 * recommandations CMS), zéro statistique inventée. Le contenu vivant
 * suit la liste publiée.
 */
export function PopularResources({ locale, labels }: PopularResourcesProps) {
  const t = getDictionary(locale);
  const views = useResourceViews();
  const popular = selectPopularResources(views);

  if (popular.length === 0) return null;

  return (
    <section className="hairline-t py-24 md:py-28" aria-labelledby="popular-title">
      <div className="shell">
        <SectionHeading
          eyebrow={t.resources.popular.eyebrow}
          title={t.resources.popular.title}
          description={t.resources.popular.description}
          index="R.1"
          meta={t.resources.library.categoriesLabel.toUpperCase()}
        />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 md:mt-16 md:gap-5">
          {popular.slice(0, 6).map((resource, i) => (
            <Reveal key={resource.slug} delay={i * 60} className="h-full">
              <ResourceCard
                resource={resource}
                labels={labels}
                detailBase={`/${locale}/resources`}
              />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
