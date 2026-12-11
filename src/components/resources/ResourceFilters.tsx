"use client";

import { ChevronDown, RotateCcw, Star } from "lucide-react";
import type { ResourceLevel, ResourcePricing, ResourceType } from "@/data/resources";
import type { ResourceUiLabels } from "./labels";

export type CategoryFilter = "all" | string;
export type SelectFilter<T extends string> = "" | T;

interface ResourceFiltersProps {
  labels: ResourceUiLabels;
  categories: { id: string; label: string; count: number }[];
  activeCategory: CategoryFilter;
  onCategory: (category: CategoryFilter) => void;
  types: { value: ResourceType; label: string }[];
  type: SelectFilter<ResourceType>;
  onType: (type: SelectFilter<ResourceType>) => void;
  levels: { value: ResourceLevel; label: string }[];
  level: SelectFilter<ResourceLevel>;
  onLevel: (level: SelectFilter<ResourceLevel>) => void;
  pricingOptions: { value: ResourcePricing; label: string }[];
  pricing: SelectFilter<ResourcePricing>;
  onPricing: (pricing: SelectFilter<ResourcePricing>) => void;
  languages: { value: string; label: string }[];
  language: SelectFilter<string>;
  onLanguage: (language: SelectFilter<string>) => void;
  featuredOnly: boolean;
  onFeaturedOnly: (featuredOnly: boolean) => void;
  hasActive: boolean;
  onReset: () => void;
}

const chipBase =
  "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 font-mono text-[0.6875rem] tracking-[0.14em] whitespace-nowrap uppercase transition-colors duration-300";
const chipIdle =
  "border-ice/[0.09] bg-white/[0.02] text-ice/55 hover:border-ice/25 hover:text-ice";
const chipActive =
  "border-brand/40 bg-brand/[0.09] text-brand-light";

const selectBase =
  "appearance-none rounded-full border border-ice/[0.09] bg-white/[0.02] py-2 pr-9 pl-4 text-[0.8125rem] text-ice/80 transition-colors duration-300 hover:border-ice/25 focus:border-brand/40 focus:outline-none";

/**
 * Filtres sobres : puces de catégorie scrollables (tactile), sélecteurs
 * discrets et un interrupteur « Mises en avant ». Les options n'apparaissent
 * que si des ressources les utilisent réellement.
 */
export function ResourceFilters({
  labels,
  categories,
  activeCategory,
  onCategory,
  types,
  type,
  onType,
  levels,
  level,
  onLevel,
  pricingOptions,
  pricing,
  onPricing,
  languages,
  language,
  onLanguage,
  featuredOnly,
  onFeaturedOnly,
  hasActive,
  onReset,
}: ResourceFiltersProps) {
  return (
    <div className="flex flex-col gap-3.5">
      {/* Catégories — scroll horizontal au doigt sur mobile */}
      <div className="-mx-5 overflow-x-auto px-5 md:mx-0 md:px-0 [&::-webkit-scrollbar]:hidden">
        <div className="flex w-max items-center gap-2 md:w-auto md:flex-wrap">
          <button
            type="button"
            onClick={() => onCategory("all")}
            aria-pressed={activeCategory === "all"}
            className={`${chipBase} ${activeCategory === "all" ? chipActive : chipIdle}`}
          >
            {labels.filterAll}
          </button>
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              onClick={() => onCategory(category.id)}
              aria-pressed={activeCategory === category.id}
              className={`${chipBase} ${activeCategory === category.id ? chipActive : chipIdle}`}
            >
              {category.label}
              <span
                className={`text-[0.5625rem] tracking-normal ${
                  activeCategory === category.id ? "text-brand-light/70" : "text-ice/30"
                }`}
                aria-hidden="true"
              >
                {category.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Sélecteurs — type, niveau, accès, langue + mise en avant */}
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="relative">
          <select
            aria-label={labels.filterType}
            value={type}
            onChange={(event) => onType(event.target.value as SelectFilter<ResourceType>)}
            className={selectBase}
          >
            <option value="">{labels.filterType} — {labels.filterAll}</option>
            {types.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-ice/40"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <select
            aria-label={labels.filterLevel}
            value={level}
            onChange={(event) => onLevel(event.target.value as SelectFilter<ResourceLevel>)}
            className={selectBase}
          >
            <option value="">{labels.filterLevel} — {labels.filterAll}</option>
            {levels.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-ice/40"
            aria-hidden="true"
          />
        </div>

        <div className="relative">
          <select
            aria-label={labels.filterPricing}
            value={pricing}
            onChange={(event) =>
              onPricing(event.target.value as SelectFilter<ResourcePricing>)
            }
            className={selectBase}
          >
            <option value="">{labels.filterPricing} — {labels.filterAll}</option>
            {pricingOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-ice/40"
            aria-hidden="true"
          />
        </div>

        {languages.length > 1 ? (
          <div className="relative">
            <select
              aria-label={labels.filterLanguage}
              value={language}
              onChange={(event) =>
                onLanguage(event.target.value as SelectFilter<string>)
              }
              className={selectBase}
            >
              <option value="">{labels.filterLanguage} — {labels.filterAll}</option>
              {languages.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-3.5 size-3.5 -translate-y-1/2 text-ice/40"
              aria-hidden="true"
            />
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => onFeaturedOnly(!featuredOnly)}
          aria-pressed={featuredOnly}
          className={`${chipBase} ${featuredOnly ? chipActive : chipIdle}`}
        >
          <Star
            className="size-3.5"
            strokeWidth={1.5}
            aria-hidden="true"
            fill={featuredOnly ? "currentColor" : "none"}
          />
          {labels.filterFeatured}
        </button>

        {hasActive ? (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-2 rounded-full border border-ice/[0.09] bg-white/[0.02] px-4 py-2 font-mono text-[0.6875rem] tracking-[0.14em] text-ice/55 uppercase transition-colors duration-300 hover:border-brand/35 hover:text-brand-light"
          >
            <RotateCcw className="size-3.5" aria-hidden="true" />
            {labels.reset}
          </button>
        ) : null}
      </div>
    </div>
  );
}
