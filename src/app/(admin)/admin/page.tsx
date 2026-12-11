"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  FilePlus2,
  FolderGit2,
  Inbox,
  Lightbulb,
  Tags,
} from "lucide-react";
import {
  fetchAdminStats,
  firestoreErrorMessage,
  type AdminStats,
} from "@/lib/firebase/admin-data";
import { PageHeader, Spinner } from "@/components/admin/ui";

/**
 * DASHBOARD (§4) — statistiques RÉELLES issues de Firebase, calculées
 * par requêtes d'agrégation count() : 1 lecture par compteur, aucun
 * document téléchargé (plan Spark). Aucune statistique inventée.
 */

interface StatCard {
  label: string;
  value: number;
  hint?: string;
  href?: string;
  icon: typeof BookOpen;
}

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    fetchAdminStats()
      .then((data) => {
        if (cancelled) return;
        setStats(data);
        setError(null);
      })
      .catch((cause) => {
        if (!cancelled) setError(firestoreErrorMessage(cause));
      });
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const cards: StatCard[] = stats
    ? [
        {
          label: "Resources",
          value: stats.resourcesTotal,
          hint: `${stats.resourcesPublished} publiées · ${stats.resourcesDraft} brouillons`,
          href: "/admin/resources",
          icon: BookOpen,
        },
        {
          label: "Projects",
          value: stats.projectsTotal,
          hint: `${stats.projectsPublished} publiés · ${stats.projectsDraft} brouillons`,
          href: "/admin/projects",
          icon: FolderGit2,
        },
        {
          label: "Suggestions en attente",
          value: stats.suggestionsPending,
          hint: "Propositions de visiteurs à traiter",
          href: "/admin/suggestions",
          icon: Lightbulb,
        },
        {
          label: "Catégories",
          value: stats.categoriesTotal,
          hint: "Resources et projets confondus",
          href: "/admin/categories",
          icon: Tags,
        },
      ]
    : [];

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        eyebrow="Vue d'ensemble"
        title="Dashboard"
        description="État réel du contenu BAYONDY HUB — compteurs calculés par Firebase au chargement."
        actions={
          <>
            <Link
              href="/admin/resources/new"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-[0.8125rem] font-medium text-white transition-colors hover:bg-brand-dark"
            >
              <FilePlus2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
              New Resource
            </Link>
            <Link
              href="/admin/projects/new"
              className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] font-medium text-ice/85 transition-colors hover:border-ice/[0.22]"
            >
              <FolderGit2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
              New Project
            </Link>
          </>
        }
      />

      {error ? (
        <div className="flex flex-col items-start gap-3 rounded-xl border border-brand/30 bg-brand/[0.06] px-5 py-4">
          <p className="text-[0.875rem] leading-snug text-brand-light">{error}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="rounded-lg border border-brand/40 px-3 py-1.5 text-[0.75rem] font-medium text-brand-light transition-colors hover:bg-brand/[0.1]"
          >
            Réessayer
          </button>
        </div>
      ) : null}

      {!stats && !error ? <Spinner label="Lecture des compteurs Firebase…" /> : null}

      {stats ? (
        <>
          <section aria-label="Statistiques du contenu" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => {
              const Icon = card.icon;
              const inner = (
                <>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[0.5625rem] tracking-[0.22em] text-ice/40 uppercase">
                      {card.label}
                    </span>
                    <Icon
                      className="size-4 text-ice/30"
                      strokeWidth={1.6}
                      aria-hidden="true"
                    />
                  </div>
                  <p className="font-display text-[2rem] leading-none font-semibold tracking-[-0.02em] text-ice">
                    {card.value}
                  </p>
                  <p className="text-[0.75rem] leading-snug text-ice/45">{card.hint}</p>
                </>
              );
              return card.href ? (
                <Link
                  key={card.label}
                  href={card.href}
                  className="panel flex flex-col gap-3 p-5 transition-colors duration-200 hover:border-ice/[0.16]"
                >
                  {inner}
                </Link>
              ) : (
                <div key={card.label} className="panel flex flex-col gap-3 p-5">
                  {inner}
                </div>
              );
            })}
          </section>

          <section className="panel flex flex-col gap-4 p-6">
            <h2 className="flex items-center gap-2 font-display text-[1rem] font-semibold tracking-[-0.01em] text-ice/90">
              <Inbox className="size-4 text-brand/80" strokeWidth={1.6} aria-hidden="true" />
              Workflow conseillé
            </h2>
            <ol className="flex flex-col gap-2.5 text-[0.8125rem] leading-[1.8] text-ice/60">
              <li>
                <span className="font-mono text-ice/40">01</span> —{" "}
                <Link href="/admin/resources/new" className="text-brand-light hover:underline">
                  Créer une Resource
                </Link>{" "}
                : remplir le formulaire → <strong className="text-ice/80">Save Draft</strong>.
              </li>
              <li>
                <span className="font-mono text-ice/40">02</span> — Relire via{" "}
                <strong className="text-ice/80">Aperçu</strong>, puis{" "}
                <strong className="text-ice/80">Publish</strong> : la fiche apparaît
                aussitôt sur BAYONDY HUB (sans rebuild).
              </li>
              <li>
                <span className="font-mono text-ice/40">03</span> —{" "}
                <strong className="text-ice/80">Unpublish</strong> pour la retirer,{" "}
                <strong className="text-ice/80">Delete</strong> (avec confirmation)
                pour la supprimer définitivement.
              </li>
              <li>
                <span className="font-mono text-ice/40">04</span> — Même logique pour
                les{" "}
                <Link href="/admin/projects" className="text-brand-light hover:underline">
                  Projects
                </Link>
                ; les{" "}
                <Link href="/admin/suggestions" className="text-brand-light hover:underline">
                  Suggestions
                </Link>{" "}
                attendent votre validation dans la section Communauté.
              </li>
            </ol>
          </section>
        </>
      ) : null}
    </div>
  );
}
