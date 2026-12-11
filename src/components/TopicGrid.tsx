import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { SectionHeading } from "./ui/SectionHeading";
import { Reveal } from "./ui/Reveal";
import {
  topics,
  topicText,
  resolveDestination,
  type Topic,
} from "@/data/topics";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface TopicGridProps {
  locale: Locale;
}

const destinationKindLabel: Record<string, string> = {
  akademi: "AKADEMI",
  community: "HUB // COMMUNAUTE",
  projects: "HUB // PROJETS",
  resources: "HUB // RESSOURCES",
};

/**
 * Fonds d'identité — mêmes tokens (obsidian, deep navy, surface, verre fumé),
 * dosages différents. L'orange reste un accent de guidance, jamais un fond.
 */
const identityBg: Record<Topic["identity"], string> = {
  navy: "bg-[linear-gradient(160deg,rgb(19_23_32/0.62),rgb(11_13_19/0.5)_52%,rgb(7_8_11/0.3))]",
  ember: "bg-[linear-gradient(165deg,rgb(255_255_255/0.035),rgb(255_255_255/0.008)_58%,rgb(255_91_34/0.045))]",
  carbon: "bg-[linear-gradient(170deg,rgb(11_13_18/0.92),rgb(7_8_11/0.97))]",
  slate: "bg-[linear-gradient(165deg,rgb(16_19_27/0.85),rgb(10_12_17/0.92))]",
  blueprint: "bg-[linear-gradient(160deg,rgb(15_18_25/0.85),rgb(11_13_19/0.9))]",
  surface: "bg-[linear-gradient(165deg,rgb(25_29_40/0.5),rgb(17_21_30/0.55))]",
};

/**
 * UNIVERS — composition éditoriale bento asymétrique mais équilibrée.
 * Cinq morphologies : grande (4×2), verticale (2×3), moyenne (2×1),
 * petite (1×1), horizontale (6×1). Chaque carte a son identité de fond,
 * son motif abstrait et son micro-label — aucune collection de clones.
 */
