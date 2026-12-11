"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import type { DocumentData, QueryDocumentSnapshot } from "firebase/firestore";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Eye,
  FilePlus2,
  LoaderCircle,
  Pencil,
  Search,
  Trash2,
} from "lucide-react";
import {
  ADMIN_PAGE_SIZE,
  deleteResource,
  firestoreErrorMessage,
  listAdminResources,
  searchAdminResources,
  setResourcePublished,
  type AdminResource,
} from "@/lib/firebase/admin-data";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./Toast";
import {
  AdminButton,
  ChipBadge,
  EmptyState,
  PageHeader,
  Spinner,
  StatusBadge,
  TextInput,
} from "./ui";

/**
 * GESTION DES RESOURCES (§6, §12, §17) — tableau administratif dense
 * sur desktop, cartes tactiles sur mobile. Recherche par préfixe de
 * titre côté Firebase + filtre local ; pagination curseur 20/page
 * (une lecture par page, plan Spark).
 */

type StatusFilter = "all" | "published" | "draft" | "featured";

function formatDate(iso: string | null): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("fr-FR", { year: "numeric", month: "short", day: "numeric" });
}

export function ResourcesTable() {
  const toast = useToast();

  const [items, setItems] = useState<AdminResource[]>([]);
  const [searchResults, setSearchResults] = useState<AdminResource[] | null>(null);
  const [cursor, setCursor] = useState<QueryCursor | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [searching, setSearching] = useState(false);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const [pendingDelete, setPendingDelete] = useState<AdminResource | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  /* Toutes les écritures d'état ont lieu APRÈS le premier await —
     aucun setState synchrone dans le corps de l'effet (initialisation
     : `loading` démarre à true). */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const page = await listAdminResources();
        if (cancelled) return;
        setItems(page.items);
        setCursor(page.nextCursor);
        setHasMore(Boolean(page.nextCursor));
        setError(null);
      } catch (cause) {
        if (!cancelled) setError(firestoreErrorMessage(cause));
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  /* Recherche Firebase par préfixe de titre (§12) — annulée < 2
     caractères ; les résultats vivent dans un état séparé afin que la
     page courante reste intacte à la remise à blanc du champ. */
  useEffect(() => {
    const value = searchTerm.trim();
    if (value.length < 2) return;
    let cancelled = false;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      try {
        const results = await searchAdminResources(value);
        if (!cancelled) setSearchResults(results);
      } catch (cause) {
        if (!cancelled) toast.error(firestoreErrorMessage(cause));
      }
      if (!cancelled) setSearching(false);
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchTerm]);

  const loadMore = async () => {
    if (!cursor || loadingMore) return;
    setLoadingMore(true);
    try {
      const page = await listAdminResources(ADMIN_PAGE_SIZE, cursor);
      setItems((current) => [...current, ...page.items]);
      setCursor(page.nextCursor);
      setHasMore(Boolean(page.nextCursor));
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setLoadingMore(false);
  };

  const visible = useMemo(() => {
    const needle = searchTerm.trim().toLowerCase();
    const source = needle.length >= 2 ? (searchResults ?? []) : items;
    return source.filter((item) => {
      if (statusFilter === "published" && !item.published) return false;
      if (statusFilter === "draft" && item.published) return false;
      if (statusFilter === "featured" && !item.featured) return false;
      return true;
    });
  }, [items, searchResults, searchTerm, statusFilter]);

  /** Met à jour une ressource dans la page ET les résultats de recherche. */
  const patchItem = (id: string, patch: Partial<AdminResource>) => {
    setItems((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)),
    );
    setSearchResults((current) =>
      current
        ? current.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry))
        : current,
    );
  };

  const removeItem = (id: string) => {
    setItems((current) => current.filter((entry) => entry.id !== id));
    setSearchResults((current) =>
      current ? current.filter((entry) => entry.id !== id) : current,
    );
  };

  const togglePublished = async (item: AdminResource) => {
    setBusyId(item.id);
    try {
      await setResourcePublished(item.id, !item.published);
      patchItem(item.id, { published: !item.published });
      toast.success(
        item.published
          ? `Resource dépubliée — « ${item.title} » n'est plus visible sur le HUB.`
          : `Resource publiée — « ${item.title} » est visible sur le HUB.`,
      );
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setBusyId(null);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteResource(pendingDelete.id);
      removeItem(pendingDelete.id);
      toast.success(`Resource supprimée — « ${pendingDelete.title} ».`);
      setPendingDelete(null);
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setDeleting(false);
  };

  const filters: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "Toutes" },
    { key: "published", label: "Publiées" },
    { key: "draft", label: "Brouillons" },
    { key: "featured", label: "En vedette" },
  ];

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Contenu"
        title="Resources"
        description="Bibliothèque complète — publiées et brouillons. Chaque action est appliquée dans Firebase puis reflétée sur le site public."
        actions={
          <Link
            href="/admin/resources/new"
            className="inline-flex items-center gap-2 rounded-lg bg-brand px-3.5 py-2 text-[0.8125rem] font-medium text-white transition-colors hover:bg-brand-dark"
          >
            <FilePlus2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
            New Resource
          </Link>
        }
      />

      {/* Recherche + filtres */}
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
            placeholder="Rechercher par titre…"
            aria-label="Rechercher une ressource"
            className="pl-9"
          />
          {searching ? (
            <LoaderCircle
              className="absolute top-1/2 right-3 size-4 -translate-y-1/2 animate-spin text-ice/40"
              strokeWidth={2}
              aria-hidden="true"
            />
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filtres de statut">
          {filters.map((filter) => (
            <button
              key={filter.key}
              type="button"
              aria-pressed={statusFilter === filter.key}
              onClick={() => setStatusFilter(filter.key)}
              className={`rounded-lg border px-3 py-1.5 text-[0.75rem] transition-colors duration-200 ${
                statusFilter === filter.key
                  ? "border-brand/50 bg-brand/[0.1] text-brand-light"
                  : "border-ice/[0.1] bg-white/[0.02] text-ice/55 hover:border-ice/[0.2]"
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {error ? (
        <div className="rounded-xl border border-brand/30 bg-brand/[0.06] px-5 py-4">
          <p className="text-[0.875rem] leading-snug text-brand-light">{error}</p>
        </div>
      ) : null}

      {loading ? <Spinner label="Lecture des resources…" /> : null}

      {!loading && visible.length === 0 && !error ? (
        <EmptyState
          icon={BookOpen}
          title={searchTerm ? "Aucune ressource trouvée" : "Aucune resource pour le moment"}
          description={
            searchTerm
              ? "Essayez un autre titre ou réinitialisez la recherche."
              : "Créez la première ressource : elle apparaîtra sur le site dès sa publication."
          }
        />
      ) : null}

      {/* TABLEAU DESKTOP */}
      {!loading && visible.length > 0 ? (
        <>
          <div className="panel hidden overflow-x-auto lg:block">
            <table className="w-full min-w-[880px] border-collapse text-left">
              <thead>
                <tr className="border-b border-ice/[0.08]">
                  {["Titre", "Catégorie", "Type", "Prix", "Langues", "Statut", "Vedette", "Date", "Actions"].map(
                    (header) => (
                      <th
                        key={header}
                        scope="col"
                        className="px-4 py-3 font-mono text-[0.5625rem] tracking-[0.2em] text-ice/40 uppercase whitespace-nowrap"
                      >
                        {header}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-ice/[0.05] transition-colors last:border-0 hover:bg-white/[0.02]"
                  >
                    <td className="max-w-[220px] px-4 py-3">
                      <p className="truncate text-[0.8125rem] font-medium text-ice/90">
                        {item.title}
                      </p>
                      <p className="truncate font-mono text-[0.625rem] text-ice/35">
                        /{item.slug}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-[0.75rem] whitespace-nowrap text-ice/55">
                      {item.categoryName ?? "—"}
                    </td>
                    <td className="px-4 py-3 text-[0.75rem] whitespace-nowrap text-ice/55">
                      {item.type}
                    </td>
                    <td className="px-4 py-3 text-[0.75rem] whitespace-nowrap text-ice/55">
                      {item.pricing}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        {item.language.map((code) => (
                          <span
                            key={code}
                            className="rounded border border-ice/[0.1] px-1.5 py-0.5 font-mono text-[0.5625rem] text-ice/50 uppercase"
                          >
                            {code}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge published={item.published} />
                    </td>
                    <td className="px-4 py-3">
                      {item.featured ? (
                        <span className="font-mono text-[0.625rem] text-brand-light">VED.</span>
                      ) : (
                        <span className="font-mono text-[0.625rem] text-ice/25">—</span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-[0.75rem] whitespace-nowrap text-ice/45">
                      {formatDate(item.updatedAtIso ?? item.dateAdded)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1">
                        <IconAction
                          href={`/admin/resources/${item.id}/edit`}
                          label={`Modifier ${item.title}`}
                          icon={Pencil}
                        />
                        <IconActionButton
                          label={
                            item.published
                              ? `Dépublier ${item.title} (retirer du site)`
                              : `Publier ${item.title} (rendre visible)`
                          }
                          icon={busyId === item.id ? LoaderCircle : item.published ? Eye : ArrowUp}
                          spinning={busyId === item.id}
                          onClick={() => void togglePublished(item)}
                        />
                        <IconActionButton
                          label={`Supprimer ${item.title}`}
                          icon={Trash2}
                          danger
                          onClick={() => setPendingDelete(item)}
                        />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* CARTES MOBILE / TABLETTE (§17) */}
          <ul className="flex flex-col gap-3 lg:hidden">
            {visible.map((item) => (
              <li key={item.id} className="panel flex flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-[0.875rem] font-medium text-ice/90">
                      {item.title}
                    </p>
                    <p className="truncate font-mono text-[0.625rem] text-ice/35">
                      /{item.slug} · {formatDate(item.updatedAtIso ?? item.dateAdded)}
                    </p>
                  </div>
                  <StatusBadge published={item.published} />
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <ChipBadge>{item.categoryName ?? "—"}</ChipBadge>
                  <ChipBadge>{item.type}</ChipBadge>
                  <ChipBadge>{item.pricing}</ChipBadge>
                  {item.featured ? <ChipBadge>En vedette</ChipBadge> : null}
                  {item.language.map((code) => (
                    <ChipBadge key={code}>{code}</ChipBadge>
                  ))}
                </div>
                <div className="flex items-center gap-2 border-t border-ice/[0.06] pt-3">
                  <Link
                    href={`/admin/resources/${item.id}/edit`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3 py-1.5 text-[0.75rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
                  >
                    <Pencil className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Modifier
                  </Link>
                  <button
                    type="button"
                    onClick={() => void togglePublished(item)}
                    disabled={busyId === item.id}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-[0.75rem] font-medium transition-colors disabled:opacity-50 ${
                      item.published
                        ? "border border-ice/[0.12] bg-white/[0.03] text-ice/70"
                        : "bg-brand text-white hover:bg-brand-dark"
                    }`}
                  >
                    {busyId === item.id ? (
                      <LoaderCircle className="size-3.5 animate-spin" strokeWidth={2} aria-hidden="true" />
                    ) : item.published ? (
                      <ArrowDown className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    ) : (
                      <ArrowUp className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    )}
                    {item.published ? "Dépublier" : "Publier"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDelete(item)}
                    aria-label={`Supprimer ${item.title}`}
                    className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-brand/30 bg-brand/[0.06] px-3 py-1.5 text-[0.75rem] text-brand-light transition-colors hover:bg-brand/[0.12]"
                  >
                    <Trash2 className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
                    Supprimer
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {/* PAGINATION */}
          {hasMore && !searchTerm ? (
            <div className="flex justify-center pt-1">
              <AdminButton variant="secondary" onClick={() => void loadMore()} disabled={loadingMore}>
                {loadingMore ? (
                  <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
                ) : null}
                Charger plus ({ADMIN_PAGE_SIZE} par page)
              </AdminButton>
            </div>
          ) : null}
          <p className="text-center font-mono text-[0.5625rem] tracking-[0.2em] text-ice/25 uppercase">
            {visible.length} affichée{visible.length > 1 ? "s" : ""} · pagination Firebase
          </p>
        </>
      ) : null}

      {/* CONFIRMATION DE SUPPRESSION (§13) */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        busy={deleting}
        title="Supprimer cette ressource ?"
        body={`« ${pendingDelete?.title ?? ""} » sera définitivement supprimée de Firebase et du site public.\n\nCette action est irréversible.`}
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Petits boutons d'action du tableau                                  */
/* ------------------------------------------------------------------ */

type QueryCursor = QueryDocumentSnapshot<DocumentData>;

function IconAction({
  href,
  label,
  icon: Icon,
}: {
  href: string;
  label: string;
  icon: LucideIcon;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="grid size-8 place-items-center rounded-lg text-ice/55 transition-colors hover:bg-white/[0.05] hover:text-ice"
    >
      <Icon className="size-4" strokeWidth={1.75} aria-hidden="true" />
    </Link>
  );
}

function IconActionButton({
  label,
  icon: Icon,
  onClick,
  danger = false,
  spinning = false,
}: {
  label: string;
  icon: LucideIcon;
  onClick: () => void;
  danger?: boolean;
  spinning?: boolean;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={spinning}
      className={`grid size-8 place-items-center rounded-lg transition-colors disabled:opacity-50 ${
        danger
          ? "text-ice/55 hover:bg-brand/[0.1] hover:text-brand-light"
          : "text-ice/55 hover:bg-white/[0.05] hover:text-ice"
      }`}
    >
      <Icon
        className={`size-4 ${spinning ? "animate-spin" : ""}`}
        strokeWidth={1.75}
        aria-hidden="true"
      />
    </button>
  );
}
