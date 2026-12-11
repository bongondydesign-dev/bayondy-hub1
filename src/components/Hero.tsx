import { ArrowDown } from "lucide-react";
import { Button } from "./ui/Button";
import { Eyebrow } from "./ui/Eyebrow";
import { PortalMark } from "./Hero/PortalMark";
import { AKADEMI_URL } from "@/data/site";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface HeroProps {
  locale: Locale;
}

/**
 * Chorégraphie d'entrée du hero — délais en secondes, cadence lente.
 * Le titre monte ligne par ligne (masque), le reste se fond en place.
 * CSS pur : aucune dépendance JS, état final visible sans animation.
 */
const HERO_TIMING = {
  eyebrow: "0.06s",
  line1: "0.16s",
  line2: "0.28s",
  description: "0.42s",
  cta: "0.56s",
  portal: "0.66s",
  status: "0.84s",
} as const;

/** Particules géométriques du décor — dérive atmosphérique extrêmement lente. */
const HERO_PARTICLES = [
  { pos: "left-[9%] top-[16%] size-[3px] rounded-full bg-ice/25", dur: "21s", delay: "-4s", wideOnly: true },
  { pos: "left-[30%] top-[66%] size-1 rotate-45 border border-ice/25", dur: "26s", delay: "-12s", wideOnly: false },
  { pos: "left-[4%] top-[78%] h-2.5 w-px bg-brand/30", dur: "18s", delay: "-7s", wideOnly: false },
  { pos: "right-[5%] top-[72%] size-[4px] rounded-full bg-brand-light/20", dur: "24s", delay: "-16s", wideOnly: true },
  { pos: "right-[37%] top-[7%] size-[2px] rounded-full bg-ice/30", dur: "19s", delay: "-2s", wideOnly: false },
  { pos: "right-[15%] top-[28%] h-2 w-px bg-ice/20", dur: "17s", delay: "-9s", wideOnly: true },
];

/**
 * HERO — point culminant visuel de la page.
 * Scène cinématique : gradient radial, halo orange, grille architecturale,
 * particules géométriques — tout en CSS pur, sans coût de chargement.
 * Deux colonnes : message à gauche, portail « B » à droite.
 * Strip de statut en base : données factuelles, respiration maîtrisée.
 */
export function Hero({ locale }: HeroProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);

  return (
    <section className="relative overflow-hidden pt-44 pb-10 md:pt-52 md:pb-14">
      {/* Profondeur cinématique — couches scopées au hero, 100 % CSS */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        {/* Gradient radial très subtil — la scène s'éclaire autour du portail */}
        <div className="absolute inset-0 bg-[radial-gradient(60%_54%_at_70%_42%,rgb(255_255_255/0.04),transparent_72%)]" />
        {/* Grille architecturale locale, révélée autour du portail */}
        <div className="grid-lines absolute inset-0 opacity-60 [mask-image:radial-gradient(70%_75%_at_70%_45%,black_15%,transparent_82%)]" />
        {/* Profondeur atmosphérique — halo froid de contrepoint, bas gauche */}
        <div className="absolute bottom-[-14%] left-[-8%] h-[24rem] w-[24rem] rounded-full bg-[#2b3a5e]/12 blur-[110px]" />
        {/* Particules géométriques */}
        {HERO_PARTICLES.map((p) => (
          <span
            key={p.pos}
            className={`particle absolute ${p.pos} ${p.wideOnly ? "hidden md:block" : ""}`}
            style={{ animationDuration: p.dur, animationDelay: p.delay }}
          />
        ))}
        {/* Respiration basse — fondu vers la section suivante */}
        <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-b from-transparent to-obsidian/70" />
      </div>

      <div className="shell relative grid items-center gap-16 lg:grid-cols-[1.02fr_0.98fr] lg:gap-12">
        {/* Colonne gauche — message, apparition progressive */}
        <div className="flex flex-col items-start gap-8">
          <div className="hero-fade" style={{ "--hd": HERO_TIMING.eyebrow } as React.CSSProperties}>
            <Eyebrow>BAYONDY / DIGITAL ECOSYSTEM</Eyebrow>
          </div>

          <h1 className="font-display text-[clamp(2.625rem,1.5rem+5vw,4.75rem)] leading-[1.04] font-bold tracking-[-0.035em] text-ice">
            <span className="hero-line">
              <span
                className="hero-line-in"
                style={{ "--hd": HERO_TIMING.line1 } as React.CSSProperties}
              >
                {t.hero.titleLine1}
              </span>
            </span>
            <span className="hero-line">
              <span
                className="hero-line-in"
                style={{ "--hd": HERO_TIMING.line2 } as React.CSSProperties}
              >
                {t.hero.titleLine2}{" "}
                <span className="bg-gradient-to-r from-brand to-brand-light bg-clip-text text-transparent">
                  {t.hero.titleAccent}
                </span>
              </span>
            </span>
          </h1>

          <div
            className="hero-fade max-w-[52ch] text-[1.0625rem] leading-[1.8] text-ice/64"
            style={{ "--hd": HERO_TIMING.description } as React.CSSProperties}
          >
            <p>{t.hero.description}</p>
          </div>

          <div
            className="hero-fade flex flex-col gap-3.5 pt-1 sm:flex-row sm:items-center"
            style={{ "--hd": HERO_TIMING.cta } as React.CSSProperties}
          >
            <Button href={`/${locale}#${ids.univers}`} size="lg">
              {t.hero.primaryCta}
              <ArrowDown
                className="size-4 transition-transform duration-300 ease-expo group-hover:translate-y-0.5"
                aria-hidden="true"
              />
            </Button>
            <Button
              href={AKADEMI_URL}
              variant="ghost"
              size="lg"
              external
              externalLabel={`${t.hero.secondaryCta} (${t.a11y.externalLink})`}
            >
              {t.hero.secondaryCta}
            </Button>
          </div>
        </div>

        {/* Colonne droite — le portail, posé en dernier */}
        <div
          className="hero-fade relative"
          style={{ "--hd": HERO_TIMING.portal } as React.CSSProperties}
        >
          <PortalMark />
        </div>
      </div>

      {/* Strip de statut — faits structurels, rien de plus. */}
      <div
        className="hero-fade shell relative"
        style={{ "--hd": HERO_TIMING.status } as React.CSSProperties}
      >
        <div className="hairline-t mt-20 flex flex-wrap items-center gap-x-10 gap-y-3 pt-6 md:mt-24">
          <p className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/40 uppercase">
            {t.hero.note}
          </p>
          <p className="inline-flex items-center gap-2.5 font-mono text-[0.625rem] tracking-[0.26em] text-ice/40 uppercase">
            <span
              aria-hidden="true"
              className="dot-pulse size-1.5 rounded-full bg-brand-light shadow-[0_0_10px_2px_rgb(255_138_96/0.5)]"
            />
            AKADEMI — LIVE
          </p>
          <p
            aria-hidden="true"
            className="ml-auto hidden font-mono text-[0.625rem] tracking-[0.3em] text-ice/30 uppercase sm:block"
          >
            HT · FR · EN
          </p>
        </div>
      </div>
    </section>
  );
}
