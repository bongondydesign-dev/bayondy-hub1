interface LogoProps {
  compact?: boolean;
  className?: string;
}

/** Wordmark BAYONDY + tag HUB. Monogramme géométrique, pas d'image bitmap. */
export function Logo({ compact = false, className = "" }: LogoProps) {
  return (
    <span className={`inline-flex items-center gap-2 sm:gap-3 ${className}`}>
      <span
        className="relative grid size-9 place-items-center overflow-hidden rounded-[0.6rem] border border-ice/[0.12] bg-navy"
        aria-hidden="true"
      >
        <span className="absolute inset-0 bg-[radial-gradient(circle_at_28%_18%,rgb(255_91_34/0.24),transparent_64%)]" />
        <span className="relative font-display text-[1rem] leading-none font-bold tracking-[-0.02em] text-ice">
          B
        </span>
        <span className="absolute right-[5px] bottom-[5px] size-[3px] rounded-full bg-brand shadow-[0_0_5px_1px_rgb(255_91_34/0.6)]" />
      </span>
      {!compact && (
        <>
          <span className="font-display text-[1rem] leading-none font-bold tracking-[0.1em] text-ice sm:text-[1.0625rem]">
            BAYONDY
          </span>
          <span
            aria-hidden="true"
            className="hidden h-3.5 w-px bg-ice/15 min-[400px]:block"
          />
          <span className="hidden font-mono text-[0.625rem] font-medium tracking-[0.28em] text-brand min-[400px]:block">
            HUB
          </span>
        </>
      )}
    </span>
  );
}
