import {
  MessageCircleQuestion,
  Share2,
  GraduationCap,
  HeartHandshake,
} from "lucide-react";
import { SectionRule } from "./ui/SectionRule";
import { Reveal } from "./ui/Reveal";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface CommunityFeatureProps {
  locale: Locale;
}

const valueIcons = [
  MessageCircleQuestion,
  Share2,
  GraduationCap,
  HeartHandshake,
];

/**
 * BAYONDY COMMUNITY — chapitre 03, respiration calme après la bande Akademi.
 * Composition inversée (visuel à gauche). Une seule surface à filets pour
 * les valeurs — pas de collection de cartes. L'invitation WhatsApp n'est
 * affichée QUE si son URL officielle est disponible — sinon état d'attente
 * honnête, sans faux lien.
 */
export function CommunityFeature({ locale }: CommunityFeatureProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);

  return (
    <section id={ids.community} className="scroll-mt-28 pt-24 pb-24 md:pt-32 md:pb-32">
      <div className="shell grid items-center gap-16 lg:grid-cols-[0.92fr_1.08fr] lg:gap-20">
        {/* Visuel — réseau nodal (ordre inversé sur desktop) */}
        <Reveal delay={180} className="order-2 lg:order-1">
          <CommunityVisual />
        </Reveal>

        {/* Contenu */}
        <div className="order-1 flex flex-col items-start gap-7 lg:order-2">
          <Reveal>
            <SectionRule index="03 / 06" label={t.community.eyebrow} meta="WA // SOON" />
          </Reveal>

          <Reveal delay={90}>
            <h2 className="font-display text-[clamp(1.875rem,1.2rem+3vw,3rem)] leading-[1.1] font-semibold tracking-[-0.028em] text-ice">
              {t.community.title}
            </h2>
          </Reveal>

          <Reveal delay={170}>
            <p className="max-w-[54ch] text-[0.9375rem] leading-[1.8] text-ice/62">
              {t.community.body}
            </p>
          </Reveal>

          {/* Valeurs — une seule surface, division par filets internes,
              index éditorial continu (01–04) comme les piliers du manifeste. */}
          <Reveal delay={250} className="w-full">
            <ul className="panel grid grid-cols-1 overflow-hidden sm:grid-cols-2">
              {t.community.values.map((value, i) => {
                const Icon = valueIcons[i] ?? HeartHandshake;
                return (
                  <li
                    key={value.title}
                    className={`group flex items-start gap-4 p-5 ${
                      i > 0 ? "border-t border-ice/[0.07]" : ""
                    } ${i === 1 ? "sm:border-t-0" : ""} ${
                      i % 2 === 1 ? "sm:border-l sm:border-ice/[0.07]" : ""
                    }`}
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-lg border border-ice/10 bg-white/[0.03] text-ice/65 transition-colors duration-300 group-hover:border-brand/25 group-hover:text-brand-light">
                      <Icon className="size-4" strokeWidth={1.7} aria-hidden="true" />
                    </span>
                    <span className="flex min-w-0 flex-col gap-1">
                      <span className="flex items-baseline gap-2.5">
                        <span
                          aria-hidden="true"
                          className="font-mono text-[0.5625rem] tracking-[0.2em] text-brand/60"
                        >
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span className="text-[0.875rem] font-semibold text-ice">
                          {value.title}
                        </span>
                      </span>
                      <span className="text-[0.8rem] leading-snug text-ice/55">
                        {value.text}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </Reveal>

          {/* CTA WhatsApp — état d'attente tant que l'URL officielle n'est pas disponible */}
          <Reveal delay={330} className="w-full">
            <div className="flex flex-col gap-3 rounded-xl border border-dashed border-ice/[0.12] bg-white/[0.015] p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
              <div className="flex items-center gap-4">
                <span className="font-mono text-[0.625rem] tracking-[0.24em] text-ice/50">
                  WHATSAPP
                </span>
                <span
                  aria-hidden="true"
                  className="hidden h-4 w-px bg-ice/10 sm:block"
                />
                <span className="text-[0.875rem] font-medium text-ice/70">
                  {t.community.ctaPending}
                </span>
              </div>
              <span className="shrink-0 self-start rounded-full border border-ice/12 bg-white/[0.03] px-3 py-1 font-mono text-[0.625rem] tracking-[0.18em] text-ice/45 uppercase sm:self-auto">
                {t.projects.emptyTag}
              </span>
            </div>
            <p className="mt-3 px-1 text-[0.78rem] leading-relaxed text-ice/40">
              {t.community.ctaPendingNote}
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/**
 * Réseau nodal : un nœud central orange connecté aux satellites de
 * l'écosystème. SVG statique, un seul point en pulsation lente.
 */
function CommunityVisual() {
  const satellites = [
    { cx: 18, cy: 30 },
    { cx: 50, cy: 12 },
    { cx: 82, cy: 26 },
    { cx: 14, cy: 68 },
    { cx: 86, cy: 70 },
    { cx: 44, cy: 88 },
    { cx: 72, cy: 90 },
  ];

  return (
    <div
      className="relative mx-auto w-full max-w-[420px]"
      role="img"
      aria-label="Schéma du réseau communautaire BAYONDY — des membres connectés autour d'un centre"
    >
      <div className="panel relative aspect-square overflow-hidden rounded-[2rem]">
        <div className="grid-lines absolute inset-0 opacity-70 [mask-image:radial-gradient(circle_at_50%_50%,black_35%,transparent_85%)]" />

        <svg
          viewBox="0 0 100 100"
          className="absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {/* Anneau de référence */}
          <circle
            cx={50}
            cy={50}
            r={38}
            fill="none"
            stroke="rgb(244 245 247 / 0.06)"
            strokeWidth={0.3}
          />
          {/* Connexions */}
          {satellites.map((s, i) => (
            <line
              key={i}
              x1={50}
              y1={50}
              x2={s.cx}
              y2={s.cy}
              stroke="rgb(244 245 247 / 0.13)"
              strokeWidth={0.35}
            />
          ))}
          {/* Anneau des connexions secondaires */}
          {satellites.map((s, i) => {
            const next = satellites[(i + 1) % satellites.length];
            return (
              <line
                key={`ring-${i}`}
                x1={s.cx}
                y1={s.cy}
                x2={next.cx}
                y2={next.cy}
                stroke="rgb(244 245 247 / 0.05)"
                strokeWidth={0.3}
              />
            );
          })}
          {/* Satellites */}
          {satellites.map((s, i) => (
            <circle
              key={`dot-${i}`}
              cx={s.cx}
              cy={s.cy}
              r={2.6}
              fill="rgb(22 26 36)"
              stroke="rgb(244 245 247 / 0.28)"
              strokeWidth={0.5}
            />
          ))}
          {/* Nœud central orange */}
          <circle cx={50} cy={50} r={7} fill="rgb(255 91 34 / 0.14)" />
          <circle
            cx={50}
            cy={50}
            r={4.4}
            fill="#FF5B22"
            className="dot-pulse"
            style={{ transformOrigin: "50px 50px" }}
          />
        </svg>

        {/* Annotations */}
        <span className="absolute top-6 left-7 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/40">
          COMMUNITY // NETWORK
        </span>
        <span className="absolute bottom-6 left-7 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/40">
          MEMBERS → CONNECTIONS
        </span>
        <span className="absolute right-7 bottom-6 font-mono text-[0.5625rem] tracking-[0.26em] text-ice/35">
          WA — SOON
        </span>
      </div>
    </div>
  );
}
