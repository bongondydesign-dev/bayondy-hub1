"use client";

import { useEffect, useRef, useState } from "react";
import { Check, LoaderCircle, TriangleAlert } from "lucide-react";
import { slugExists } from "@/lib/firebase/admin-data";
import { Field, TextInput } from "./ui";

/** Slugify côté client — identique à l'esprit du seed (minuscules, tirets). */
export function slugify(input: string): string {
  return input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

/**
 * SLUG (ADMIN §7) — généré automatiquement depuis le titre mais
 * modifiable ; unicité vérifiée dans Firestore (une lecture indexée par
 * frappe stabilisée), avec exclusion du document en cours en édition.
 */
export function SlugField({
  kind,
  title,
  value,
  onChange,
  excludeId,
  error,
}: {
  kind: "resources" | "projects";
  title: string;
  value: string;
  onChange: (value: string) => void;
  excludeId?: string;
  error?: string | null;
}) {
  /** Le slug suit le titre tant que l'admin n'y a pas touché manuellement (jamais écrasé en édition). */
  const dirtyRef = useRef(Boolean(excludeId || value));
  const [checking, setChecking] = useState(false);
  const [available, setAvailable] = useState<boolean | null>(null);

  useEffect(() => {
    if (!dirtyRef.current) {
      onChange(slugify(title));
    }
    // onChange volontairement omis : généré uniquement depuis le titre.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      /* Les états sont mis à jour dans le callback temporisé — jamais
         de setState synchrone dans le corps de l'effet. */
      if (!value) {
        setAvailable(null);
        setChecking(false);
        return;
      }
      setChecking(true);
      setAvailable(null);
      try {
        const exists = await slugExists(kind, value, excludeId);
        if (!cancelled) setAvailable(!exists);
      } catch {
        if (!cancelled) setAvailable(null);
      }
      if (!cancelled) setChecking(false);
    }, 450);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [value, kind, excludeId]);

  return (
    <Field
      label="Slug"
      hint="Généré depuis le titre — modifiable"
      error={error ?? (available === false ? "Ce slug existe déjà — modifiez-le." : null)}
    >
      <div className="relative">
        <TextInput
          value={value}
          onChange={(event) => {
            dirtyRef.current = true;
            onChange(slugify(event.target.value));
          }}
          placeholder="mon-ressource"
          className="pr-10 font-mono text-[0.8125rem]"
        />
        <span className="absolute inset-y-0 right-3 flex items-center" aria-hidden="true">
          {checking && value ? (
            <LoaderCircle className="size-4 animate-spin text-ice/35" strokeWidth={2} />
          ) : available === true ? (
            <Check className="size-4 text-emerald-400" strokeWidth={2} />
          ) : available === false ? (
            <TriangleAlert className="size-4 text-brand-light" strokeWidth={2} />
          ) : null}
        </span>
      </div>
    </Field>
  );
}
