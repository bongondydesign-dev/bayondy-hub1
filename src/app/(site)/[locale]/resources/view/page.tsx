"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { ShieldOff } from "lucide-react";
import { getDictionary } from "@/data/translations";
import { isLocale, type Locale } from "@/lib/i18n";
import { firestoreResourceToView } from "@/lib/content/adapters";
import type { ResourceView } from "@/lib/content/model";
import { selectSimilarResources } from "@/lib/content/selection";
import { buildResourceUiLabels } from "@/components/resources/labels";
import { ResourceDetailView } from "@/components/resources/ResourceDetailView";
import { Footer } from "@/components/Footer";
import {
  fetchPublishedResourceBySlug,
  fetchPublishedResources,
} from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/Button";

/**
 * SHELL DE FICHE — utilisé par le serveur statique pour les slugs
 * publiés APRÈS le dernier build (rewrite /{locale}/resources/{slug}
 * → cette page). Le slug est lu depuis l'URL, la fiche est chargée
 * depuis Firestore côté navigateur puis rendue avec le même gabarit que
 * les fiches statiques. À chaque rebuild, les vraies pages statiques
 * reprennent le relais (SEO complet).
 */
export default function ResourceViewPage() {
  const pathname = usePathname();
  const segments = pathname.split("/").filter(Boolean);
  const rawLocale = segments[0] ?? "ht";
  const locale: Locale = isLocale(rawLocale) ? rawLocale : "ht";
  const slug = segments[2] ?? "";

  const t = getDictionary(locale);
  const labels = useMemo(() => buildResourceUiLabels(t), [t]);

  const [view, setView] = useState<ResourceView | null>(null);
  const [similar, setSimilar] = useState<ResourceView[]>([]);
  const [state, setState] = useState<"loading" | "ready" | "missing">(
    slug && slug !== "view" ? "loading" : "missing",
  );

  useEffect(() => {
    if (!slug || slug === "view") return;
    let cancelled = false;

    (async () => {
      const [doc, all] = await Promise.all([
        fetchPublishedResourceBySlug(slug),
        fetchPublishedResources(),
      ]);
      if (cancelled) return;
      if (!doc) {
        setState("missing");
        return;
      }
      const views = (all ?? [doc]).map((entry) =>
        firestoreResourceToView(entry, locale),
      );
      const current = firestoreResourceToView(doc, locale);
      setView(current);
      setSimilar(selectSimilarResources(current, views, 3));
      setState("ready");
    })();

    return () => {
      cancelled = true;
    };
  }, [slug, locale]);

  if (slug === "view" || !slug) {
    /* URL réelle de l'utilitaire : renvoyer vers la bibliothèque. */
    return (
      <ShellUnavailable
        locale={locale}
        title={t.resources.detail.backLabel}
        body={t.resources.hero.intro}
        backHref={`/${locale}/resources`}
        backLabel={t.resources.detail.backLabel}
      />
    );
  }

  return (
    <>
      {state === "ready" && view ? (
        <>
          <ResourceDetailView
            view={view}
            similar={similar}
            locale={locale}
            labels={labels}
          />
          <Footer locale={locale} />
        </>
      ) : (
        <ShellUnavailable
          locale={locale}
          loading={state === "loading"}
          title={t.resources.detail.unavailableTitle}
          body={t.resources.detail.unavailableBody}
          backHref={`/${locale}/resources`}
          backLabel={t.resources.detail.backLabel}
        />
      )}
    </>
  );
}

function ShellUnavailable({
  locale,
  title,
  body,
  backHref,
  backLabel,
  loading = false,
}: {
  locale: Locale;
  title: string;
  body: string;
  backHref: string;
  backLabel: string;
  loading?: boolean;
}) {
  return (
    <>
      <main
        id="main"
        className="shell flex min-h-[70vh] flex-col items-center justify-center gap-8 py-24 text-center"
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="h-10 w-px animate-pulse rounded-full bg-gradient-to-b from-brand via-brand/50 to-transparent"
          />
        ) : (
          <span className="grid size-14 place-items-center rounded-2xl border border-ice/[0.08] bg-white/[0.03] text-ice/45">
            <ShieldOff className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
        )}
        <div className="flex max-w-md flex-col gap-3">
          <h1 className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ice/90">
            {title}
          </h1>
          {!loading ? (
            <p className="text-[0.9375rem] leading-[1.8] text-ice/55">{body}</p>
          ) : null}
        </div>
        {!loading ? (
          <Button href={backHref} variant="ghost">
            {backLabel}
          </Button>
        ) : null}
      </main>
      <Footer locale={locale} />
    </>
  );
}
