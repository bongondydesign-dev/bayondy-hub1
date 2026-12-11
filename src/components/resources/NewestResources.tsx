"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { selectNewResources } from "@/lib/content/selection";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { formatResourceDate } from "./date";
import { useResourceViews } from "./ResourcesLiveProvider";

interface NewestResourcesProps {
  locale: Locale;
}

/**
 * NOUVELLES RESSOURCES — liste éditoriale, date d'ajout réelle (champ
 * dateAdded du CMS). Le contenu vivant suit la liste publiée.
 */
export function NewestResources({ locale }: NewestResourcesProps) {
  const t = getDictionary(locale);
  const views = useResourceViews();
  const newest = selectNewResources(views, 4);
  const detailBase = `/${locale}/resources`;

  if (newest.length === 0) return null;

  return (
    <section className="hairline-t py-24 md:py-28" aria-labelledby="newest-title">
      <div className="shell">
        <SectionHeading
          eyebrow={t.resources.newest.eyebrow}
          title={t.resources.newest.title}
          description={t.resources.newest.description}
          index="R.2"
          meta="LAST IN"
        />

        <div className="mt-14 md:mt-16">
          {newest.map((resource, i) => (
            <Reveal key={resource.slug} delay={i * 60}>
              <Link
                href={`${detailBase}/${resource.slug}`}
                className={`group relative flex flex-col gap-3 py-6 md:flex-row md:items-center md:gap-8 md:py-7 ${
                  i < newest.length - 1 ? "hairline-b" : "border-b border-ice/[0.07]"
                }`}
              >
                <span className="flex items-baseline gap-4 md:w-56 md:shrink-0">
                  <span className="font-mono text-[0.625rem] tracking-[0.18em] text-brand/70">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-ice/45 uppercase">
                    {t.resources.newest.addedLabel} {formatResourceDate(resource.dateAdded, locale)}
                  </span>
                </span>

                <span className="flex flex-1 flex-col gap-2 md:flex-row md:items-baseline md:gap-8">
                  <span className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-ice transition-colors duration-300 group-hover:text-brand-light md:w-52 md:shrink-0">
                    {resource.name}
                  </span>
                  <span className="max-w-[62ch] text-[0.875rem] leading-[1.65] text-ice/55">
                    {resource.description}
                  </span>
                </span>

                <span className="hidden font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase md:flex md:shrink-0 md:items-center md:gap-4">
                  {resource.categoryLabel} · {t.resources.typeNames[resource.type]}
                </span>

                <span
                  aria-hidden="true"
                  className="hidden shrink-0 place-items-center text-brand-light transition-transform duration-300 ease-expo group-hover:translate-x-0.5 md:grid"
                >
                  <ArrowRight className="size-4" aria-hidden="true" />
                </span>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