export function TopicGrid({ locale }: TopicGridProps) {
  const t = getDictionary(locale);
  const ids = sectionIds(locale);

  return (
    <section id={ids.univers} className="scroll-mt-28 py-28 md:py-36">
      <div className="shell">
        <SectionHeading
          eyebrow={t.univers.eyebrow}
          title={t.univers.title}
          description={t.univers.description}
          index="01 / 06"
          meta="PÒT // 06"
        />

        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 md:mt-20 lg:grid-cols-6 lg:gap-5 lg:[grid-template-rows:repeat(3,232px)_156px]">
          {topics.map((topic, i) => {
            const text = topicText(topic, locale);
            const dest = resolveDestination(topic.destination, locale);
            /* Flèche vers le bas uniquement pour les ancres de la landing. */
            const downward = dest.anchor;
            const arrow = downward ? ArrowDown : ArrowUpRight;

            const cardBody = (
              <>
                {/* Halo de survol — guidance orange, très faible */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgb(255_91_34/0.07),transparent_60%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
                />

                {/* Décor d'identité */}
                <IdentityDecor topic={topic} />

                {/* Motif abstrait de l'univers */}
                <TopicMotif topic={topic} />

                {topic.variant === "large" ? (
                  <LargeCard topic={topic} text={text} arrow={arrow} />
                ) : topic.variant === "vertical" ? (
                  <VerticalCard topic={topic} text={text} arrow={arrow} />
                ) : topic.variant === "horizontal" ? (
                  <HorizontalCard topic={topic} text={text} arrow={arrow} />
                ) : (
                  <CompactCard
                    topic={topic}
                    text={text}
                    arrow={arrow}
                    variant={topic.variant}
                  />
                )}

                <span className="sr-only">
                  {" "}
                  — {destinationKindLabel[topic.destination.kind]}
                </span>
              </>
            );

            const cardClass = `panel panel-hover group relative flex h-full ${topic.minH} flex-col overflow-hidden ${identityBg[topic.identity]} ${topic.variant === "small" ? "p-4 md:p-4" : topic.variant === "large" ? "p-5 md:p-7" : "p-5 md:p-6"}`;

            return (
              <Reveal key={topic.id} delay={i * 70} className={topic.span}>
                {dest.external ? (
                  <a
                    href={dest.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${text.title} — ${text.cta} (${t.a11y.externalLink})`}
                    className={cardClass}
                  >
                    {cardBody}
                  </a>
                ) : (
                  <Link
                    href={dest.href}
                    aria-label={`${text.title} — ${text.cta}`}
                    className={cardClass}
                  >
                    {cardBody}
                  </Link>
                )}
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

type TopicText = ReturnType<typeof topicText>;

interface TopicCardProps {
  topic: Topic;
  text: TopicText;
  arrow: typeof ArrowDown;
}

/** En-tête commun — chaque morphologie le décline différemment. */
function CardHeader({
  topic,
  text,
  numClass,
  iconClass,
  boxClass,
  withRule = false,
}: TopicCardProps & {
  numClass: string;
  iconClass: string;
  boxClass: string;
  /** Filet d'index entre le numéro et l'icône — signature éditoriale. */
  withRule?: boolean;
}) {
  const Icon = topic.icon;
  return (
    <div className="relative flex items-start justify-between gap-3">
      <div className="flex min-w-0 items-center gap-4">
        <div className="flex shrink-0 flex-col gap-1.5">
          <span
            className={`font-mono text-[0.6875rem] leading-none tracking-[0.22em] ${numClass}`}
          >
            {topic.number}
          </span>
          <span className="font-mono text-[0.5625rem] leading-none tracking-[0.2em] whitespace-nowrap text-ice/38 uppercase">
            {text.tag}
          </span>
        </div>
        {withRule ? (
          <span
            aria-hidden="true"
            className="mt-0.5 h-px min-w-8 max-w-24 flex-1 bg-ice/[0.08]"
          />
        ) : null}
      </div>
      <span
        className={`grid shrink-0 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] text-ice/70 transition-colors duration-300 group-hover:border-brand/30 group-hover:text-brand-light ${boxClass}`}
      >
        <Icon className={iconClass} strokeWidth={1.5} aria-hidden="true" />
      </span>
    </div>
  );
}

/** GRANDE — vedette : index à filet, grand titre, respiration maximale. */
function LargeCard({ topic, text, arrow }: TopicCardProps) {
  return (
    <div className="relative flex h-full flex-col justify-between gap-6">
      <CardHeader
        topic={topic}
        text={text}
        arrow={arrow}
        numClass="text-brand/85"
        iconClass="size-[1.05rem]"
        boxClass="size-10"
        withRule
      />
      <div className="relative flex flex-col gap-3">
        <h3 className="font-display text-[1.75rem] leading-tight font-semibold tracking-[-0.022em] text-ice">
          {text.title}
        </h3>
        <p className="max-w-[52ch] text-[0.9375rem] leading-[1.75] text-ice/60">
          {text.description}
        </p>
      </div>
      <TopicCta text={text} arrow={arrow} className="text-ice/50" />
    </div>
  );
}

/** VERTICALE — tour : colonne éditoriale, décor en pied de carte. */
function VerticalCard({ topic, text, arrow }: TopicCardProps) {
  return (
    <div className="relative flex h-full flex-col gap-7">
      <CardHeader
        topic={topic}
        text={text}
        arrow={arrow}
        numClass="text-ice/55"
        iconClass="size-[1.05rem]"
        boxClass="size-10"
      />
      <div className="relative flex flex-col gap-3">
        <h3 className="font-display text-[1.375rem] leading-tight font-semibold tracking-[-0.02em] text-ice">
          {text.title}
        </h3>
        <p className="max-w-[38ch] text-[0.9rem] leading-[1.7] text-ice/58">
          {text.description}
        </p>
      </div>
      <div className="relative mt-auto flex flex-col gap-5">
        <span aria-hidden="true" className="hairline-t" />
        <TopicCta text={text} arrow={arrow} />
      </div>
    </div>
  );
}

/** HORIZONTALE — bande pleine largeur : contenu à gauche, appel à droite. */
function HorizontalCard({ topic, text, arrow }: TopicCardProps) {
  const Icon = topic.icon;
  return (
    <div className="relative flex h-full flex-col justify-center gap-5 lg:flex-row lg:items-center lg:justify-between lg:gap-10">
      <div className="flex items-start gap-5 lg:items-center">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] text-ice/70 transition-colors duration-300 group-hover:border-brand/30 group-hover:text-brand-light">
          <Icon className="size-[1.05rem]" strokeWidth={1.5} aria-hidden="true" />
        </span>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
            <span className="font-mono text-[0.6875rem] tracking-[0.22em] text-ice/40">
              {topic.number}
            </span>
            <span className="font-mono text-[0.5625rem] tracking-[0.2em] text-ice/35 uppercase">
              {text.tag}
            </span>
            <h3 className="font-display text-[1.125rem] leading-snug font-semibold tracking-[-0.015em] text-ice">
              {text.title}
            </h3>
          </div>
          <p className="max-w-[60ch] text-[0.875rem] leading-[1.65] text-ice/58">
            {text.description}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-6 lg:justify-end">
        <span
          aria-hidden="true"
          className="hidden h-8 w-px shrink-0 bg-ice/10 lg:block"
        />
        <TopicCta text={text} arrow={arrow} className="shrink-0" />
        <ResourceDrawers />
      </div>
    </div>
  );
}

/**
 * MOYENNE / PETITE — compactes : deux respirations, deux traitements.
 * La petite carte perd sa boîte d'icône : icône nue, plus éditorial.
 */
function CompactCard({
  topic,
  text,
  arrow,
  variant,
}: TopicCardProps & { variant: "medium" | "small" }) {
  const isMedium = variant === "medium";
  const Icon = topic.icon;
  return (
    <div className="relative flex h-full flex-col justify-between gap-4">
      {isMedium ? (
        <CardHeader
          topic={topic}
          text={text}
          arrow={arrow}
          numClass="text-ice/45"
          iconClass="size-[0.95rem]"
          boxClass="size-9 rounded-lg"
        />
      ) : (
        <div className="relative flex items-start justify-between gap-3">
          <span className="font-mono text-[0.6875rem] leading-none tracking-[0.22em] text-ice/45">
            {topic.number}
          </span>
          <Icon
            className="size-4 text-ice/55 transition-colors duration-300 group-hover:text-brand-light"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
      )}
      <div className="relative flex flex-col gap-2">
        <h3
          className={`font-display font-semibold tracking-[-0.015em] text-ice ${isMedium ? "text-[1.125rem] leading-snug" : "text-[1rem] leading-snug"}`}
        >
          {text.title}
        </h3>
        {isMedium ? (
          <p className="text-[0.8125rem] leading-[1.65] text-ice/58 line-clamp-3 lg:max-w-[46ch]">
            {text.description}
          </p>
        ) : (
          /* Petite carte : le tag mono remplace la description — zéro
             ellipse, zéro texte tronqué, respiration maximale. */
          <p className="font-mono text-[0.5625rem] leading-none tracking-[0.2em] whitespace-nowrap text-ice/38 uppercase">
            {text.tag}
          </p>
        )}
      </div>
      <TopicCta text={text} arrow={arrow} className="mt-auto" compact={variant === "small"} />
    </div>
  );
}

function TopicCta({
  text,
  arrow: Icon,
  className = "",
  compact = false,
}: {
  text: TopicText;
  arrow: typeof ArrowDown;
  className?: string;
  /** Version resserrée pour les petites cartes — tient sur une ligne. */
  compact?: boolean;
}) {
  return (
    <span
      className={`relative inline-flex items-center gap-1.5 text-ice/50 transition-colors duration-300 group-hover:text-brand-light ${
        compact
          ? "font-mono text-[0.625rem] tracking-[0.12em] whitespace-nowrap"
          : "font-mono text-[0.6875rem] tracking-[0.18em]"
      } ${className}`}
    >
      <Icon
        className="size-3.5 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:translate-y-0.5"
        aria-hidden="true"
      />
      {text.cta}
    </span>
  );
}

/**
 * Décor d'identité — chaque carte combine différemment grille, grain,
 * lumière et halo, à partir des mêmes tokens.
 */
function IdentityDecor({ topic }: { topic: Topic }) {
  switch (topic.identity) {
    case "navy":
      return (
        <>
          <span
            aria-hidden="true"
            className="grid-lines pointer-events-none absolute inset-0 opacity-70 [mask-image:linear-gradient(to_bottom,black,transparent_75%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand/30 to-transparent"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_0%,rgb(255_255_255/0.05),transparent_52%)]"
          />
        </>
      );
    case "ember":
      return (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(72%_42%_at_50%_104%,rgb(255_91_34/0.11),transparent_72%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_80%_0%,rgb(255_255_255/0.035),transparent_48%)]"
          />
        </>
      );
    case "carbon":
      return (
        <>
          <span aria-hidden="true" className="noise pointer-events-none absolute inset-0" />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_14%_0%,rgb(255_255_255/0.04),transparent_46%)]"
          />
        </>
      );
    case "slate":
      return (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_16%_0%,rgb(255_255_255/0.035),transparent_44%)]"
        />
      );
    case "blueprint":
      return (
        <>
          <span
            aria-hidden="true"
            className="grid-lines pointer-events-none absolute inset-0 opacity-100 [mask-image:radial-gradient(circle_at_85%_90%,black_10%,transparent_70%)]"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 top-0 h-px bg-ice/[0.06]"
          />
        </>
      );
    case "surface":
      return (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_12%_0%,rgb(255_255_255/0.04),transparent_46%)]"
        />
      );
  }
}

/** Motif abstrait propre à chaque univers — SVG/CSS léger, zéro image. */
function TopicMotif({ topic }: { topic: Topic }) {
  switch (topic.id) {
    case "web":
      return (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-7 right-3 hidden font-display text-[7.5rem] leading-none font-extrabold tracking-[-0.06em] text-ice/[0.045] select-none md:block"
        >
          {"</>"}
        </span>
      );
    case "gaming":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 120 120"
          fill="none"
          className="pointer-events-none absolute top-[57%] left-1/2 hidden size-32 -translate-x-1/2 -translate-y-1/2 lg:block lg:size-36"
        >
          <circle
            cx="60"
            cy="60"
            r="44"
            stroke="rgba(244,245,247,0.16)"
            strokeDasharray="3 6"
          />
          <path
            d="M60 8v18M60 94v18M8 60h18M94 60h18"
            stroke="rgba(244,245,247,0.17)"
          />
          <rect
            x="55"
            y="55"
            width="10"
            height="10"
            transform="rotate(45 60 60)"
            fill="rgba(255,91,34,0.55)"
          />
        </svg>
      );
    case "ai":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 140 140"
          fill="none"
          className="pointer-events-none absolute -right-6 -bottom-6 size-36"
        >
          <rect
            x="38"
            y="38"
            width="64"
            height="64"
            rx="16"
            stroke="rgba(244,245,247,0.08)"
          />
          <rect
            x="56"
            y="56"
            width="28"
            height="28"
            rx="8"
            stroke="rgba(244,245,247,0.06)"
          />
          <path
            d="M70 20v18M70 102v18M20 70h18M102 70h18"
            stroke="rgba(244,245,247,0.07)"
          />
          <circle cx="70" cy="38" r="2.5" fill="rgba(255,91,34,0.55)" />
        </svg>
      );
    case "money":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 150 74"
          fill="none"
          className="pointer-events-none absolute right-4 bottom-4 hidden w-28 lg:block"
        >
          <path
            d="M6 64 44 42l32 8 38-30 26-10"
            stroke="rgba(244,245,247,0.16)"
            strokeWidth="1.5"
          />
          <circle cx="44" cy="42" r="2.5" fill="rgba(244,245,247,0.3)" />
          <circle cx="76" cy="50" r="2.5" fill="rgba(244,245,247,0.3)" />
          <circle cx="114" cy="20" r="2.5" fill="rgba(255,91,34,0.6)" />
          <path d="M6 70h138" stroke="rgba(244,245,247,0.05)" />
        </svg>
      );
    case "projects":
      return (
        <svg
          aria-hidden="true"
          viewBox="0 0 88 88"
          fill="none"
          className="pointer-events-none absolute right-4 bottom-4 hidden size-[4.5rem] lg:block"
        >
          <circle
            cx="44"
            cy="44"
            r="30"
            stroke="rgba(244,245,247,0.1)"
            strokeDasharray="4 6"
          />
          <path
            d="M44 14a30 30 0 0 1 26.5 16"
            stroke="rgba(255,91,34,0.6)"
            strokeLinecap="round"
          />
        </svg>
      );
    case "resources":
      return null;
  }
}

/** Compartiments « boîte à outils » — signature de la carte Ressources. */
function ResourceDrawers() {
  return (
    <span
      aria-hidden="true"
      className="pointer-events-none hidden shrink-0 grid-cols-3 gap-1.5 sm:grid"
    >
      {[0, 1, 2, 3, 4, 5].map((n) => (
        <span
          key={n}
          className={`size-3.5 rounded-[3px] border ${
            n === 1
              ? "border-brand/30 bg-brand/[0.14]"
              : "border-ice/[0.09] bg-white/[0.02]"
          }`}
        />
      ))}
    </span>
  );
}
