"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { locales, type Locale } from "@/lib/i18n";

interface LanguageSwitcherProps {
  locale: Locale;
  label: string;
}

/**
 * Sélecteur HT / FR / EN. Le suffixe de route est conservé :
 * sur /fr/resources/canva, le sélecteur pointe /ht/resources/canva.
 * Les liens restent rendus côté serveur (usePathname est résolu au
 * rendu statique de chaque page).
 */
export function LanguageSwitcher({ locale, label }: LanguageSwitcherProps) {
  const pathname = usePathname() ?? "";
  const suffix = pathname.startsWith(`/${locale}/`)
    ? pathname.slice(`/${locale}`.length)
    : "";

  return (
    <nav
      aria-label={label}
      className="flex items-center gap-0.5 rounded-full border border-ice/10 bg-white/[0.03] p-1"
    >
      {locales.map((l) => {
        const active = l === locale;
        return (
          <Link
            key={l}
            href={`/${l}${suffix}`}
            aria-current={active ? "true" : undefined}
            className={`rounded-full px-2 py-1 font-mono text-[0.625rem] font-medium tracking-[0.12em] transition-colors duration-300 sm:px-2.5 sm:text-[0.6875rem] ${
              active
                ? "bg-surface text-brand"
                : "text-ice/45 hover:bg-white/[0.05] hover:text-ice/85"
            }`}
          >
            {l.toUpperCase()}
          </Link>
        );
      })}
    </nav>
  );
}
