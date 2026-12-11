import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

type ButtonVariant = "primary" | "ghost" | "quiet";
type ButtonSize = "md" | "lg";

interface ButtonProps {
  href: string;
  children: React.ReactNode;
  variant?: ButtonVariant;
  size?: ButtonSize;
  external?: boolean;
  /** Suffixe d'accessibilité annoncé pour les liens externes. */
  externalLabel?: string;
  className?: string;
}

const base =
  "group inline-flex items-center justify-center gap-2.5 rounded-full font-sans font-semibold tracking-[-0.01em] transition-all duration-300 ease-expo focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand select-none";

const variants: Record<ButtonVariant, string> = {
  primary:
    "btn-shine bg-brand text-obsidian shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_12px_32px_-16px_rgb(255_91_34/0.42)] hover:-translate-y-px hover:scale-[1.01] hover:bg-brand-dark hover:shadow-[inset_0_1px_0_rgb(255_255_255/0.22),0_16px_40px_-18px_rgb(255_91_34/0.5)] active:translate-y-px active:scale-[1]",
  ghost:
    "border border-ice/[0.12] bg-white/[0.03] text-ice shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] hover:border-ice/[0.24] hover:bg-white/[0.06] active:translate-y-px",
  quiet: "text-ice/60 hover:text-ice",
};

const sizes: Record<ButtonSize, string> = {
  md: "h-11 px-5.5 text-[0.9rem]",
  lg: "h-[3.25rem] px-7 text-[0.95rem]",
};

export function Button({
  href,
  children,
  variant = "primary",
  size = "md",
  external = false,
  externalLabel,
  className = "",
}: ButtonProps) {
  const cls = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  /*
   * Signature « spine » — la couture lumineuse de La Porte, reprise à
   * l'identique sur chaque bouton : fente de verre sur le primaire,
   * lumière orange qui s'allume au survol sur le fantôme.
   */
  const spine =
    variant === "primary" ? (
      <span
        aria-hidden="true"
        className="h-4 w-px shrink-0 rounded-full bg-gradient-to-b from-white/70 via-white/35 to-white/10"
      />
    ) : variant === "ghost" ? (
      <span
        aria-hidden="true"
        className="h-4 w-px shrink-0 rounded-full bg-gradient-to-b from-brand-light/90 via-brand/60 to-brand/20 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
    ) : null;

  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={cls}
        aria-label={externalLabel}
      >
        {spine}
        {children}
        <ArrowUpRight
          className="size-4 transition-transform duration-300 ease-expo group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </a>
    );
  }

  return (
    <Link href={href} className={cls}>
      {spine}
      {children}
    </Link>
  );
}
