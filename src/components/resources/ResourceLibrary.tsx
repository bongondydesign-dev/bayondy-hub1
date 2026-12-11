"use client";

import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { ResourceView } from "@/lib/content/model";
import { matchesAllTokens } from "@/lib/content/search";
import { useResourceViews } from "./ResourcesLiveProvider";
import type { ResourceUiLabels } from "./labels";
import type { CategoryFilter, SelectFilter } from "./ResourceFilters";
import { ResourceFilters } from "./ResourceFilters";
import { ResourceGrid } from "./ResourceGrid";
import { ResourceSearch } from "./ResourceSearch";

interface ResourceLibraryProps {
  /** Vues initiales (SSR / statique) — remplacées à chaud par Firestore. */
  items: ResourceView[];
  locale: Locale;
  labels: ResourceUiLabels;
  detailBase: string;
  categories: { id: string; label: string; count: number }[];
  types: { value: ResourceView["type"]; label: string }[];
  levels: { value: ResourceView["level"]; label: string }[];
  pricingOptions: { value: ResourceView["pricing"]; label: string }[];
  languages: { value: string; label: string }[];
}

/**
 * BIBLIOTHÈQUE — la partie interactive du catalogue : recherche réelle,
 * catégories, filtres, compteur et grille. Tout le filtrage est local ;
 * Firestore, quand il est configuré, rafraîchit la liste en arrière-plan.
 */
export function ResourceLibrary({
  items,
  labels,
  detailBase,
  categories,
  types,
  levels,
  pricingOptions,
  languages,
}: ResourceLibraryProps) {
  /* Contenu initial (statique) puis contenu vivant via ResourcesLiveProvider. */
  const contextViews = useResourceViews();
  const liveItems = contextViews.length > 0 ? contextViews : items;
  /* Les catégories suivent le contenu vivant : comptes recalculés + nouvelles catégories. */
  const liveCategories = useMemo(() => {
    const known = new Map<string, string>(
      categories.map((category) => [category.id, category.label]),
    );
    for (const item of liveItems) {
      if (item.category && !known.has(item.category)) {
        known.set(item.category, item.categoryLabel || item.category);
      }
    }
    return [...known.entries()]
      .map(([id, label]) => ({
        id,
        label,
        count: liveItems.filter((item) => item.category === id).length,
      }))
      .filter((category) => category.count > 0);
  }, [categories, liveItems]);

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<CategoryFilter>("all");
  const [type, setType] = useState<SelectFilter<ResourceView["type"]>>("");
  const [level, setLevel] = useState<SelectFilter<ResourceView["level"]>>("");
  const [pricing, setPricing] = useState<SelectFilter<ResourceView["pricing"]>>("");
  const [language, setLanguage] = useState<SelectFilter<string>>("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim();
    const tokens = q ? q.split(/\s+/) : [];

    return liveItems.filter((resource) => {
      if (category !== "all" && resource.category !== category) return false;
      if (type && resource.type !== type) return false;
      if (level && resource.level !== level) return false;
      if (pricing && resource.pricing !== pricing) return false;
      if (language && !resource.languages.includes(language)) return false;
      if (featuredOnly && !resource.featured) return false;
      if (tokens.length === 0) return true;

      return matchesAllTokens(tokens, [
        resource.name,
        resource.description,
        resource.longPlain,
        resource.domain,
        resource.tags.join(" "),
        resource.categoryLabel,
        labels.types[resource.type],
        resource.languages.join(" "),
      ].join(" "));
    });
  }, [liveItems, query, category, type, level, pricing, language, featuredOnly, labels]);

  const hasActive =
    query !== "" ||
    category !== "all" ||
    type !== "" ||
    level !== "" ||
    pricing !== "" ||
    language !== "" ||
    featuredOnly;

  const reset = () => {
    setQuery("");
    setCategory("all");
    setType("");
    setLevel("");
    setPricing("");
    setLanguage("");
    setFeaturedOnly(false);
  };

  const countLabel = (
    filtered.length === 1 ? labels.resultsSingular : labels.resultsPlural
  ).replace("{n}", String(filtered.length));

  return (
    <div className="flex flex-col gap-6 md:gap-7">
      <ResourceSearch
        value={query}
        onChange={setQuery}
        label={labels.searchLabel}
        placeholder={labels.searchPlaceholder}
        clearLabel={labels.searchClear}
      />

      <ResourceFilters
        labels={labels}
        categories={liveCategories}
        activeCategory={category}
        onCategory={setCategory}
        types={types}
        type={type}
        onType={setType}
        levels={levels}
        level={level}
        onLevel={setLevel}
        pricingOptions={pricingOptions}
        pricing={pricing}
        onPricing={setPricing}
        languages={languages}
        language={language}
        onLanguage={setLanguage}
        featuredOnly={featuredOnly}
        onFeaturedOnly={setFeaturedOnly}
        hasActive={hasActive}
        onReset={reset}
      />

      <div className="mt-1 flex items-center justify-between gap-4">
        <p
          aria-live="polite"
          className="font-mono text-[0.6875rem] tracking-[0.2em] text-ice/45 uppercase"
        >
          {countLabel}
        </p>
        <span
          aria-hidden="true"
          className="h-px min-w-16 flex-1 bg-ice/[0.06]"
        />
      </div>

      {filtered.length > 0 ? (
        <ResourceGrid
          resources={filtered}
          labels={labels}
          detailBase={detailBase}
          className="md:gap-5"
        />
      ) : (
        <div className="panel mt-2 flex flex-col items-center gap-5 border-dashed px-8 py-16 text-center md:py-20">
          <span className="grid size-12 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] text-ice/40">
            <SearchX className="size-5" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-2.5">
            <p className="font-display text-[1.125rem] font-semibold tracking-[-0.015em] text-ice/90">
              {labels.emptyTitle}
            </p>
            <p className="mx-auto max-w-[46ch] text-[0.875rem] leading-[1.7] text-ice/55">
              {labels.emptyBody}
            </p>
          </div>
          <button
            type="button"
            onClick={reset}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ice/[0.12] bg-white/[0.03] px-5.5 text-[0.9rem] font-semibold text-ice shadow-[inset_0_1px_0_rgb(255_255_255/0.06)] transition-all duration-300 ease-expo hover:border-ice/[0.24] hover:bg-white/[0.06]"
          >
            {labels.reset}
          </button>
        </div>
      )}
    </div>
  );
}
