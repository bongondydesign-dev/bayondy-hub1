"use client";

import { useEffect, useState } from "react";
import { ShieldOff } from "lucide-react";
import { getDictionary } from "@/data/translations";
import type { Locale } from "@/lib/i18n";
import { isSlugPublished } from "@/lib/firebase/firestore";
import { Button } from "@/components/ui/Button";

interface PublicationGuardProps {
  kind: "resource" | "project";
  slug: string;
  locale: Locale;
  children: React.ReactNode;
}

/**
 * GARDE DE PUBLICATION — une fiche pré-générée (export statique)
 * disparaît de l'affichage dès que le document n'est plus publié dans
 * Firestore, sans attendre le prochain rebuild.
 *
 * Logique : si Firebase est configuré et que la vérification aboutit
 * ( UNE seule lecture indexée slug + published == true ) mais ne
 * trouve pas le slug → remplacer la fiche par un état « indisponible »
 * élégant. Toute erreur réseau ou config absente conserve le contenu
 * initial — le site ne casse jamais.
 */
export function PublicationGuard({ kind, slug, locale, children }: PublicationGuardProps) {
  const [unpublished, setUnpublished] = useState(false);
  const t = getDictionary(locale);

  useEffect(() => {
    let cancelled = false;
    isSlugPublished(kind, slug).then((published) => {
      if (cancelled || published === null) return;
      setUnpublished(!published);
    });
    return () => {
      cancelled = true;
    };
  }, [kind, slug]);

  if (!unpublished) return <>{children}</>;

  const labels =
    kind === "resource" ? t.resources.detail : t.projectsPage.detail;
  const backHref = `/${locale}/${kind === "resource" ? "resources" : "projects"}`;

  return (
    <main id="main" className="shell flex min-h-[70vh] flex-col items-center justify-center gap-8 py-24 text-center">
      <span className="grid size-14 place-items-center rounded-2xl border border-ice/[0.08] bg-white/[0.03] text-ice/45">
        <ShieldOff className="size-6" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <div className="flex max-w-md flex-col gap-3">
        <h1 className="font-display text-[1.5rem] font-semibold tracking-[-0.02em] text-ice/90">
          {labels.unavailableTitle}
        </h1>
        <p className="text-[0.9375rem] leading-[1.8] text-ice/55">
          {labels.unavailableBody}
        </p>
      </div>
      <Button href={backHref} variant="ghost">
        {labels.backLabel}
      </Button>
    </main>
  );
}
