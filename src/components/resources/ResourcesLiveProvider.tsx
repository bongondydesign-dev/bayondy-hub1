"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { firestoreResourceToView } from "@/lib/content/adapters";
import type { ResourceView } from "@/lib/content/model";
import type { Locale } from "@/lib/i18n";
import { fetchPublishedResources } from "@/lib/firebase/firestore";

/**
 * Contenu RESOURCES partagé par toute la page : rendu initial (SSR /
 * statique) puis, si Firebase est configuré, UNE seule requête navigateur
 * qui remplace la liste publiée — publier → apparaît, dépublier →
 * disparaît, sans rebuild. Échec réseau = affichage initial conservé.
 *
 * Budget Spark : une requête par visite de la page (~33 documents),
 * limitée serveur, index simples — aucun index composite requis.
 */
const ResourceViewsContext = createContext<ResourceView[]>([]);

export function ResourcesLiveProvider({
  initial,
  locale,
  children,
}: {
  initial: ResourceView[];
  locale: Locale;
  children: React.ReactNode;
}) {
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

  return (
    <ResourceViewsContext.Provider value={views}>
      {children}
    </ResourceViewsContext.Provider>
  );
}

/** Liste courante des resources publiées (statique puis vivante). */
export function useResourceViews(): ResourceView[] {
  return useContext(ResourceViewsContext);
}
