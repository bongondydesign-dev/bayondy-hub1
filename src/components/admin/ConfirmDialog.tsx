"use client";

import { useEffect, useRef } from "react";
import { AlertTriangle } from "lucide-react";
import { AdminButton } from "./ui";

/**
 * Confirmation destructive (§13) — aucune suppression directe au
 * premier clic : « Supprimer cette ressource ? / Cette action est
 * irréversible. / [Annuler] [Supprimer] ».
 */
export function ConfirmDialog({
  open,
  title,
  body,
  confirmLabel = "Supprimer",
  cancelLabel = "Annuler",
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  body: string;
  confirmLabel?: string;
  cancelLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const confirmRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    confirmRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-title"
      className="fixed inset-0 z-[90] flex items-center justify-center bg-obsidian/80 p-4 backdrop-blur-sm"
      onClick={(event) => {
        if (event.target === event.currentTarget) onCancel();
      }}
    >
      <div className="w-full max-w-md rounded-2xl border border-ice/[0.1] bg-[#141821] p-6 shadow-[0_24px_64px_rgb(0_0_0/0.6)]">
        <div className="flex flex-col gap-4">
          <span className="grid size-10 place-items-center rounded-xl border border-brand/30 bg-brand/[0.08] text-brand">
            <AlertTriangle className="size-4.5" strokeWidth={1.75} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-2">
            <h2
              id="confirm-title"
              className="font-display text-[1.0625rem] font-semibold tracking-[-0.01em] text-ice"
            >
              {title}
            </h2>
            <p className="text-[0.875rem] leading-[1.7] text-ice/55 whitespace-pre-line">
              {body}
            </p>
          </div>
          <div className="mt-1 flex items-center justify-end gap-2.5">
            <AdminButton variant="ghost" onClick={onCancel} disabled={busy}>
              {cancelLabel}
            </AdminButton>
            <AdminButton
              ref={confirmRef}
              variant="danger"
              onClick={onConfirm}
              disabled={busy}
            >
              {busy ? "En cours…" : confirmLabel}
            </AdminButton>
          </div>
        </div>
      </div>
    </div>
  );
}
