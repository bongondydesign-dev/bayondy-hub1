"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  LoaderCircle,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Tags,
  Trash2,
  X,
} from "lucide-react";
import {
  categoryUsage,
  createCategory,
  deleteCategory,
  filterAdminCategories,
  firestoreErrorMessage,
  listAdminCategories,
  updateCategory,
  type AdminCategory,
} from "@/lib/firebase/admin-data";
import { importStarterCategories } from "@/lib/firebase/starter-catalog";
import { slugify } from "./SlugField";
import { ConfirmDialog } from "./ConfirmDialog";
import { useToast } from "./Toast";
import {
  AdminButton,
  ChipBadge,
  EmptyState,
  Field,
  PageHeader,
  Select,
  Spinner,
  TextInput,
  Toggle,
} from "./ui";

/**
 * GESTION DES CATÉGORIES (§10) — création, modification, réordre
 * (champ `order` échangé avec la voisine), activation/désactivation.
 *
 * SUPPRESSION PROTÉGÉE : avant tout retrait, deux requêtes count()
 * recensent les Resources et Projects qui utilisent la catégorie ;
 * l'avertissement affiche les comptes réels et exige une confirmation.
 */

const TYPE_OPTIONS = [
  { value: "Resource", label: "Resource" },
  { value: "Project", label: "Project" },
  { value: "Both", label: "Both — les deux" },
];

const ICON_OPTIONS = [
  { value: "", label: "— Icône par défaut —" },
  { value: "bot", label: "bot" },
  { value: "globe", label: "globe" },
  { value: "palette", label: "palette" },
  { value: "code", label: "code" },
  { value: "clapperboard", label: "clapperboard" },
  { value: "graduation-cap", label: "graduation-cap" },
  { value: "briefcase", label: "briefcase" },
  { value: "rocket", label: "rocket" },
  { value: "zap", label: "zap" },
  { value: "gamepad2", label: "gamepad2" },
  { value: "sparkles", label: "sparkles" },
  { value: "film", label: "film" },
  { value: "layers", label: "layers" },
  { value: "book-open", label: "book-open" },
];

interface Draft {
  id: string | null;
  name: string;
  slug: string;
  type: string;
  icon: string;
  order: number;
  published: boolean;
  htName: string;
  frName: string;
  enName: string;
}

function emptyDraft(nextOrder: number): Draft {
  return {
    id: null,
    name: "",
    slug: "",
    type: "Resource",
    icon: "",
    order: nextOrder,
    published: true,
    htName: "",
    frName: "",
    enName: "",
  };
}

function draftFrom(category: AdminCategory): Draft {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    type: category.type,
    icon: category.icon ?? "",
    order: category.order ?? 100,
    published: category.published,
    htName: category.locales?.ht?.name ?? "",
    frName: category.locales?.fr?.name ?? "",
    enName: category.locales?.en?.name ?? "",
  };
}

