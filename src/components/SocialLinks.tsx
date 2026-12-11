import { SectionHeading } from "./ui/SectionHeading";
import { Reveal } from "./ui/Reveal";
import { socialsWithState } from "@/data/socials";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface SocialLinksProps {
  locale: Locale;
}

/**
 * RÉSEAUX SOCIAUX — chapitre 06, index à filets : une seule surface,
 * quatre colonnes divisées par des hairlines (pas de cartes détachées).
 * Seuls les comptes confirmés sont des liens actifs (target=_blank +
 * rel="noopener noreferrer"). Les autres affichent un état d'attente
 * honnête. YouTube reste inactif tant que son URL officielle n'est pas
 * confirmée.
 */
export function SocialLinks({ locale }: SocialLinksProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);
  const items = socialsWithState();

  return (
    <section
      id={ids.networks}
      className="scroll-mt-28 border-t border-ice/[0.06] py-24 md:py-32"
    >
      <div className="shell">
        <SectionHeading
          eyebrow={t.socials.eyebrow}
          title={t.socials.title}
          description={t.socials.description}
          index="06 / 06"
          meta="RÈSO // 04"
        />

        <Reveal delay={140}>
          <ul className="panel mt-14 grid grid-cols-1 overflow-hidden sm:grid-cols-2 md:mt-16 lg:grid-cols-4">
            {items.map((social, i) => {
              const Icon = social.icon;
              const statusLabel =
                social.id === "youtube" ? t.socials.pendingYT : t.socials.pending;
              const isLastRowMobile = i > 0;
              const needsSmBorderT = i >= 2;
              const needsSmBorderL = i % 2 === 1;
              const needsLgBorderT = false;
              const needsLgBorderL = i > 0;

              const cellBorders = [
                isLastRowMobile ? "border-t border-ice/[0.07]" : "",
                needsSmBorderT ? "sm:border-t sm:border-ice/[0.07]" : "",
                i === 1 ? "sm:border-t-0" : "",
                needsSmBorderL ? "sm:border-l sm:border-ice/[0.07]" : "",
                needsLgBorderT ? "" : "lg:border-t-0",
                needsLgBorderL ? "lg:border-l lg:border-ice/[0.07]" : "",
              ]
                .filter(Boolean)
                .join(" ");

              const inner = (
                <>
                  {/* Rangée haute : icône à gauche, index éditorial à droite. */}
                  <span className="flex items-center justify-between">
                    <span
                      className={`grid size-10 place-items-center rounded-xl border bg-white/[0.03] transition-colors duration-300 ${
                        social.active
                          ? "border-brand/22 text-ice/80 group-hover:border-brand/40 group-hover:text-brand-light"
                          : "border-ice/[0.08] text-ice/55"
                      }`}
                    >
                      <Icon className="size-[1rem]" strokeWidth={1.5} aria-hidden="true" />
                    </span>
                    <span
                      aria-hidden="true"
                      className="font-mono text-[0.625rem] tracking-[0.22em] text-ice/25"
                    >
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </span>
                  <span className="flex flex-col gap-1.5 pt-7">
                    <span className="font-display text-[1.0625rem] font-semibold tracking-[-0.01em] text-ice">
                      {social.label}
                    </span>
                    <span
                      className={`inline-flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.18em] uppercase ${
                        social.active
                          ? "text-brand-light group-hover:text-brand"
                          : "text-ice/42"
                      }`}
                    >
                      {social.active ? (
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full bg-brand shadow-[0_0_8px_2px_rgb(255_91_34/0.35)]"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="size-1.5 shrink-0 rounded-full border border-ice/25"
                        />
                      )}
                      {social.active ? social.label : statusLabel}
                    </span>
                  </span>
                </>
              );

              return (
                <li key={social.id} className={cellBorders}>
                  {social.active ? (
                    <a
                      href={social.url ?? "#"}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${social.label} (${t.a11y.externalLink})`}
                      className="group flex h-full flex-col justify-between p-6 transition-colors duration-300 hover:bg-white/[0.03]"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div
                      aria-disabled="true"
                      aria-label={`${social.label} — ${t.socials.pendingAria}`}
                      title={t.socials.pendingAria}
                      className="flex h-full cursor-default flex-col justify-between p-6 opacity-75"
                    >
                      {inner}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </Reveal>
      </div>
    </section>
  );
}
