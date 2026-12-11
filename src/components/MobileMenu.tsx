"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { ArrowUpRight, X } from "lucide-react";
import { Logo } from "./ui/Logo";
import { LanguageSwitcher } from "./LanguageSwitcher";
import type { NavItem } from "@/lib/navigation";
import type { Locale } from "@/lib/i18n";

interface MobileMenuProps {
  items: NavItem[];
  locale: Locale;
  openLabel: string;
  closeLabel: string;
  navLabel: string;
  languageLabel: string;
  akademiCta: string;
  externalLabel: string;
}

/**
 * Menu mobile accessible : overlay plein écran portallé vers <body>,
 * fermeture Échap, verrouillage du scroll, aria-expanded / aria-modal.
 * (Le backdrop-blur du header créerait sinon un containing block qui
 * casserait le position:fixed de l'overlay — d'où le portail.)
 */
export function MobileMenu({
  items,
  locale,
  openLabel,
  closeLabel,
  navLabel,
  languageLabel,
  akademiCta,
  externalLabel,
}: MobileMenuProps) {
  const [open, setOpen] = useState(false);
  /* Détection de montage sans setState-dans-effet (règle react-hooks). */
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const closeRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const trigger = triggerRef.current;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
      trigger?.focus();
    };
  }, [open]);

  const number = (i: number) => String(i + 1).padStart(2, "0");

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={openLabel}
        onClick={() => setOpen(true)}
        className="grid size-9 place-items-center rounded-lg border border-ice/12 bg-white/[0.03] text-ice transition-colors duration-300 hover:border-ice/25 sm:size-10 lg:hidden"
      >
        <span aria-hidden="true" className="flex flex-col gap-[5px]">
          <span className="h-px w-4 bg-current" />
          <span className="h-px w-4 bg-current" />
          <span className="h-px w-2.5 bg-current" />
        </span>
      </button>

      {mounted &&
        createPortal(
          <div
            id="mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label={openLabel}
            aria-hidden={!open}
            className={`fixed inset-0 z-50 flex flex-col bg-obsidian/95 backdrop-blur-xl transition-opacity duration-300 ease-expo lg:hidden ${
              open
                ? "menu-open visible opacity-100"
                : "pointer-events-none invisible opacity-0"
            }`}
          >
            <div className="flex h-[4.5rem] shrink-0 items-center justify-between px-5">
              <Logo />
              <button
                ref={closeRef}
                type="button"
                aria-label={closeLabel}
                onClick={() => setOpen(false)}
                className="grid size-10 place-items-center rounded-lg border border-ice/12 bg-white/[0.03] text-ice transition-colors duration-300 hover:border-ice/25"
              >
                <X className="size-4.5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label={navLabel}
              className="flex min-h-0 flex-1 flex-col justify-center gap-1 overflow-y-auto px-6"
            >
              {items.map((item, i) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  style={{ "--md": `${120 + i * 55}ms` } as React.CSSProperties}
                  className="menu-item group flex items-baseline gap-4 rounded-xl px-3 py-3.5 transition-colors duration-300 hover:bg-white/[0.04]"
                >
                  <span className="font-mono text-[0.6875rem] tracking-[0.18em] text-brand/80">
                    {number(i)}
                  </span>
                  <span className="font-display text-[1.65rem] font-semibold tracking-[-0.02em] text-ice">
                    {item.label}
                  </span>
                </Link>
              ))}
            </nav>

            <div className="shrink-0 space-y-5 px-6 pt-5 pb-8">
              <a
                href="https://bayondy.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${akademiCta} (${externalLabel})`}
                onClick={() => setOpen(false)}
                style={{ "--md": `${120 + items.length * 55}ms` } as React.CSSProperties}
                className="menu-item flex h-12 items-center justify-center gap-2 rounded-full bg-brand font-sans text-[0.95rem] font-semibold text-obsidian transition-colors duration-300 hover:bg-brand-dark"
              >
                {akademiCta}
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
              <div className="flex items-center justify-between">
                <LanguageSwitcher locale={locale} label={languageLabel} />
                <span className="font-mono text-[0.625rem] tracking-[0.22em] text-ice/35">
                  BAYONDY — V1
                </span>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
}
