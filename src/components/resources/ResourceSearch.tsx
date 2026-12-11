"use client";

import { Search, X } from "lucide-react";

interface ResourceSearchProps {
  value: string;
  onChange: (value: string) => void;
  label: string;
  placeholder: string;
  clearLabel: string;
}

/**
 * Grande barre de recherche — hero de la page catalogue.
 * Filtre titre, catégorie, description et mots-clés côté client,
 * sans aucun aller-retour réseau.
 */
export function ResourceSearch({
  value,
  onChange,
  label,
  placeholder,
  clearLabel,
}: ResourceSearchProps) {
  return (
    <div className="panel flex h-14 items-center gap-3.5 px-5 transition-colors duration-300 focus-within:border-brand/35 md:h-16 md:px-6">
      <Search
        className="size-[1.1rem] shrink-0 text-ice/45"
        strokeWidth={1.5}
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className="h-full w-full min-w-0 bg-transparent text-[0.95rem] text-ice outline-none placeholder:text-ice/35 [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          onClick={() => onChange("")}
          aria-label={clearLabel}
          className="grid size-8 shrink-0 place-items-center rounded-lg border border-ice/10 bg-white/[0.03] text-ice/55 transition-colors duration-300 hover:border-ice/25 hover:text-ice"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
