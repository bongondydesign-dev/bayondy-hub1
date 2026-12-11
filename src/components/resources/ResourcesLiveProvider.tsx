"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { legacyResourceViews } from "@/lib/content/legacy";
import { mergeResourceViews } from "@/lib/content/merge";
import type { ResourceView } from "@/lib/content/model";
import type { Locale } from "@/lib/i18n";
import {
  fetchPublicSiteSettings,
  fetchPublishedResources,
} from "@/lib/firebase/firestore";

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
    Promise.all([fetchPublishedResources(), fetchPublicSiteSettings()]).then(
      ([docs, siteSettings]) => {
        if (cancelled || !docs) return;
        setViews(
          mergeResourceViews(
            docs,
            legacyResourceViews(locale),
            locale,
            siteSettings?.catalogSeeded === true,
          ),
        );
      },
    );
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
