import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Logo } from "./ui/Logo";
import { navItems, sectionIds } from "@/lib/navigation";
import { AKADEMI_URL } from "@/data/site";
import { socialsWithState } from "@/data/socials";
import { getDictionary } from "@/data/translations";
import { locales, type Locale } from "@/lib/i18n";

interface FooterProps {
  locale: Locale;
}

/** FOOTER — premium et minimal : marque, réseaux, navigation, infos, copyright dynamique. */
export function Footer({ locale }: FooterProps) {
  const t = getDictionary(locale);
  const year = new Date().getFullYear();
  const items = navItems(locale);
  const ids = sectionIds(locale);
  const socialItems = socialsWithState();

  return (
    <footer className="hairline-t bg-navy/40">
      <div className="shell pt-20 pb-10 md:pt-24">
        <div className="grid gap-12 md:grid-cols-[1.5fr_1fr_1fr_1fr] md:gap-10">
          {/* Marque */}
          <div className="flex flex-col items-start gap-6">
            <Logo />
            <p className="font-display text-[1.125rem] font-medium tracking-[-0.012em] text-ice/85">
              {t.footer.tagline}
            </p>
            <p className="max-w-xs text-[0.84rem] leading-[1.75] text-ice/52">
              {t.footer.blurb}
            </p>

            {/* Réseaux — liens actifs uniquement si confirmés */}
            <ul className="flex items-center gap-2 pt-1" aria-label={t.socials.title}>
              {socialItems.map((social) => {
                const Icon = social.icon;
                return (
                  <li key={social.id}>
                    {social.active ? (
                      <a
                        href={social.url ?? "#"}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${social.label} (${t.a11y.externalLink})`}
                        className="grid size-9 place-items-center rounded-lg border border-ice/10 bg-white/[0.03] text-ice/65 transition-colors duration-300 hover:border-brand/40 hover:text-brand-light"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <span
                        title={t.socials.pendingAria}
                        aria-label={`${social.label} — ${t.socials.pendingAria}`}
                        className="grid size-9 cursor-default place-items-center rounded-lg border border-ice/[0.07] bg-white/[0.02] text-ice/30"
                      >
                        <Icon className="size-4" aria-hidden="true" />
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Navigation */}
          <nav aria-label={t.a11y.mainNav}>
            <p className="mb-5 font-mono text-[0.625rem] tracking-[0.26em] text-ice/40 uppercase">
              {t.footer.navTitle}
            </p>
            <ul className="space-y-3">
              {items.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link-line text-[0.875rem] text-ice/58 transition-colors duration-300 hover:text-ice"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Écosystème */}
          <div>
            <p className="mb-5 font-mono text-[0.625rem] tracking-[0.26em] text-ice/40 uppercase">
              {t.footer.ecosystemTitle}
            </p>
            <ul className="space-y-3">
              <li>
                <a
                  href={AKADEMI_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${t.nav.akademi} (${t.a11y.externalLink})`}
                  className="link-line inline-flex items-center gap-1.5 text-[0.875rem] text-ice/58 transition-colors duration-300 hover:text-brand-light"
                >
                  BAYONDY AKADEMI
                  <ArrowUpRight className="size-3.5" aria-hidden="true" />
                </a>
              </li>
              <li>
                <Link
                  href={`/${locale}/resources`}
                  className="link-line text-[0.875rem] text-ice/58 transition-colors duration-300 hover:text-ice"
                >
                  BAYONDY RESOURCES
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}/projects`}
                  className="link-line text-[0.875rem] text-ice/58 transition-colors duration-300 hover:text-ice"
                >
                  BAYONDY PROJETS
                </Link>
              </li>
              <li>
                <Link
                  href={`/${locale}#${ids.community}`}
                  className="link-line text-[0.875rem] text-ice/58 transition-colors duration-300 hover:text-ice"
                >
                  {t.nav.community}
                </Link>
              </li>
              <li>
                <span className="text-[0.875rem] text-ice/40">
                  WhatsApp — {t.socials.pending}
                </span>
              </li>
            </ul>
          </div>

          {/* Informations */}
          <div>
            <p className="mb-5 font-mono text-[0.625rem] tracking-[0.26em] text-ice/40 uppercase">
              {t.footer.infosTitle}
            </p>
            <ul className="space-y-3">
              <li className="flex items-center gap-2.5">
                <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-ice/40 uppercase">
                  {t.footer.statusLabel}
                </span>
                <span className="text-[0.84rem] text-ice/62">{t.footer.statusValue}</span>
              </li>
              <li className="flex items-center gap-2.5 pt-1">
                <span className="font-mono text-[0.6875rem] tracking-[0.14em] text-ice/40 uppercase">
                  {t.a11y.languageNav}
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                {locales.map((l, i) => (
                  <span key={l} className="flex items-center gap-1.5">
                    {i > 0 && (
                      <span aria-hidden="true" className="text-ice/25">
                        /
                      </span>
                    )}
                    <Link
                      href={`/${l}`}
                      aria-current={l === locale ? "true" : undefined}
                      className={`font-mono text-[0.75rem] tracking-[0.1em] transition-colors duration-300 ${
                        l === locale
                          ? "text-brand"
                          : "text-ice/55 hover:text-ice"
                      }`}
                    >
                      {l.toUpperCase()}
                    </Link>
                  </span>
                ))}
              </li>
            </ul>
          </div>
        </div>

        {/* Barre basse — signature : l'arche du portail + les coordonnées d'Ayiti. */}
        <div className="mt-20 flex flex-col items-start justify-between gap-4 border-t border-ice/[0.06] pt-8 sm:flex-row sm:items-center">
          <p className="text-[0.8125rem] text-ice/45">
            © {year} BAYONDY. {t.footer.rights}
          </p>
          <div className="flex flex-col items-start gap-2.5 sm:items-end">
            <p
              aria-hidden="true"
              className="inline-flex items-center gap-2.5 font-mono text-[0.625rem] tracking-[0.28em] text-ice/32 uppercase"
            >
              {/* Mini-arche : silhouette de La Porte, réduite à un glyphe. */}
              <span
                className="h-[9px] w-[11px] rounded-t-full border border-brand/55"
              />
              18.54° N — 72.34° O · EST. AYITI
            </p>
            <p className="font-mono text-[0.625rem] tracking-[0.28em] text-ice/30">
              {t.footer.version}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