export function CategoriesManager() {
  const toast = useToast();
  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [draft, setDraft] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<AdminCategory | null>(null);
  const [usage, setUsage] = useState<{ resources: number; projects: number } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const load = useCallback(async () => {
    try {
      const docs = await listAdminCategories();
      setCategories(docs);
      setError(null);
    } catch (cause) {
      setError(firestoreErrorMessage(cause));
    }
  }, []);

  useEffect(() => {
    /* Chargement via callback temporisé : aucune écriture d'état
       synchrone dans le corps de l'effet. */
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const filtered = useMemo(
    () => (categories ? filterAdminCategories(categories, searchTerm) : []),
    [categories, searchTerm],
  );

  /* Unicité du slug vérifiée localement — la collection est chargée entière. */
  const slugConflict = useMemo(() => {
    if (!draft?.slug.trim()) return false;
    return (categories ?? []).some(
      (category) => category.slug === draft.slug.trim() && category.id !== draft.id,
    );
  }, [draft, categories]);

  const startCreate = () => {
    const nextOrder =
      ((categories ?? []).reduce((max, category) => Math.max(max, category.order ?? 0), 0) || 0) + 10;
    setDraft(emptyDraft(nextOrder));
  };

  const saveDraft = async () => {
    if (!draft || busy) return;
    if (!draft.name.trim() || !draft.slug.trim()) {
      toast.error("Le nom et le slug sont obligatoires.");
      return;
    }
    if (slugConflict) {
      toast.error("Ce slug de catégorie existe déjà — modifiez-le.");
      return;
    }
    setBusy(true);
    try {
      const payload = {
        name: draft.name.trim(),
        slug: draft.slug.trim(),
        description: null,
        icon: draft.icon || null,
        type: draft.type,
        order: draft.order,
        published: draft.published,
        locales: {
          ...(draft.htName.trim() ? { ht: { name: draft.htName.trim() } } : {}),
          ...(draft.frName.trim() ? { fr: { name: draft.frName.trim() } } : {}),
          ...(draft.enName.trim() ? { en: { name: draft.enName.trim() } } : {}),
        },
      };
      if (draft.id) {
        await updateCategory(draft.id, payload);
        toast.success(`Catégorie mise à jour — « ${payload.name} ».`);
      } else {
        await createCategory(payload);
        toast.success(`Catégorie créée — « ${payload.name} ».`);
      }
      setDraft(null);
      await load();
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setBusy(false);
  };

  const togglePublished = async (category: AdminCategory) => {
    try {
      await updateCategory(category.id, { published: !category.published });
      setCategories((current) =>
        (current ?? []).map((entry) =>
          entry.id === category.id ? { ...entry, published: !entry.published } : entry,
        ),
      );
      toast.success(
        category.published
          ? `Catégorie désactivée — « ${category.name} » n'est plus publique.`
          : `Catégorie activée — « ${category.name} » est publique.`,
      );
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
  };

  const swapOrder = async (category: AdminCategory, direction: "up" | "down") => {
    const list = [...(categories ?? [])];
    const index = list.findIndex((entry) => entry.id === category.id);
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    const neighbor = list[targetIndex];
    if (!neighbor) return;
    try {
      await Promise.all([
        updateCategory(category.id, { order: neighbor.order ?? (category.order ?? 0) + 1 }),
        updateCategory(neighbor.id, { order: category.order ?? (neighbor.order ?? 0) - 1 }),
      ]);
      await load();
      toast.success("Ordre des catégories mis à jour.");
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
  };

  /* §10 : la suppression commence TOUJOURS par le comptage d'usage. */
  const openDelete = async (category: AdminCategory) => {
    setPendingDelete(category);
    setUsage(null);
    try {
      setUsage(await categoryUsage(category.id));
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
      setPendingDelete(null);
    }
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteCategory(pendingDelete.id);
      toast.success(`Catégorie supprimée — « ${pendingDelete.name} ».`);
      setPendingDelete(null);
      setUsage(null);
      await load();
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setDeleting(false);
  };

  const handleSeedCategories = async () => {
    if (seeding) return;
    setSeeding(true);
    try {
      const count = await importStarterCategories();
      await load();
      toast.success(`${count} catégorie(s) BAYONDY initialisée(s) dans Firebase.`);
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setSeeding(false);
  };

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Contenu"
        title="Categories"
        description="Taxonomie des Resources et Projects — ordre d'affichage, activation, suppression protégée."
        actions={
          <AdminButton variant="primary" icon={Plus} onClick={startCreate}>
            New Category
          </AdminButton>
        }
      />

      {error ? (
        <div className="rounded-xl border border-brand/30 bg-brand/[0.06] px-5 py-4">
          <p className="text-[0.875rem] text-brand-light">{error}</p>
        </div>
      ) : null}

      {/* FORMULAIRE INLINE */}
      {draft ? (
        <section className="panel flex flex-col gap-5 border-brand/25 p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-[1rem] font-semibold text-ice/90">
              {draft.id ? "Modifier la catégorie" : "Nouvelle catégorie"}
            </h2>
            <AdminButton variant="ghost" icon={X} onClick={() => setDraft(null)}>
              Annuler
            </AdminButton>
          </div>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            <Field label="Name" required>
              <TextInput
                value={draft.name}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? {
                          ...current,
                          name: event.target.value,
                          slug: current.id ? current.slug : slugify(event.target.value),
                        }
                      : current,
                  )
                }
                placeholder="Ex. Design"
              />
            </Field>
            <Field label="Slug" required error={slugConflict ? "Ce slug existe déjà." : null} hint="Identifiant stable">
              <TextInput
                value={draft.slug}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, slug: slugify(event.target.value) } : current,
                  )
                }
                className="font-mono text-[0.8125rem]"
              />
            </Field>
            <Field label="Type">
              <Select
                value={draft.type}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, type: event.target.value } : current,
                  )
                }
                options={TYPE_OPTIONS}
              />
            </Field>
            <Field label="Icône" hint="Clé Lucide du système">
              <Select
                value={draft.icon}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, icon: event.target.value } : current,
                  )
                }
                options={ICON_OPTIONS}
              />
            </Field>
          </div>
          <div className="grid gap-5 md:grid-cols-3">
            <Field label="Nom — Créole (ht)" hint="Facultatif">
              <TextInput
                value={draft.htName}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, htName: event.target.value } : current,
                  )
                }
                placeholder="Nom en créole"
              />
            </Field>
            <Field label="Nom — Français (fr)" hint="Facultatif">
              <TextInput
                value={draft.frName}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, frName: event.target.value } : current,
                  )
                }
                placeholder="Nom en français"
              />
            </Field>
            <Field label="Nom — English (en)" hint="Facultatif">
              <TextInput
                value={draft.enName}
                onChange={(event) =>
                  setDraft((current) =>
                    current ? { ...current, enName: event.target.value } : current,
                  )
                }
                placeholder="Name in English"
              />
            </Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Ordre" hint="Plus petit = plus haut dans la liste">
              <TextInput
                type="number"
                value={String(draft.order)}
                onChange={(event) =>
                  setDraft((current) =>
                    current
                      ? { ...current, order: Number(event.target.value) || 0 }
                      : current,
                  )
                }
              />
            </Field>
            <Toggle
              checked={draft.published}
              onChange={(value) =>
                setDraft((current) => (current ? { ...current, published: value } : current))
              }
              label="Publique"
              description="Visible par le site public"
            />
          </div>
          <div className="flex items-center gap-2.5">
            <AdminButton variant="primary" icon={Check} onClick={() => void saveDraft()} disabled={busy}>
              {busy ? (
                <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
              ) : null}
              {draft.id ? "Enregistrer" : "Créer la catégorie"}
            </AdminButton>
          </div>
        </section>
      ) : null}

      {/* RECHERCHE (§12) */}
      <div className="relative w-full max-w-sm">
        <Search
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ice/35"
          strokeWidth={1.75}
          aria-hidden="true"
        />
        <TextInput
          value={searchTerm}
          onChange={(event) => setSearchTerm(event.target.value)}
          placeholder="Rechercher une catégorie…"
          aria-label="Rechercher une catégorie"
          className="pl-9"
        />
      </div>

      {!categories && !error ? <Spinner label="Lecture des catégories…" /> : null}

      {categories && filtered.length === 0 ? (
        <EmptyState
          icon={Tags}
          title={searchTerm ? "Aucune catégorie trouvée" : "Aucune catégorie"}
          description="Créez les catégories qui structurent Resources et Projects."
          action={
            !searchTerm && !draft ? (
              <AdminButton
                variant="secondary"
                icon={seeding ? LoaderCircle : Sparkles}
                disabled={seeding}
                onClick={() => void handleSeedCategories()}
              >
                {seeding ? "Initialisation…" : "Initialiser les 15 catégories BAYONDY"}
              </AdminButton>
            ) : undefined
          }
        />
      ) : null}

      {categories && filtered.length > 0 ? (
        <ul className="flex flex-col gap-2.5">
          {filtered.map((category, index) => (
            <li
              key={category.id}
              className="panel flex flex-col gap-3 p-4 md:flex-row md:items-center md:gap-5"
            >
              <div className="flex min-w-0 flex-1 items-center gap-3">
                <span className="font-mono text-[0.625rem] text-ice/30">
                  {String(category.order ?? "—").padStart(3, "0")}
                </span>
                <div className="min-w-0">
                  <p className="flex items-center gap-2 truncate text-[0.875rem] font-medium text-ice/90">
                    {category.name}
                    {category.published ? null : (
                      <span className="rounded-md border border-amber-400/25 bg-amber-400/[0.08] px-1.5 py-0.5 font-mono text-[0.5625rem] text-amber-300/90 uppercase">
                        inactive
                      </span>
                    )}
                  </p>
                  <p className="truncate font-mono text-[0.625rem] text-ice/35">
                    {category.id} · {category.slug}
                    {category.locales?.ht?.name ? ` · ht: ${category.locales.ht.name}` : ""}
                    {category.locales?.fr?.name ? ` · fr: ${category.locales.fr.name}` : ""}
                    {category.locales?.en?.name ? ` · en: ${category.locales.en.name}` : ""}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <ChipBadge>{category.type}</ChipBadge>
                {category.icon ? <ChipBadge>{category.icon}</ChipBadge> : null}
              </div>
              <div className="flex items-center gap-1 md:ml-auto">
                <button
                  type="button"
                  aria-label={`Monter ${category.name}`}
                  disabled={index === 0}
                  onClick={() => void swapOrder(category, "up")}
                  className="grid size-8 place-items-center rounded-lg text-ice/55 transition-colors hover:bg-white/[0.05] hover:text-ice disabled:opacity-25"
                >
                  <ArrowUp className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Descendre ${category.name}`}
                  disabled={index === filtered.length - 1}
                  onClick={() => void swapOrder(category, "down")}
                  className="grid size-8 place-items-center rounded-lg text-ice/55 transition-colors hover:bg-white/[0.05] hover:text-ice disabled:opacity-25"
                >
                  <ArrowDown className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={
                    category.published
                      ? `Désactiver ${category.name}`
                      : `Activer ${category.name}`
                  }
                  onClick={() => void togglePublished(category)}
                  className={`grid size-8 place-items-center rounded-lg transition-colors hover:bg-white/[0.05] ${
                    category.published ? "text-emerald-300/80" : "text-amber-300/80"
                  }`}
                >
                  {category.published ? (
                    <Check className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  ) : (
                    <X className="size-4" strokeWidth={1.75} aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  aria-label={`Modifier ${category.name}`}
                  onClick={() => setDraft(draftFrom(category))}
                  className="grid size-8 place-items-center rounded-lg text-ice/55 transition-colors hover:bg-white/[0.05] hover:text-ice"
                >
                  <Pencil className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label={`Supprimer ${category.name}`}
                  onClick={() => void openDelete(category)}
                  className="grid size-8 place-items-center rounded-lg text-ice/55 transition-colors hover:bg-brand/[0.1] hover:text-brand-light"
                >
                  <Trash2 className="size-4" strokeWidth={1.75} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {/* SUPPRESSION PROTÉGÉE (§10 + §13) */}
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        busy={deleting}
        title="Supprimer cette catégorie ?"
        body={
          usage
            ? `« ${pendingDelete?.name ?? ""} » est utilisée par :\n\n— ${usage.resources} resource(s)\n— ${usage.projects} projet(s)\n\nCes contenus garderont leur dernier nom de catégorie (copie locale) mais perdront le lien avec cette catégorie.\n\nCette action est irréversible.`
            : "Comptage des contenus associés…"
        }
        onCancel={() => {
          setPendingDelete(null);
          setUsage(null);
        }}
        onConfirm={() => void confirmDelete()}
      />
    </div>
  );
}
