interface EyebrowProps {
  children: React.ReactNode;
  className?: string;
}

/** Label technique IBM Plex Mono, précédé d'un tick orange (moments dédiés). */
export function Eyebrow({ children, className = "" }: EyebrowProps) {
  return (
    <p
      className={`flex items-center gap-2.5 font-mono text-[0.6875rem] font-medium tracking-[0.24em] uppercase text-ice/55 ${className}`}
    >
      <span className="h-[5px] w-[5px] shrink-0 bg-brand" aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
