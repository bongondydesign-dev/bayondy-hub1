interface SectionRuleProps {
  /** Numéro de section, ex. « 02 / 06 ». Absent = section manifeste. */
  index?: string;
  /** Label mono uppercase (l'ancien contenu d'Eyebrow). */
  label: string;
  /** Méta discrète alignée à droite (aria-hidden). */
  meta?: string;
  className?: string;
}

/**
 * Règle éditoriale : tick orange + index mono + label, filet hairline,
 * méta à droite. Unifie l'en-tête de chaque chapitre de la page.
 */
export function SectionRule({
  index,
  label,
  meta = "BAYONDY",
  className = "",
}: SectionRuleProps) {
  return (
    <div className={`flex items-center gap-4 ${className}`}>
      <span className="h-[5px] w-[5px] shrink-0 bg-brand" aria-hidden="true" />
      {index ? (
        <span className="shrink-0 font-mono text-[0.6875rem] font-medium tracking-[0.22em] text-brand/85">
          {index}
        </span>
      ) : null}
      <span className="shrink-0 font-mono text-[0.6875rem] font-medium tracking-[0.22em] text-ice/55 uppercase">
        {label}
      </span>
      <span aria-hidden="true" className="h-px min-w-6 flex-1 bg-ice/[0.09]" />
      <span
        aria-hidden="true"
        className="shrink-0 font-mono text-[0.625rem] tracking-[0.3em] text-ice/30 uppercase"
      >
        {meta}
      </span>
    </div>
  );
}
