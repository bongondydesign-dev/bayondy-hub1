import { SectionRule } from "./SectionRule";
import { Reveal } from "./Reveal";

interface SectionHeadingProps {
  eyebrow: string;
  title: React.ReactNode;
  description?: string;
  index?: string;
  meta?: string;
  className?: string;
}

/**
 * En-tête de chapitre : règle éditoriale (index + filet + méta), titre Sora
 * large, description Jakarta contrainte. Hiérarchie forte, zéro décor superflu.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  index,
  meta,
  className = "",
}: SectionHeadingProps) {
  return (
    <div className={`flex flex-col gap-9 ${className}`}>
      <Reveal>
        <SectionRule index={index} label={eyebrow} meta={meta} />
      </Reveal>

      <Reveal delay={90}>
        <h2 className="max-w-3xl font-display text-[clamp(1.875rem,1.2rem+3vw,3rem)] leading-[1.1] font-semibold tracking-[-0.028em] text-ice">
          {title}
        </h2>
      </Reveal>

      {description ? (
        <Reveal delay={170}>
          <p className="max-w-[54ch] text-[0.9375rem] leading-[1.8] text-ice/60">
            {description}
          </p>
        </Reveal>
      ) : null}
    </div>
  );
}
