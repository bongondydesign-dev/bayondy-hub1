import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./ui/Logo";
import { HeaderBar } from "./ui/HeaderBar";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { MobileMenu } from "./MobileMenu";
import { navItems } from "@/lib/navigation";
import { AKADEMI_URL } from "@/data/site";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";

interface HeaderProps {
  locale: Locale;
}

/**
 * En-tête fixe : verre fumé léger, navigation locale, sélecteur de langue.
 * La transition au scroll (voile, hauteur, filet) est portée par HeaderBar
 * + les classes .site-header — ce composant reste un Server Component.
 */
export function Header({ locale }: HeaderProps) {
  const t = getDictionary(locale);
  const items = navItems(locale);

  return (
    <HeaderBar>
      <div className="header-inner shell flex items-center justify-between gap-3 sm:gap-6">
        <Link
          href={`/${locale}`}
          className="rounded-md transition-opacity duration-300 hover:opacity-85"
          aria-label={`BAYONDY HUB — ${t.nav.home}`}
        >
          <Logo />
        </Link>

        <nav aria-label={t.a11y.mainNav} className="hidden lg:block">
          <ul className="flex items-center gap-1.5">
            {items.slice(1).map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="rounded-full px-3.5 py-2 text-[0.84rem] font-medium text-ice/62 transition-colors duration-300 hover:bg-white/[0.05] hover:text-ice"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex items-center gap-4">
          <span aria-hidden="true" className="hidden h-5 w-px bg-ice/10 lg:block" />
          <LanguageSwitcher locale={locale} label={t.a11y.languageNav} />

          <a
            href={AKADEMI_URL}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${t.nav.akademi} (${t.a11y.externalLink})`}
            className="hidden h-10 items-center gap-1.5 rounded-full border border-brand/25 bg-brand/[0.07] px-4.5 text-[0.8125rem] font-semibold text-brand-light transition-all duration-300 ease-expo hover:border-brand/45 hover:bg-brand/[0.12] lg:inline-flex"
          >
            {t.nav.akademi}
            <ArrowUpRight className="size-3.5" aria-hidden="true" />
          </a>

          <MobileMenu
            items={items}
            locale={locale}
            openLabel={t.a11y.openMenu}
            closeLabel={t.a11y.closeMenu}
            navLabel={t.a11y.mainNav}
            languageLabel={t.a11y.languageNav}
            akademiCta={t.akademi.cta}
            externalLabel={t.a11y.externalLink}
          />
        </div>
      </div>

      {/* Ligne de base : filet + lueur résiduelle, très discrète. */}
      <div aria-hidden="true" className="header-rule relative h-px">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-ice/[0.09] to-transparent" />
      </div>
    </HeaderBar>
  );
}
