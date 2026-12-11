"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from "react";
import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";

/**
 * Notifications BAYONDY ADMIN (§14) — retour clair après chaque action
 * importante. Pile auto-résiliente, aucune dépendance externe.
 */

export type ToastKind = "success" | "error" | "info";

interface ToastItem {
  id: number;
  kind: ToastKind;
  message: string;
}

interface ToastContextValue {
  toast: (kind: ToastKind, message: string) => void;
  success: (message: string) => void;
  error: (message: string) => void;
  info: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const KIND_STYLES: Record<ToastKind, string> = {
  success: "border-emerald-400/30 bg-[#10221a] text-emerald-200",
  error: "border-brand/40 bg-[#241014] text-brand-light",
  info: "border-ice/[0.14] bg-[#141821] text-ice/80",
};

const KIND_ICONS: Record<ToastKind, typeof Info> = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const toast = useCallback((kind: ToastKind, message: string) => {
    const id = nextId.current++;
    setItems((current) => [...current.slice(-4), { id, kind, message }]);
    window.setTimeout(() => {
      setItems((current) => current.filter((item) => item.id !== id));
    }, 4500);
  }, []);

  const value = useMemo<ToastContextValue>(
    () => ({
      toast,
      success: (message) => toast("success", message),
      error: (message) => toast("error", message),
      info: (message) => toast("info", message),
    }),
    [toast],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      {/* Pile — fixée en bas à droite, empilée, dismissible. */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-[80] flex flex-col items-center gap-2 sm:inset-x-auto sm:right-5 sm:items-end"
      >
        {items.map((item) => {
          const Icon = KIND_ICONS[item.kind];
          return (
            <div
              key={item.id}
              role="status"
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-2.5 rounded-xl border px-4 py-3 shadow-[0_12px_32px_rgb(0_0_0/0.45)] ${KIND_STYLES[item.kind]}`}
            >
              <Icon className="mt-0.5 size-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <p className="flex-1 text-[0.8125rem] leading-snug">{item.message}</p>
              <button
                type="button"
                aria-label="Fermer la notification"
                onClick={() =>
                  setItems((current) => current.filter((entry) => entry.id !== item.id))
                }
                className="mt-0.5 text-current/60 transition-colors hover:text-current"
              >
                <X className="size-3.5" strokeWidth={2} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast doit être utilisé dans <ToastProvider>.");
  }
  return context;
}
