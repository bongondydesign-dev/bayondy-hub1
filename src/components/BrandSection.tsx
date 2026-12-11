import { SectionRule } from "./ui/SectionRule";
import { Reveal } from "./ui/Reveal";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";

interface BrandSectionProps {
  locale: Locale;
}

/**
 * MARQUE / VISION — chapitre manifeste, sans numéro d'index.
 * Composition éditoriale : manifeste à gauche, trois piliers en liste
 * à filets à droite (pas de cartes : le rythme change, l'air entre).
 */
export function BrandSection({ locale }: BrandSectionProps) {
  const t = getDictionary(locale);

  return (
    <section className="pt-24 pb-24 md:pt-32 md:pb-28">
      <div className="shell">
        <Reveal>
          <SectionRule label={t.brand.eyebrow} meta="EST. AYITI" />
        </Reveal>

        <div className="mt-12 grid gap-14 md:mt-16 md:grid-cols-[1.05fr_0.95fr] md:gap-20">
          {/* Manifeste */}
          <div className="flex flex-col items-start gap-7">
            <Reveal delay={90}>
              <h2 className="max-w-md font-display text-[clamp(1.875rem,1.2rem+3vw,3rem)] leading-[1.1] font-semibold tracking-[-0.028em] text-ice">
                {t.brand.title}
              </h2>
            </Reveal>

            {t.brand.body.map((paragraph, i) => (
              <Reveal key={i} delay={170 + i * 70}>
                <p className="max-w-[54ch] text-[0.9375rem] leading-[1.82] text-ice/62">
                  {paragraph}
                </p>
              </Reveal>
            ))}

            {/* Accent éditorial Playfair — usage rare et précis */}
            <Reveal delay={320}>
              <p className="mt-2 border-l border-brand/40 pl-6 font-editorial text-[1.375rem] leading-snug text-ice/85 italic">
                « {t.brand.quote} »
              </p>
            </Reveal>
          </div>

          {/* Piliers — index à filets */}
          <div className="flex flex-col justify-center md:pt-8">
            <div className="hairline-t">
              {t.brand.pillars.map((pillar, i) => (
                <Reveal key={pillar.title} delay={i * 100}>
                  <div
                    className={`group flex items-baseline gap-6 py-8 ${
                      i < t.brand.pillars.length - 1
                        ? "hairline-b"
                        : "border-b border-ice/[0.07]"
                    }`}
                  >
                    <span className="shrink-0 font-mono text-[0.6875rem] tracking-[0.2em] text-brand/80 transition-colors duration-300 group-hover:text-brand">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <div className="flex flex-col gap-2">
                      <h3 className="font-display text-[1.125rem] font-semibold tracking-[-0.012em] text-ice">
                        {pillar.title}
                      </h3>
                      <p className="max-w-[42ch] text-[0.875rem] leading-[1.65] text-ice/57">
                        {pillar.text}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
