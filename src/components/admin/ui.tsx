"use client";

import type { LucideIcon } from "lucide-react";

/**
 * Primitives d'interface BAYONDY ADMIN — denses, sobres, fonctionnelles.
 * Palette du système (obsidian / surface / ice / brand) ; l'orange est
 * réservé aux actions importantes (§16). Aucun emoji.
 */

/* ------------------------------------------------------------------ */
/* Champs de formulaire                                                */
/* ------------------------------------------------------------------ */

const FIELD_BASE =
  "w-full rounded-lg border border-ice/[0.1] bg-white/[0.03] px-3.5 py-2.5 text-[0.875rem] text-ice placeholder:text-ice/30 outline-none transition-colors duration-200 focus:border-brand/60 focus:bg-white/[0.045] disabled:opacity-50";

export function Field({
  label,
  hint,
  error,
  required,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="flex items-baseline justify-between gap-3">
        <span className="font-mono text-[0.625rem] tracking-[0.2em] text-ice/55 uppercase">
          {label}
          {required ? <span className="text-brand"> *</span> : null}
        </span>
        {hint && !error ? (
          <span className="text-[0.6875rem] text-ice/35">{hint}</span>
        ) : null}
      </span>
      {children}
      {error ? (
        <span className="text-[0.75rem] leading-snug text-brand-light" role="alert">
          {error}
        </span>
      ) : null}
    </label>
  );
}

export function TextInput(props: React.InputHTMLAttributes<HTMLInputElement>) {
  const { className = "", ...rest } = props;
  return <input {...rest} className={`${FIELD_BASE} ${className}`} />;
}

export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const { className = "", rows = 4, ...rest } = props;
  return (
    <textarea
      {...rest}
      rows={rows}
      className={`${FIELD_BASE} resize-y leading-[1.7] ${className}`}
    />
  );
}

export function Select({
  options,
  className = "",
  ...rest
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  options: { value: string; label: string }[];
}) {
  return (
    <select {...rest} className={`${FIELD_BASE} appearance-none ${className}`}>
      {options.map((option) => (
        <option
          key={option.value}
          value={option.value}
          className="bg-[#141821] text-ice"
        >
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  description,
  accent = false,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
  accent?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-lg border border-ice/[0.08] bg-white/[0.02] px-3.5 py-3 text-left transition-colors duration-200 hover:border-ice/[0.16] disabled:opacity-50"
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-[0.8125rem] font-medium text-ice/85">{label}</span>
        {description ? (
          <span className="text-[0.6875rem] leading-snug text-ice/40">{description}</span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={`relative h-5.5 w-10 shrink-0 rounded-full transition-colors duration-200 ${
          checked
            ? accent
              ? "bg-brand"
              : "bg-ice/80"
            : "bg-white/[0.08]"
        }`}
      >
        <span
          className={`absolute top-0.5 size-4.5 rounded-full transition-all duration-200 ${
            checked ? "left-[calc(100%-1.25rem)] bg-obsidian" : "left-0.5 bg-ice/60"
          }`}
        />
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Badges d'état                                                       */
/* ------------------------------------------------------------------ */

export function StatusBadge({ published }: { published: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.16em] uppercase ${
        published
          ? "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300"
          : "border-amber-400/25 bg-amber-400/[0.08] text-amber-300/90"
      }`}
    >
      <span
        aria-hidden="true"
        className={`size-1.5 rounded-full ${published ? "bg-emerald-400" : "bg-amber-400"}`}
      />
      {published ? "Publié" : "Brouillon"}
    </span>
  );
}

export function ChipBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-md border border-ice/[0.1] bg-white/[0.03] px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.14em] text-ice/55 uppercase">
      {children}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* En-tête de page                                                     */
/* ------------------------------------------------------------------ */

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: React.ReactNode;
}) {
  return (
    <header className="flex flex-col gap-5 border-b border-ice/[0.07] pb-6 lg:flex-row lg:items-end lg:justify-between">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-[0.625rem] tracking-[0.26em] text-brand/80 uppercase">
          {eyebrow}
        </p>
        <h1 className="font-display text-[1.375rem] font-semibold tracking-[-0.02em] text-ice md:text-[1.5rem]">
          {title}
        </h1>
        {description ? (
          <p className="max-w-[65ch] text-[0.8125rem] leading-[1.7] text-ice/50">
            {description}
          </p>
        ) : null}
      </div>
      {actions ? (
        <div className="flex flex-wrap items-center gap-2.5">{actions}</div>
      ) : null}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* États vides et chargement                                           */
/* ------------------------------------------------------------------ */

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-ice/[0.1] px-6 py-14 text-center">
      <span className="grid size-10 place-items-center rounded-xl border border-ice/[0.08] bg-white/[0.03] text-ice/40">
        <Icon className="size-4.5" strokeWidth={1.5} aria-hidden="true" />
      </span>
      <p className="text-[0.9375rem] font-medium text-ice/75">{title}</p>
      {description ? (
        <p className="max-w-sm text-[0.8125rem] leading-[1.7] text-ice/45">{description}</p>
      ) : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

export function Spinner({ label }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-16" role="status">
      <span
        aria-hidden="true"
        className="h-8 w-px animate-pulse rounded-full bg-gradient-to-b from-brand via-brand/50 to-transparent"
      />
      {label ? (
        <span className="font-mono text-[0.625rem] tracking-[0.24em] text-ice/40 uppercase">
          {label}
        </span>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Boutons                                                             */
/* ------------------------------------------------------------------ */

export function AdminButton({
  variant = "secondary",
  className = "",
  icon: Icon,
  children,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  icon?: LucideIcon;
  ref?: React.Ref<HTMLButtonElement>;
}) {
  const variants: Record<string, string> = {
    primary:
      "bg-brand text-white hover:bg-brand-dark active:bg-brand-dark disabled:bg-brand/50",
    secondary:
      "border border-ice/[0.12] bg-white/[0.03] text-ice/85 hover:border-ice/[0.22] hover:bg-white/[0.05]",
    ghost: "text-ice/60 hover:bg-white/[0.05] hover:text-ice",
    danger:
      "border border-brand/40 bg-brand/[0.08] text-brand-light hover:bg-brand/[0.14] hover:text-brand",
  };
  return (
    <button
      {...rest}
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-3.5 py-2 text-[0.8125rem] font-medium transition-colors duration-200 disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {Icon ? <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
