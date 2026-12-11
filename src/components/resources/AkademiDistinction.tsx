import { AKADEMI_URL } from "@/data/site";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { Button } from "@/components/ui/Button";
import { Reveal } from "@/components/ui/Reveal";

interface AkademiDistinctionProps {
  locale: Locale;
}

/**
 * BANDE DE CLARIFICATION — RESOURCES et AKADEMI ont des rôles distincts :
 * l'une sélectionne des ressources externes gratuites, l'autre forme avec
 * les contenus propres à BAYONDY. Affichée en pied des pages Resources.
 */
export function AkademiDistinction({ locale }: AkademiDistinctionProps) {
  const t = getDictionary(locale);

  return (
    <section className="hairline-t py-24 md:py-28">
      <div className="shell">
        <Reveal>
          <div className="panel relative overflow-hidden px-7 py-10 md:px-12 md:py-14">
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_0%,rgb(255_255_255/0.04),transparent_46%)]"
            />

            <div className="relative grid gap-8 md:grid-cols-[1.1fr_0.9fr] md:items-center md:gap-14">
              <div className="flex flex-col gap-5">
                <p className="font-mono text-[0.6875rem] tracking-[0.24em] text-brand-light uppercase">
                  {t.resources.akademi.eyebrow}
                </p>
                <h2 className="font-display text-[clamp(1.5rem,1.2rem+1.4vw,2rem)] leading-tight font-semibold tracking-[-0.022em] text-ice">
                  {t.resources.akademi.title}
                </h2>
                <p className="max-w-[58ch] text-[0.9375rem] leading-[1.8] text-ice/60">
                  {t.resources.akademi.body}
                </p>
              </div>

              <div className="flex md:justify-end">
                <Button
                  href={AKADEMI_URL}
                  size="lg"
                  external
                  externalLabel={`${t.akademi.cta} (${t.a11y.externalLink})`}
                >
                  {t.akademi.cta}
                </Button>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
