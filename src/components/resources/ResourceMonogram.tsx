import type { LucideIcon } from "lucide-react";

interface ResourceMonogramProps {
  icon: LucideIcon;
  className?: string;
  iconClassName?: string;
}

/**
 * Tuile d'icône d'une ressource — l'équivalent des boîtes d'icônes des
 * univers : verre fumé, bordure fine, lueur orange au survol du groupe.
 * Chaque ressource est représentée par une icône du système, jamais par
 * un logo usurpé.
 */
export function ResourceMonogram({
  icon: Icon,
  className = "size-11 rounded-xl",
  iconClassName = "size-[1.05rem]",
}: ResourceMonogramProps) {
  return (
    <span
      className={`grid shrink-0 place-items-center border border-ice/[0.08] bg-white/[0.03] text-ice/70 transition-colors duration-300 group-hover:border-brand/30 group-hover:text-brand-light ${className}`}
    >
      <Icon className={iconClassName} strokeWidth={1.5} aria-hidden="true" />
    </span>
  );
}
