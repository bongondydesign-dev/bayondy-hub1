import { Check, ArrowUpRight } from "lucide-react";
import { SectionRule } from "./ui/SectionRule";
import { Button } from "./ui/Button";
import { Reveal } from "./ui/Reveal";
import { AKADEMI_URL } from "@/data/site";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface AkademiFeatureProps {
  locale: Locale;
}

/**
 * BAYONDY AKADEMI — chapitre 02, bande contrastée (bleu nuit + filet orange).
 * HUB = découvrir / AKADEMI = apprendre. Aucune fonctionnalité interne
 * d'Akademi n'est recréée ici : le CTA mène vers la plateforme réelle.
 */
export function AkademiFeature({ locale }: AkademiFeatureProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);

  return (
    <section
      id={ids.akademi}
      className="relative scroll-mt-28 border-y border-ice/[0.07] bg-gradient-to-b from-navy via-navy/55 to-obsidian py-24 md:py-32"
    >
      {/* Ligne de lumière orange, ultra-fine, en haut de bande */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/38 to-transparent"
      />

      <div className="shell grid items-center gap-16 lg:grid-cols-[1.06fr_0.94fr] lg:gap-20">
        {/* Contenu */}
        <div className="flex flex-col items-start gap-7">
          <Reveal>
            <SectionRule index="02 / 06" label={t.akademi.eyebrow} meta="GATEWAY // LIVE" />
          </Reveal>

          <Reveal delay={90}>
            <h2 className="font-display text-[clamp(1.875rem,1.2rem+3vw,3rem)] leading-[1.1] font-semibold tracking-[-0.028em] text-ice">
              {t.akademi.titleLine1}
              <br />
              {t.akademi.titleLine2}{" "}
              <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">
                {t.akademi.titleAccent}
              </span>
            </h2>
          </Reveal>

          <Reveal delay={180}>
            <p className="max-w-[54ch] text-[0.9375rem] leading-[1.8] text-ice/62">
              {t.akademi.body}
            </p>
          </Reveal>

          {/* Comparaison HUB / AKADEMI */}
          <Reveal delay={260} className="w-full pt-2">
            <p className="mb-3.5 font-mono text-[0.625rem] tracking-[0.24em] text-ice/40 uppercase">
              {t.akademi.compareTitle}
            </p>
            <div className="grid gap-3 sm:grid-cols-2">
              <ComparePanel
                label={t.akademi.hubLabel}
                tag={t.akademi.hubTag}
                points={t.akademi.hubPoints}
                accent="neutral"
              />
              <ComparePanel
                label={t.akademi.akademiLabel}
                tag={t.akademi.akademiTag}
                points={t.akademi.akademiPoints}
                accent="brand"
              />
            </div>
          </Reveal>

          <Reveal delay={340}>
            <div className="flex flex-col gap-4 pt-2 sm:flex-row sm:items-center sm:gap-6">
              <Button
                href={AKADEMI_URL}
                size="lg"
                external
                externalLabel={`${t.akademi.cta} (${t.a11y.externalLink})`}
              >
                {t.akademi.cta}
              </Button>
              <a
                href={AKADEMI_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.akademi.urlLabel} (${t.a11y.externalLink})`}
                className="link-line inline-flex items-center gap-1.5 px-1 font-mono text-[0.75rem] tracking-[0.14em] text-ice/50 transition-colors duration-300 hover:text-brand-light"
              >
                {t.akademi.urlLabel}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          </Reveal>

          <Reveal delay={400}>
            <p className="border-t border-ice/[0.07] pt-5 text-[0.8125rem] leading-relaxed text-ice/46">
              {t.akademi.disclaimer}
            </p>
          </Reveal>
        </div>

        {/* Visuel — la porte vers Akademi */}
        <Reveal delay={200}>
          <AkademiVisual />
        </Reveal>
      </div>
    </section>
  );
}

function ComparePanel({
  label,
  tag,
  points,
  accent,
}: {
  label: string;
  tag: string;
  points: string[];
  accent: "neutral" | "brand";
}) {
  const brand = accent === "brand";
  return (
    <div
      className={`relative overflow-hidden rounded-xl border p-5 ${
        brand
          ? "border-brand/24 bg-brand/[0.06] shadow-[0_0_44px_-26px_rgb(255_91_34/0.4)]"
          : "border-ice/[0.08] bg-white/[0.025]"
      }`}
    >
      {brand ? (
        <span
          aria-hidden="true"
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/50 to-transparent"
        />
      ) : null}
      <p
        className={`font-mono text-[0.625rem] font-medium tracking-[0.22em] uppercase ${
          brand ? "text-brand-light" : "text-ice/55"
        }`}
      >
        {label}
      </p>
      <p className="mt-1.5 text-[0.8125rem] font-medium text-ice/70">{tag}</p>
      <div className="hairline-t mt-4 pt-4">
        <ul className="space-y-3">
          {points.map((point) => (
            <li key={point} className="flex items-start gap-2.5">
              <Check
                className={`mt-0.5 size-3.5 shrink-0 ${brand ? "text-brand" : "text-ice/40"}`}
                strokeWidth={2.2}
                aria-hidden="true"
              />
              <span className="text-[0.84rem] leading-snug text-ice/66">{point}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** Composition « porte » : deux panneaux de verre séparés d'une couture lumineuse. */
function AkademiVisual() {
  return (
    <div className="relative mx-auto w-full max-w-[440px]" aria-hidden="true">
      {/* Feuille de verre arrière */}
      <div className="absolute top-9 -left-5 hidden h-[calc(100%-4.5rem)] w-16 rotate-[-4deg] rounded-2xl border border-ice/[0.05] bg-white/[0.012] sm:block" />

      <div className="panel relative overflow-hidden p-7">
        {/* Étiquette haute */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45">
            AKADEMI // ENTRY
          </span>
          <span className="inline-flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.26em] text-brand/80">
            <span className="dot-pulse size-1.5 rounded-full bg-brand shadow-[0_0_8px_2px_rgb(255_91_34/0.45)]" />
            LIVE
          </span>
        </div>

        {/* La porte */}
        <div className="relative mt-7 grid h-48 grid-cols-[1fr_auto_1fr] items-stretch gap-0 md:h-52">
          {/* Panneau HUB */}
          <div className="relative overflow-hidden rounded-l-2xl border border-r-0 border-ice/10 bg-white/[0.02]">
            <div className="grid-lines absolute inset-0 opacity-50 [mask-image:linear-gradient(to_right,black,transparent)]" />
            <span className="absolute bottom-4 left-4 font-mono text-[0.625rem] tracking-[0.24em] text-ice/45">
              HUB
            </span>
          </div>

          {/* Couture lumineuse */}
          <div className="relative w-10">
            <div className="absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-brand/70 to-transparent" />
            <div className="absolute top-1/2 left-1/2 size-20 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/25 blur-xl" />
            <div className="absolute top-1/2 left-1/2 size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand shadow-[0_0_16px_4px_rgb(255_91_34/0.55)]" />
          </div>

          {/* Panneau AKADEMI */}
          <div className="relative overflow-hidden rounded-r-2xl border border-l-0 border-brand/30 bg-brand/[0.05]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_20%,rgb(255_91_34/0.14),transparent_55%)]" />
            <span className="absolute right-4 bottom-4 font-mono text-[0.625rem] tracking-[0.24em] text-brand-light/90">
              AKADEMI
            </span>
          </div>
        </div>

        {/* Chips des fondamentaux Akademi */}
        <div className="hairline-t mt-7 flex flex-wrap gap-2 pt-6">
          {["FÒMASYON", "VIDEYO", "PWOGRESYON", "ESPAS ETUDYAN"].map((chip) => (
            <span
              key={chip}
              className="rounded-md border border-ice/10 bg-white/[0.03] px-2.5 py-1.5 font-mono text-[0.625rem] tracking-[0.16em] text-ice/55"
            >
              {chip}
            </span>
          ))}
        </div>

        <p className="mt-6 text-right font-mono text-[0.625rem] tracking-[0.2em] text-ice/38">
          bayondy.vercel.app
        </p>
      </div>
    </div>
  );
}
