"use client";

import { useEffect, useState } from "react";
import { firestoreResourceToView } from "@/lib/content/adapters";
import type { ResourceView } from "@/lib/content/model";
import type { Locale } from "@/lib/i18n";
import { fetchPublishedResources } from "@/lib/firebase/firestore";

/**
 * Rafraîchissement « vivant » du contenu RESOURCES.
 *
 * Le rendu initial (SSR / statique) reste la source d'affichage
 * immédiate ; dès que Firebase est configuré, la liste publiée est
 * rechargée côté navigateur : publier → apparaît, dépublier →
 * disparaît, sans rebuild. En cas d'échec réseau, l'affichage initial
 * est conservé — zéro régression.
 */
export function useLiveResources(
  initial: ResourceView[],
  locale: Locale,
): ResourceView[] {
  const [views, setViews] = useState<ResourceView[]>(initial);

  useEffect(() => {
    let cancelled = false;
    fetchPublishedResources().then((docs) => {
      if (cancelled || !docs) return;
      setViews(docs.map((doc) => firestoreResourceToView(doc, locale)));
    });
    return () => {
      cancelled = true;
    };
  }, [locale]);

  return views;
}
