"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  FolderGit2,
  Lightbulb,
  LoaderCircle,
  Search,
  Tags,
  X,
} from "lucide-react";
import {
  firestoreErrorMessage,
  searchAllAdmin,
  type AdminGlobalSearchResult,
} from "@/lib/firebase/admin-data";

const EMPTY_RESULTS: AdminGlobalSearchResult = {
  resources: [],
  projects: [],
  categories: [],
  suggestions: [],
};

export function AdminGlobalSearch() {
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<AdminGlobalSearchResult>(EMPTY_RESULTS);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const trimmed = term.trim();
    if (trimmed.length < 2) {
      return;
    }

    let cancelled = false;
    const timer = window.setTimeout(() => {
      setLoading(true);
      setError(null);
      void searchAllAdmin(trimmed)
        .then((next) => {
          if (cancelled) return;
          setResults(next);
          setLoading(false);
          setOpen(true);
        })
        .catch((cause) => {
          if (cancelled) return;
          setError(firestoreErrorMessage(cause));
          setLoading(false);
          setOpen(true);
        });
    }, 280);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [term]);

  const trimmed = term.trim();
  const totalCount =
    results.resources.length +
    results.projects.length +
    results.categories.length +
    results.suggestions.length;

  const closeAndReset = () => {
    setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-md">
      <div className="relative">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ice/35"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <input
          type="search"
          value={term}
          onFocus={() => {
            if (trimmed.length >= 2) setOpen(true);
          }}
          onChange={(event) => {
            const nextValue = event.target.value;
            setTerm(nextValue);
            if (nextValue.trim().length < 2) {
              setResults(EMPTY_RESULTS);
              setError(null);
              setLoading(false);
              setOpen(false);
            }
          }}
          placeholder="Rechercher partout (resources, projets, catégories, suggestions)…"
          aria-label="Recherche globale dans l'administration"
          className="w-full rounded-lg border border-ice/[0.1] bg-[#0b0d13] py-2 pr-9 pl-9 text-[0.8125rem] text-ice placeholder:text-ice/30 transition-colors focus:border-brand/55 focus:outline-none"
        />
        {loading ? (
          <LoaderCircle
            className="absolute top-1/2 right-3 size-3.5 -translate-y-1/2 animate-spin text-brand"
            strokeWidth={2}
            aria-hidden="true"
          />
        ) : term ? (
          <button
            type="button"
            aria-label="Effacer la recherche globale"
            onClick={() => {
              setTerm("");
              setResults(EMPTY_RESULTS);
              setError(null);
              setOpen(false);
            }}
            className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 place-items-center rounded text-ice/40 hover:text-ice"
          >
            <X className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
          </button>
        ) : null}
      </div>

      {open && trimmed.length >= 2 ? (
        <div
          role="region"
          aria-label="Résultats de recherche"
          className="absolute right-0 left-0 z-50 mt-2 max-h-[70vh] overflow-y-auto rounded-xl border border-ice/[0.1] bg-[#0f1219] p-2 shadow-2xl"
        >
          {error ? (
            <p className="px-3 py-2.5 text-[0.8125rem] text-brand-light">{error}</p>
          ) : loading ? (
            <p className="px-3 py-2.5 font-mono text-[0.6875rem] text-ice/45">
              Recherche en cours…
            </p>
          ) : totalCount === 0 ? (
            <p className="px-3 py-3 text-[0.8125rem] text-ice/50">
              Aucun résultat pour « {trimmed} ».
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {results.resources.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.22em] text-ice/35 uppercase">
                    Resources
                  </p>
                  {results.resources.map((item) => (
                    <Link
                      key={item.id}
                      href={`/admin/resources/${encodeURIComponent(item.id)}/edit`}
                      onClick={closeAndReset}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:bg-white/[0.05]"
                    >
                      <BookOpen className="size-3.5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      <span className="font-mono text-[0.625rem] text-ice/35">
                        {item.published ? "publiée" : "brouillon"}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {results.projects.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.22em] text-ice/35 uppercase">
                    Projects
                  </p>
                  {results.projects.map((item) => (
                    <Link
                      key={item.id}
                      href={`/admin/projects/${encodeURIComponent(item.id)}/edit`}
                      onClick={closeAndReset}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:bg-white/[0.05]"
                    >
                      <FolderGit2 className="size-3.5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      <span className="font-mono text-[0.625rem] text-ice/35">
                        {item.published ? "publié" : "brouillon"}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {results.categories.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.22em] text-ice/35 uppercase">
                    Categories
                  </p>
                  {results.categories.map((item) => (
                    <Link
                      key={item.id}
                      href="/admin/categories"
                      onClick={closeAndReset}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:bg-white/[0.05]"
                    >
                      <Tags className="size-3.5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{item.name}</span>
                      <span className="font-mono text-[0.625rem] text-ice/35">{item.type}</span>
                    </Link>
                  ))}
                </div>
              ) : null}

              {results.suggestions.length > 0 ? (
                <div>
                  <p className="px-2.5 py-1 font-mono text-[0.5625rem] tracking-[0.22em] text-ice/35 uppercase">
                    Suggestions
                  </p>
                  {results.suggestions.map((item) => (
                    <Link
                      key={item.id}
                      href="/admin/suggestions"
                      onClick={closeAndReset}
                      className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:bg-white/[0.05]"
                    >
                      <Lightbulb className="size-3.5 shrink-0 text-brand" strokeWidth={1.75} aria-hidden="true" />
                      <span className="min-w-0 flex-1 truncate">{item.name}</span>
                      <span className="font-mono text-[0.625rem] text-ice/35">{item.status}</span>
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
