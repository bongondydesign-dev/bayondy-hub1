import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ShieldCheck } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import type { ResourceView } from "@/lib/content/model";
import { RichText } from "@/lib/content/rich-text";
import { formatResourceDate } from "./date";
import { ResourceCard } from "./ResourceCard";
import { ResourceMark } from "./ResourceMark";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { Reveal } from "@/components/ui/Reveal";

interface ResourceDetailViewProps {
  view: ResourceView;
  similar: ResourceView[];
  locale: Locale;
  /** Libellés sérialisés (requis pour le rendu client). */
  labels: import("./labels").ResourceUiLabels;
}

/**
 * FICHE RESSOURCE — composant de présentation neutre : rendu côté
 * serveur (fiche statique) comme côté client (fiche servie après
 * publication, shell /resources/view).
 */
export function ResourceDetailView({
  view: resource,
  similar,
  locale,
  labels,
}: ResourceDetailViewProps) {
  const t = getDictionary(locale);
  const td = t.resources.detail;
  const detailBase = `/${locale}/resources`;

  const disclaimer = td.disclaimer.replace("{name}", resource.name);
  const added = formatResourceDate(resource.dateAdded, locale);
  const updated = formatResourceDate(resource.lastUpdated.slice(0, 10), locale);

  const metaRows: { label: string; value: string }[] = [
    { label: td.metaCategory, value: resource.categoryLabel },
    { label: td.metaType, value: t.resources.typeNames[resource.type] },
    { label: td.metaLevel, value: t.resources.levelNames[resource.level] },
    { label: td.metaPricing, value: t.resources.pricingNames[resource.pricing] },
    {
      label: td.metaLanguages,
      value: resource.languages.map((l) => l.toUpperCase()).join(" · ") || "—",
    },
    { label: td.metaAdded, value: added },
    { label: td.metaUpdated, value: updated },
  ];

  return (
    <main id="main">
      {/* FIL D'ARIANE + RETOUR */}
      <div className="shell pt-30 md:pt-36">
        <nav
          aria-label={td.breadcrumbLabel}
          className="hero-fade flex flex-wrap items-center gap-x-3 gap-y-2 font-mono text-[0.625rem] tracking-[0.2em] uppercase"
        >
          <Link
            href={detailBase}
            className="inline-flex items-center gap-2 text-ice/50 transition-colors duration-300 hover:text-ice"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            {td.backLabel}
          </Link>
          <span aria-hidden="true" className="text-ice/25">/</span>
          <Link
            href={detailBase}
            className="text-ice/50 transition-colors duration-300 hover:text-ice"
          >
            BAYONDY RESOURCES
          </Link>
          <span aria-hidden="true" className="text-ice/25">/</span>
          <span aria-current="page" className="text-brand-light">
            {resource.name}
          </span>
        </nav>
      </div>

      {/* EN-TÊTE DE FICHE */}
      <section className="shell pt-10 pb-14 md:pt-14 md:pb-16">
        <div className="flex flex-col gap-9">
          <div className="flex flex-col items-start gap-6 md:flex-row md:items-center md:gap-8">
            <ResourceMark
              slug={resource.slug}
              logoUrl={resource.logoUrl}
              logoAlt={resource.logoAlt}
              className="size-20 rounded-[1.4rem] md:size-24"
              width={192}
              iconClassName="size-8 md:size-10"
            />

            <div className="flex flex-col gap-4">
              <h1 className="font-display text-[clamp(2rem,1.4rem+3vw,3.25rem)] leading-[1.05] font-bold tracking-[-0.03em] text-ice">
                {resource.name}
              </h1>

              <div className="flex flex-wrap items-center gap-2.5">
                <span className="rounded-full border border-ice/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                  {resource.categoryLabel} · {t.resources.typeNames[resource.type]}
                </span>
                <span className="rounded-full border border-ice/[0.1] bg-white/[0.03] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-ice/60 uppercase">
                  {t.resources.levelNames[resource.level]}
                </span>
                <span
                  className={`rounded-full px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] uppercase ${
                    resource.pricing === "gratuit"
                      ? "border border-brand/25 bg-brand/[0.07] text-brand-light"
                      : "border border-ice/[0.1] bg-white/[0.03] text-ice/60"
                  }`}
                >
                  {t.resources.pricingNames[resource.pricing]}
                </span>
                {resource.recommended || resource.featured ? (
                  <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.06] px-3.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-brand-light uppercase">
                    <ShieldCheck className="size-3.5" aria-hidden="true" />
                    {resource.featured ? labels.featured : labels.recommended}
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          <p className="hero-fade max-w-[64ch] text-[1.0625rem] leading-[1.8] text-ice/70">
            {resource.description}
          </p>

          <div className="flex flex-wrap items-center gap-3.5">
            <Button
              href={resource.url}
              size="lg"
              external
              externalLabel={`${t.resources.card.access} — ${resource.name} (${t.a11y.externalLink})`}
            >
              {t.resources.card.access}
            </Button>
            <span className="inline-flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.16em] text-ice/40 uppercase">
              <ArrowUpRight className="size-3.5" aria-hidden="true" />
              {td.officialNote} · {resource.domain}
            </span>
          </div>
        </div>
      </section>

      {/* CORPS — description, fonctionnalités, métadonnées, recommandation */}
      <section className="hairline-t py-16 md:py-20">
        <div className="shell grid gap-12 lg:grid-cols-[1fr_340px] lg:gap-16">
          {/* Colonne éditoriale */}
          <div className="flex flex-col gap-12">
            {resource.long.length > 0 ? (
              <Reveal>
                <div className="flex flex-col gap-6">
                  <Eyebrow>{resource.name}</Eyebrow>
                  <RichText blocks={resource.long} className="max-w-[64ch]" />
                </div>
              </Reveal>
            ) : null}

            {resource.features.length > 0 ? (
              <Reveal delay={80}>
                <div className="flex flex-col gap-5">
                  <p className="font-mono text-[0.6875rem] tracking-[0.24em] text-ice/45 uppercase">
                    {td.featuresTitle}
                  </p>
                  <ul className="grid gap-x-10 sm:grid-cols-2">
                    {resource.features.map((feature, i) => (
                      <li
                        key={feature}
                        className={`flex items-baseline gap-4 py-3.5 ${
                          i < resource.features.length - 1 || i % 2 === 0
                            ? "hairline-b"
                            : "border-b border-ice/[0.07]"
                        }`}
                      >
                        <span className="shrink-0 font-mono text-[0.625rem] tracking-[0.18em] text-brand/70">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[0.875rem] leading-[1.65] text-ice/65">
                          {feature}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>
            ) : null}

            {resource.why ? (
              <Reveal delay={120}>
                <div className="panel relative overflow-hidden p-7 md:p-9">
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/40 to-transparent"
                  />
                  <p className="inline-flex items-center gap-2.5 font-mono text-[0.625rem] tracking-[0.22em] text-brand-light uppercase">
                    <ShieldCheck className="size-4" strokeWidth={1.5} aria-hidden="true" />
                    {t.resources.featured.whyLabel}
                  </p>
                  <blockquote className="mt-4 font-display text-[1.0625rem] leading-[1.8] font-medium tracking-[-0.012em] text-ice/85">
                    {resource.why}
                  </blockquote>
                </div>
              </Reveal>
            ) : null}
          </div>

          {/* Colonne métadonnées + action */}
          <Reveal delay={60} className="lg:sticky lg:top-28 lg:self-start">
            <aside className="panel relative overflow-hidden">
              <div className="flex flex-col">
                {metaRows.map((row) => (
                  <div
                    key={row.label}
                    className="flex items-center justify-between gap-6 border-b border-ice/[0.06] px-6 py-4"
                  >
                    <span className="font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
                      {row.label}
                    </span>
                    <span className="text-right text-[0.84rem] font-medium text-ice/80">
                      {row.value}
                    </span>
                  </div>
                ))}
                <div className="flex items-center justify-between gap-6 px-6 py-4">
                  <span className="font-mono text-[0.625rem] tracking-[0.18em] text-ice/40 uppercase">
                    {td.officialNote.split(" — ")[0]}
                  </span>
                  <span className="text-right font-mono text-[0.84rem] text-brand-light">
                    {resource.domain}
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-4 border-t border-ice/[0.06] p-6">
                <Button
                  href={resource.url}
                  external
                  externalLabel={`${t.resources.card.access} — ${resource.name} (${t.a11y.externalLink})`}
                  className="w-full"
                >
                  {t.resources.card.access}
                </Button>
                <p className="text-[0.75rem] leading-[1.7] text-ice/45">{disclaimer}</p>
              </div>
            </aside>
          </Reveal>
        </div>
      </section>

      {/* RESSOURCES SIMILAIRES */}
      {similar.length > 0 ? (
        <section className="hairline-t py-24 md:py-28" aria-labelledby="similar-title">
          <div className="shell">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <h2
                id="similar-title"
                className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] leading-tight font-semibold tracking-[-0.022em] text-ice"
              >
                {td.similarTitle}
              </h2>
              <Link
                href={detailBase}
                className="link-line inline-flex items-center gap-2 font-mono text-[0.6875rem] tracking-[0.18em] text-ice/55 uppercase transition-colors duration-300 hover:text-ice"
              >
                {td.backLabel}
              </Link>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 xl:grid-cols-3 md:gap-5">
              {similar.map((item, i) => (
                <Reveal key={item.slug} delay={i * 60} className="h-full">
                  <ResourceCard resource={item} labels={labels} detailBase={detailBase} />
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </main>
  );
}
