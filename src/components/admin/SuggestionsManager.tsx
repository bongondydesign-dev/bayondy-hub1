"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Check,
  ExternalLink,
  Inbox,
  Lightbulb,
  LoaderCircle,
  Search,
  Trash2,
  X,
} from "lucide-react";
import {
  deleteSuggestion,
  firestoreErrorMessage,
  listAdminSuggestions,
  listAdminSuggestionsByStatus,
  setSuggestionStatus,
  type AdminSuggestion,
  type SuggestionStatus,
} from "@/lib/firebase/admin-data";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./Toast";
import {
  AdminButton,
  ChipBadge,
  EmptyState,
  PageHeader,
  Spinner,
  TextInput,
} from "./ui";

/**
 * SUGGESTIONS (§11) — interface de gestion des propositions de
 * visiteurs. Statuts : Pending / Approved / Rejected. La suppression
 * et le rejet demandent confirmation (§13) ; l'approbation est une
 * action reversible (un écrit de statut).
 */

type Filter = "all" | SuggestionStatus;

const STATUS_META: Record<SuggestionStatus, { label: string; className: string }> = {
  Pending: { label: "En attente", className: "border-amber-400/25 bg-amber-400/[0.08] text-amber-300/90" },
  Approved: { label: "Approuvée", className: "border-emerald-400/25 bg-emerald-400/[0.08] text-emerald-300" },
  Rejected: { label: "Rejetée", className: "border-ice/[0.14] bg-white/[0.03] text-ice/50" },
};

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function SuggestionsManager() {
  const toast = useToast();
  const [items, setItems] = useState<AdminSuggestion[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const [pendingDelete, setPendingDelete] = useState<AdminSuggestion | null>(null);
  const [pendingReject, setPendingReject] = useState<AdminSuggestion | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      if (filter === "all") {
        const page = await listAdminSuggestions(100);
        setItems(page.items);
      } else {
        setItems(await listAdminSuggestionsByStatus(filter));
      }
      setError(null);
    } catch (cause) {
      setError(firestoreErrorMessage(cause));
    }
  }, [filter]);

  useEffect(() => {
    /* Chargement via callback temporisé : aucune écriture d'état
       synchrone dans le corps de l'effet. */
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const visible = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    if (!needle) return items ?? [];
    return (items ?? []).filter((item) =>
      `${item.name} ${item.url} ${item.description} ${item.submittedBy} ${item.category}`
        .toLowerCase()
        .includes(needle),
    );
  }, [items, searchTerm]);

  const changeStatus = async (item: AdminSuggestion, status: SuggestionStatus) => {
    setBusyId(item.id);
    try {
      await setSuggestionStatus(item.id, status);
      if (filter === "all") {
        setItems((current) =>
          (current ?? []).map((entry) => (entry.id === item.id ? { ...entry, status } : entry)),
        );
      } else {
        await load();
      }
      toast.success(
        status === "Approved"
          ? `Suggestion approuvée — « ${item.name} ».`
          : `Suggestion rejetée — « ${item.name} ».`,
      );
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setConfirmBusy(true);
    try {
      await deleteSuggestion(pendingDelete.id);
      setItems((current) => (current ?? []).filter((entry) => entry.id !== pendingDelete.id));
      toast.success(`Suggestion supprimée — « ${pendingDelete.name} ».`);
      setPendingDelete(null);
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setConfirmBusy(false);
  };

  const confirmReject = async () => {
    if (!pendingReject) return;
    setConfirmBusy(true);
    try {
      await changeStatus(pendingReject, "Rejected");
      setPendingReject(null);
    } finally {
      setConfirmBusy(false);
    }
  };

  const filters: { key: Filter; label: string }[] = [
    { key: "all", label: "Toutes" },
    { key: "Pending", label: "En attente" },
    { key: "Approved", label: "Approuvées" },
    { key: "Rejected", label: "Rejetées" },
  ];

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Communauté"
        title="Suggestions"
        description="Propositions de ressources envoyées par les visiteurs. Approuver ne publie rien automatiquement : c'est une marque de validation pour préparer l'ajout."
        actions={
          <ChipBadge>
            {items?.filter((item) => item.status === "Pending").length ?? 0} en attente
          </ChipBadge>
        }
      />

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ice/35"
            strokeWidth={1.75}
            aria-hidden="true"
          />
          <TextInput
            value={searchTerm}
            onChange={(event) => setSearchTerm(event.target.value)}
            placeholder="Rechercher dans les suggestions…"
            aria-label="Rechercher une suggestion"
            className="pl-9"
          />
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtres de statut">
          {filters.map((entry) => (
            <button
              key={entry.key}
              type="button"
              aria-pressed={filter === entry.key}
              onClick={() => setFilter(entry.key)}
              className={`rounded-lg border px-3 py-1.5 text-[0.75rem] transition-colors duration-200 ${
                filter === entry.key
                  ? "border-brand/50 bg-brand/[0.1] text-brand-light"
                  : "border-ice/[0.1] bg-white/[0.02] text-ice/55 hover:border-ice/[0.2]"
              }`}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-brand/30 bg-brand/[0.06] px-5 py-4">
          <p className="text-[0.875rem] text-brand-light">{error}</p>
        </div>
      ) : null}

      {!items && !error ? <Spinner label="Lecture des suggestions…" /> : null}

      {items && visible.length === 0 ? (
        <EmptyState
          icon={searchTerm || filter !== "all" ? Inbox : Lightbulb}
          title={
            searchTerm || filter !== "all"
              ? "Aucune suggestion correspondante"
              : "Aucune suggestion pour le moment"
          }
          description="Les propositions de visiteurs arriveront ici — prêtes à être approuvées ou rejetées."
        />
      ) : null}

      {items && visible.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {visible.map((item) => {
            const meta = STATUS_META[(item.status as SuggestionStatus) in STATUS_META ? (item.status as SuggestionStatus) : "Pending"];
            const busy = busyId === item.id;
            return (
              <li key={item.id} className="panel flex flex-col gap-3 p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[0.9375rem] font-medium text-ice/90">{item.name}</p>
                      <span
                        className={`rounded-md border px-2 py-0.5 font-mono text-[0.5625rem] tracking-[0.14em] uppercase ${meta.className}`}
                      >
                        {meta.label}
                      </span>
                    </div>
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 inline-flex items-center gap-1.5 font-mono text-[0.6875rem] text-brand-light/90 hover:underline"
                      >
                        <ExternalLink className="size-3" strokeWidth={1.75} aria-hidden="true" />
                        {item.url.replace(/^https?:\/\/(www\.)?/, "")}
                      </a>
                    ) : null}
                    {item.description ? (
                      <p className="mt-2 max-w-[75ch] text-[0.8125rem] leading-[1.7] text-ice/60">
                        {item.description}
                      </p>
                    ) : null}
                    <p className="mt-2 font-mono text-[0.625rem] text-ice/35">
                      {formatDate(item.createdAtIso)}
                      {item.submittedBy ? ` · par ${item.submittedBy}` : ""}
                      {item.category ? ` · catégorie souhaitée : ${item.category}` : ""}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {item.status !== "Approved" ? (
                      <AdminButton
                        variant="primary"
                        icon={busy ? LoaderCircle : Check}
                        disabled={busy}
                        onClick={() => void changeStatus(item, "Approved")}
                      >
                        Approuver
                      </AdminButton>
                    ) : null}
                    {item.status !== "Rejected" ? (
                      <AdminButton
                        variant="secondary"
                        icon={X}
                        disabled={busy}
                        onClick={() => setPendingReject(item)}
                      >
                        Rejeter
                      </AdminButton>
                    ) : null}
                    <AdminButton
                      variant="danger"
                      icon={Trash2}
                      disabled={busy}
                      onClick={() => setPendingDelete(item)}
                      aria-label={`Supprimer la suggestion ${item.name}`}
                    >
                      Supprimer
                    </AdminButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        busy={confirmBusy}
        title="Supprimer cette suggestion ?"
        body={`« ${pendingDelete?.name ?? ""} » sera définitivement supprimée.\n\nCette action est irréversible.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />

      <ConfirmDialog
        open={Boolean(pendingReject)}
        busy={confirmBusy}
        title="Rejeter cette suggestion ?"
        body={`« ${pendingReject?.name ?? ""} » passera au statut Rejetée (l'entrée reste consultable et l'action reste reversible).`}
        confirmLabel="Rejeter"
        onCancel={() => setPendingReject(null)}
        onConfirm={() => void confirmReject()}
      />
    </div>
  );
}
