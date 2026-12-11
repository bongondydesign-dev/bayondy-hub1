import { ArrowDown } from "lucide-react";
import { Eyebrow } from "./ui/Eyebrow";
import { Button } from "./ui/Button";
import { Reveal } from "./ui/Reveal";
import { AKADEMI_URL } from "@/data/site";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface FinalCTAProps {
  locale: Locale;
}

/** CTA final — écho du portail du hero, centre éditorial, Playfair sur un mot. */
export function FinalCTA({ locale }: FinalCTAProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);

  return (
    <section className="pb-32 pt-2 md:pb-44">
      <div className="shell">
        <Reveal>
          <div className="panel tick-frame relative overflow-hidden px-6 py-24 text-center md:py-32">
            {/* Anneaux concentriques en écho au portail */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0">
              <div className="absolute top-1/2 left-1/2 aspect-square h-[125%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-ice/[0.045]" />
              <div className="absolute top-1/2 left-1/2 aspect-square h-[88%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-brand/[0.08]" />
              <div className="absolute top-1/2 left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand/[0.045] blur-[110px]" />
              <div className="grid-lines absolute inset-0 opacity-60 [mask-image:radial-gradient(circle_at_50%_50%,transparent_30%,black_100%)]" />
            </div>

            <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-8">
              <Eyebrow>{t.finalCta.eyebrow}</Eyebrow>

              <h2 className="font-display text-[clamp(2.125rem,1.3rem+3.6vw,3.5rem)] leading-[1.08] font-bold tracking-[-0.032em] text-ice">
                {t.finalCta.titleA}{" "}
                <span className="font-editorial font-medium text-brand-light italic">
                  {t.finalCta.titleAccent}
                </span>{" "}
                {t.finalCta.titleB}
              </h2>

              <p className="max-w-xl text-[0.9375rem] leading-[1.8] text-ice/60">
                {t.finalCta.body}
              </p>

              <div className="flex flex-col gap-3.5 pt-3 sm:flex-row sm:items-center">
                <Button
                  href={AKADEMI_URL}
                  size="lg"
                  external
                  externalLabel={`${t.finalCta.primary} (${t.a11y.externalLink})`}
                >
                  {t.finalCta.primary}
                </Button>
                <Button
                  href={`/${locale}#${ids.univers}`}
                  variant="ghost"
                  size="lg"
                >
                  {t.finalCta.secondary}
                  <ArrowDown
                    className="size-4 transition-transform duration-300 ease-expo group-hover:translate-y-0.5"
                    aria-hidden="true"
                  />
                </Button>
              </div>

              <p
                className="pt-3 font-mono text-[0.625rem] tracking-[0.32em] text-ice/28"
                aria-hidden="true"
              >
                BAYONDY // HUB
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
