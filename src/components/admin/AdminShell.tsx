"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname } from "next/navigation";
import {
  FolderGit2,
  LayoutDashboard,
  Lightbulb,
  LogOut,
  Menu,
  Settings,
  Tags,
  X,
  ExternalLink,
  BookOpen,
} from "lucide-react";
import { useAdminAuth } from "./AdminAuth";
import { AdminGlobalSearch } from "./AdminGlobalSearch";

/**
 * COQUE BAYONDY ADMIN (§5) — sidebar desktop structurée, menu adapté
 * au tactile sur mobile, identité BAYONDY sans copier le site public.
 */

const NAV_CONTENT: { href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { href: "/admin/resources", label: "Resources", icon: BookOpen },
  { href: "/admin/projects", label: "Projects", icon: FolderGit2 },
  { href: "/admin/categories", label: "Categories", icon: Tags },
];

const NAV_COMMUNITY: { href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { href: "/admin/suggestions", label: "Suggestions", icon: Lightbulb },
];

const NAV_SYSTEM: { href: string; label: string; icon: typeof LayoutDashboard }[] = [
  { href: "/admin/settings", label: "Settings", icon: Settings },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavItem({
  href,
  label,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onNavigate?: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.8125rem] transition-colors duration-200 ${
        active
          ? "bg-brand/[0.12] text-brand-light"
          : "text-ice/60 hover:bg-white/[0.04] hover:text-ice/90"
      }`}
    >
      <Icon className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
      {label}
    </Link>
  );
}

function SidebarContent({
  pathname,
  onNavigate,
}: {
  pathname: string;
  onNavigate?: () => void;
}) {
  const { logout, user } = useAdminAuth();
  const dashboardActive = pathname === "/admin";

  return (
    <div className="flex h-full flex-col">
      {/* MARQUE */}
      <div className="flex items-center gap-3 border-b border-ice/[0.07] px-5 py-5">
        <span
          aria-hidden="true"
          className="h-8 w-px bg-gradient-to-b from-brand via-brand/40 to-transparent"
        />
        <div className="flex flex-col">
          <span className="font-display text-[0.9375rem] font-bold tracking-[0.06em] text-ice">
            BAYONDY
          </span>
          <span className="font-mono text-[0.5625rem] tracking-[0.34em] text-brand/80 uppercase">
            Admin
          </span>
        </div>
      </div>

      {/* NAVIGATION */}
      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4" aria-label="Administration">
        <NavItem
          href="/admin"
          label="Dashboard"
          icon={LayoutDashboard}
          active={dashboardActive}
          onNavigate={onNavigate}
        />

        <p className="mt-4 px-3 pb-1 font-mono text-[0.5625rem] tracking-[0.3em] text-ice/30 uppercase">
          Contenu
        </p>
        {NAV_CONTENT.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            active={isActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}

        <p className="mt-4 px-3 pb-1 font-mono text-[0.5625rem] tracking-[0.3em] text-ice/30 uppercase">
          Communauté
        </p>
        {NAV_COMMUNITY.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            active={isActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}

        <p className="mt-4 px-3 pb-1 font-mono text-[0.5625rem] tracking-[0.3em] text-ice/30 uppercase">
          Système
        </p>
        {NAV_SYSTEM.map((item) => (
          <NavItem
            key={item.href}
            {...item}
            active={isActive(pathname, item.href)}
            onNavigate={onNavigate}
          />
        ))}

        <Link
          href="/ht"
          target="_blank"
          rel="noopener"
          className="mt-4 flex items-center gap-2.5 rounded-lg px-3 py-2 text-[0.8125rem] text-ice/45 transition-colors duration-200 hover:bg-white/[0.04] hover:text-ice/80"
        >
          <ExternalLink className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          Voir le site
        </Link>
      </nav>

      {/* SESSION */}
      <div className="border-t border-ice/[0.07] px-3 py-3">
        {user?.email ? (
          <p className="truncate px-3 pb-2 font-mono text-[0.625rem] text-ice/35">
            {user.email}
          </p>
        ) : null}
        <button
          type="button"
          onClick={() => void logout()}
          className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-[0.8125rem] text-ice/60 transition-colors duration-200 hover:bg-brand/[0.08] hover:text-brand-light"
        >
          <LogOut className="size-4 shrink-0" strokeWidth={1.6} aria-hidden="true" />
          Logout
        </button>
      </div>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);

  /* Le tiroir mobile se ferme via onNavigate (NavItem) à chaque clic —
     aucun effet nécessaire. */

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[240px_1fr]">
      {/* SIDEBAR DESKTOP */}
      <aside className="sticky top-0 hidden h-screen border-r border-ice/[0.07] bg-[#0b0d13] lg:block">
        <SidebarContent pathname={pathname} />
      </aside>

      {/* TOPBAR MOBILE + TIREAU */}
      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-ice/[0.07] bg-obsidian/90 px-4 py-3 backdrop-blur lg:hidden">
          <button
            type="button"
            aria-label={drawerOpen ? "Fermer le menu" : "Ouvrir le menu"}
            aria-expanded={drawerOpen}
            onClick={() => setDrawerOpen((open) => !open)}
            className="grid size-9 place-items-center rounded-lg border border-ice/[0.1] bg-white/[0.03] text-ice/75 transition-colors hover:border-ice/[0.2]"
          >
            {drawerOpen ? (
              <X className="size-4.5" strokeWidth={1.6} aria-hidden="true" />
            ) : (
              <Menu className="size-4.5" strokeWidth={1.6} aria-hidden="true" />
            )}
          </button>
          <div className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-7 w-px bg-gradient-to-b from-brand via-brand/40 to-transparent"
            />
            <div className="flex flex-col">
              <span className="font-display text-[0.8125rem] font-bold tracking-[0.06em] text-ice leading-none">
                BAYONDY
              </span>
              <span className="font-mono text-[0.5rem] tracking-[0.3em] text-brand/80 uppercase">
                Admin
              </span>
            </div>
          </div>
          <Link
            href="/admin"
            className="ml-auto font-mono text-[0.625rem] tracking-[0.2em] text-ice/45 uppercase transition-colors hover:text-ice/80"
          >
            Dashboard
          </Link>
        </header>

        {drawerOpen ? (
          <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
            <button
              type="button"
              aria-label="Fermer le menu"
              className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
              onClick={() => setDrawerOpen(false)}
            />
            <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] border-r border-ice/[0.08] bg-[#0b0d13] shadow-2xl">
              <SidebarContent
                pathname={pathname}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
          </div>
        ) : null}

        {/* RECHERCHE GLOBALE ADMIN (§12) */}
        <div className="border-b border-ice/[0.06] px-4 py-3 md:px-8">
          <div className="mx-auto flex w-full max-w-[1120px] items-center justify-between gap-4">
            <AdminGlobalSearch />
            <span className="hidden font-mono text-[0.5625rem] tracking-[0.22em] text-ice/30 uppercase md:inline">
              BAYONDY ADMIN
            </span>
          </div>
        </div>

        {/* CONTENU */}
        <main className="mx-auto w-full max-w-[1120px] flex-1 px-4 py-6 md:px-8 md:py-9">
          {children}
        </main>

        <footer className="border-t border-ice/[0.06] px-4 py-4 md:px-8">
          <p className="font-mono text-[0.5625rem] tracking-[0.22em] text-ice/25 uppercase">
            BAYONDY ADMIN — accès privé · Firestore sécurisé par règles
          </p>
        </footer>
      </div>
    </div>
  );
}
