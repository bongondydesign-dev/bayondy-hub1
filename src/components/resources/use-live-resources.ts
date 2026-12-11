"use client";

import { useEffect, useState } from "react";
import { legacyResourceViews } from "@/lib/content/legacy";
import { mergeResourceViews } from "@/lib/content/merge";
import type { ResourceView } from "@/lib/content/model";
import type { Locale } from "@/lib/i18n";
import {
  fetchPublicSiteSettings,
  fetchPublishedResources,
} from "@/lib/firebase/firestore";

export function useLiveResources(
  initial: ResourceView[],
  locale: Locale,
): ResourceView[] {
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

  return views;
}
