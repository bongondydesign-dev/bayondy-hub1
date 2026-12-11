"use client";

import { useRef, useState } from "react";
import { ImageUp, LoaderCircle, Trash2 } from "lucide-react";
import {
  isFirebaseStorageConfigured,
  uploadResourceImageWithProgress,
  validateImageFile,
} from "@/lib/firebase/storage";
import { Field } from "./ui";

/**
 * Champ image BAYONDY ADMIN (§15) — logos, couvertures, galeries.
 *
 * Firebase Storage disponible → téléversement validé (jpg/jpeg/png/webp,
 * 2 Mo max, nom unique), progression visible, aperçu, remplacement et
 * suppression.
 *
 * Storage indisponible (certains projets Spark) → champ URL https avec
 * aperçu : aucune fonctionnalité bloquée. Le motif est expliqué dans
 * l'interface, pas seulement dans la documentation.
 */
export function ImageUploadField({
  label,
  value,
  onChange,
  folder,
  hint,
  error,
  compact = false,
}: {
  label: string;
  value: string | null;
  onChange: (value: string | null) => void;
  folder: "resources" | "projects" | "categories";
  hint?: string;
  error?: string | null;
  compact?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const storageReady = isFirebaseStorageConfigured();

  const pick = () => inputRef.current?.click();

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setUploadError(null);
    const validation = validateImageFile(file);
    if (!validation.ok) {
      setUploadError(validation.reason ?? "Fichier invalide");
      return;
    }
    setProgress(0);
    try {
      const url = await uploadResourceImageWithProgress(folder, file, setProgress);
      onChange(url);
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : "Téléversement impossible.");
    }
    setProgress(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <Field label={label} hint={hint} error={error ?? uploadError}>
      <div className="flex flex-col gap-2.5">
        {/* Aperçu */}
        {value ? (
          <div
            className={`relative overflow-hidden rounded-lg border border-ice/[0.1] bg-white/[0.02] ${
              compact ? "h-20 w-20" : "h-32 w-full max-w-[280px]"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt={`Aperçu — ${label}`}
              className="size-full object-contain p-1.5"
              loading="lazy"
            />
          </div>
        ) : null}

        {/* Progression */}
        {progress !== null ? (
          <div className="flex items-center gap-2.5">
            <div
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/[0.06]"
            >
              <div
                className="h-full rounded-full bg-brand transition-[width] duration-200"
                style={{ width: `${progress}%` }}
              />
            </div>
            <span className="w-10 text-right font-mono text-[0.625rem] text-ice/50">
              {progress}%
            </span>
          </div>
        ) : null}

        <div className="flex flex-wrap items-center gap-2">
          {storageReady ? (
            <>
              <input
                ref={inputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                className="hidden"
                onChange={(event) => void onFile(event.target.files?.[0])}
              />
              <button
                type="button"
                onClick={pick}
                disabled={progress !== null}
                className="inline-flex items-center gap-2 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3 py-2 text-[0.75rem] font-medium text-ice/80 transition-colors hover:border-ice/[0.22] disabled:opacity-50"
              >
                {progress !== null ? (
                  <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                ) : (
                  <ImageUp className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                )}
                {value ? "Remplacer" : "Téléverser"}
              </button>
              {value ? (
                <button
                  type="button"
                  onClick={() => onChange(null)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/[0.06] px-3 py-2 text-[0.75rem] font-medium text-brand-light transition-colors hover:bg-brand/[0.12]"
                >
                  <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                  Retirer
                </button>
              ) : null}
            </>
          ) : (
            <input
              type="url"
              value={value ?? ""}
              onChange={(event) => onChange(event.target.value || null)}
              placeholder="https://exemple.com/image.jpg"
              className="w-full rounded-lg border border-ice/[0.1] bg-white/[0.03] px-3 py-2 text-[0.8125rem] text-ice placeholder:text-ice/30 outline-none transition-colors focus:border-brand/60"
            />
          )}
        </div>

        {!storageReady ? (
          <p className="text-[0.6875rem] leading-snug text-ice/35">
            Storage non configuré sur ce projet (plan Spark) — collez une URL
            d&apos;image https. Activez Storage (plan Blaze) pour le
            téléversement direct.
          </p>
        ) : (
          <p className="text-[0.6875rem] text-ice/35">JPG, PNG ou WebP — 2 Mo max.</p>
        )}
      </div>
    </Field>
  );
}
