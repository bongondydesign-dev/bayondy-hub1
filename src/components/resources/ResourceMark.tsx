import type { LucideIcon } from "lucide-react";
import { getResourceIcon } from "@/data/resource-icons";

/** Icône passée en prop — pattern recommandé par react-hooks. */
function MarkIcon({
  icon: Icon,
  className,
}: {
  icon: LucideIcon;
  className?: string;
}) {
  return <Icon className={className} strokeWidth={1.5} aria-hidden="true" />;
}

interface ResourceMarkProps {
  slug: string;
  /** Logo Firestore (URL https directe), sinon icône du système. */
  logoUrl: string | null;
  logoAlt?: string | null;
  className?: string;
  /** Largeur d'affichage de l'image. */
  width?: number;
  iconClassName?: string;
}

/**
 * Tuile d'identité d'une ressource : logo Firestore si disponible
 * (URL validée côté adaptateur), sinon l'icône du système — la
 * règle éditoriale « aucun logo usurpé » reste la valeur par défaut.
 */
export function ResourceMark({
  slug,
  logoUrl,
  logoAlt,
  className = "size-11 rounded-xl",
  width = 96,
  iconClassName = "size-[1.05rem]",
}: ResourceMarkProps) {
  const Icon = getResourceIcon(slug);

  if (logoUrl) {
    return (
      <span
        className={`grid shrink-0 place-items-center overflow-hidden border border-ice/[0.08] bg-white/[0.04] transition-colors duration-300 group-hover:border-brand/30 ${className}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoUrl}
          alt={logoAlt ?? ""}
          width={width}
          height={width}
          loading="lazy"
          decoding="async"
          className="size-full object-contain p-1.5"
        />
      </span>
    );
  }

  return (
    <span
      className={`grid shrink-0 place-items-center border border-ice/[0.08] bg-white/[0.03] text-ice/70 transition-colors duration-300 group-hover:border-brand/30 group-hover:text-brand-light ${className}`}
    >
      <MarkIcon icon={Icon} className={iconClassName} />
    </span>
  );
}
