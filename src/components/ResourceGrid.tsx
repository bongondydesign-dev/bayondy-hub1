import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SectionHeading } from "./ui/SectionHeading";
import { Reveal } from "./ui/Reveal";
import { Button } from "./ui/Button";
import { getContentCategories, getResourceViews } from "@/lib/content";
import { selectPopularResources } from "@/lib/content/selection";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface ResourceGridProps {
  locale: Locale;
}

/**
 * RESSOURCES — chapitre 05 : vitrine de BAYONDY RESOURCES.
 * À gauche, le CTA « Besoin d'un outil ? » ; à droite, la sélection
 * la plus utile. Toutes les routes mènent à la bibliothèque réelle.
 * Seuls des chiffres calculés sur les données sont affichés.
 */
export async function ResourceGrid({ locale }: ResourceGridProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);
  const tr = t.resources;

  const views = await getResourceViews(locale);
  const categories = await getContentCategories("resource", locale);
  const picks = selectPopularResources(views).slice(0, 4);

  return (
    <section
      id={ids.resources}
      className="scroll-mt-28 border-t border-ice/[0.06] py-24 md:py-28"
    >
      <div className="shell">
        <SectionHeading
          eyebrow={tr.home.eyebrow}
          title={tr.home.title}
          description={tr.home.description}
          index="05 / 06"
          meta="LIB // OPEN"
        />

        <div className="mt-14 grid gap-4 md:mt-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-5">
          {/* CTA — « Besoin d'un outil ? » */}
          <Reveal className="h-full">
            <div className="panel panel-hover relative flex h-full flex-col justify-between gap-10 overflow-hidden p-7 md:p-9">
              {/* Décor — grille + halo, discipline du système */}
              <span
                aria-hidden="true"
                className="grid-lines pointer-events-none absolute inset-0 opacity-60 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
              />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent"
              />

              <div className="relative flex flex-col gap-6">
                <h3 className="max-w-[22ch] font-display text-[clamp(1.5rem,1.2rem+1.6vw,2.125rem)] leading-tight font-semibold tracking-[-0.022em] text-ice">
                  {tr.home.ctaTitle}
                </h3>
                <p className="max-w-[46ch] text-[0.9375rem] leading-[1.8] text-ice/60">
                  {tr.home.ctaBody}
                </p>
              </div>

              <div className="relative flex flex-col items-start gap-6">
                <Button href={`/${locale}/resources`}>{tr.home.cta}</Button>
                <p className="font-mono text-[0.625rem] tracking-[0.2em] text-ice/38 uppercase">
                  {views.length} {tr.library.resultsPlural.replace("{n}", "").trim()} ·{" "}
                  {categories.length} {tr.library.categoriesLabel} ·{" "}
                  {tr.pricingNames.gratuit} / {tr.pricingNames.freemium.toUpperCase()}
                </p>
              </div>
            </div>
          </Reveal>

          {/* Sélection — les plus utiles, accès direct aux fiches */}
          <Reveal delay={90} className="h-full">
            <div className="panel relative flex h-full flex-col p-7 md:p-9">
              <p className="font-mono text-[0.625rem] tracking-[0.24em] text-ice/45 uppercase">
                {tr.home.picksLabel}
              </p>

              <ul className="mt-2 flex flex-1 flex-col">
                {picks.map((resource, i) => {
                  return (
                    <li
                      key={resource.slug}
                      className={`group/row relative ${i < picks.length - 1 ? "hairline-b" : "border-b border-ice/[0.07]"}`}
                    >
                      <Link
                        href={`/${locale}/resources/${resource.slug}`}
                        className="flex items-center gap-4 py-5 transition-colors duration-300 md:gap-5"
                      >
                        <span
                          aria-hidden="true"
                          className="font-mono text-[0.625rem] tracking-[0.18em] text-brand/70"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        {resource.logoUrl ? (
                          <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-xl border border-ice/[0.08] bg-white/[0.04]">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={resource.logoUrl}
                              alt={resource.logoAlt ?? ""}
                              width={64}
                              height={64}
                              loading="lazy"
                              decoding="async"
                              className="size-full object-contain p-1"
                            />
                          </span>
                        ) : (
                          <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] font-display text-[0.9rem] font-bold text-ice/55 transition-colors duration-300 group-hover/row:border-brand/30 group-hover/row:text-brand-light">
                            {resource.name.charAt(0).toUpperCase()}
                          </span>
                        )}
                        <span className="flex min-w-0 flex-col gap-1">
                          <span className="truncate font-display text-[1rem] font-semibold tracking-[-0.012em] text-ice transition-colors duration-300 group-hover/row:text-brand-light">
                            {resource.name}
                          </span>
                          <span className="font-mono text-[0.5625rem] tracking-[0.18em] text-ice/40 uppercase">
                            {resource.categoryLabel} · {tr.typeNames[resource.type]}
                          </span>
                        </span>
                        <ArrowUpRight
                          className="ml-auto size-4 shrink-0 text-ice/35 transition-all duration-300 ease-expo group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5 group-hover/row:text-brand-light"
                          aria-hidden="true"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>

              <Link
                href={`/${locale}/resources`}
                className="link-line mt-6 inline-flex w-fit items-center gap-2 font-mono text-[0.6875rem] tracking-[0.18em] text-ice/55 uppercase transition-colors duration-300 hover:text-ice"
              >
                {tr.home.cta}
              </Link>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
