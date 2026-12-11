"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Eye, LoaderCircle, Save, Send } from "lucide-react";
import { legacyProjectCategories } from "@/lib/content/legacy";
import {
  createProject,
  firestoreErrorMessage,
  listAdminCategories,
  slugExists,
  updateProject,
  type AdminCategory,
  type AdminProject,
  type ProjectPayload,
} from "@/lib/firebase/admin-data";
import { ImageUploadField } from "./ImageUploadField";
import { ProjectPreviewModal } from "./ProjectPreviewModal";
import { SlugField } from "./SlugField";
import { parseRichText, serializeRichText, RICH_TEXT_HELP } from "./rich-text";
import { Field, Select, Textarea, TextInput, Toggle, AdminButton } from "./ui";
import { useToast } from "./Toast";

/**
 * FORMULAIRE PROJECT (§9) — création et édition. Galerie en URLs ou
 * téléversements multiples ; textes ht/fr/en en onglets, comme les
 * resources ; toute donnée chargée est conservée à l'enregistrement.
 */

const STATUS_OPTIONS = [
  { value: "InProgress", label: "InProgress — En cours" },
  { value: "Completed", label: "Completed — Terminé" },
  { value: "Archived", label: "Archived — Archivé" },
];

const LOCALE_TABS: { key: "ht" | "fr" | "en"; label: string }[] = [
  { key: "ht", label: "Créole (ht)" },
  { key: "fr", label: "Français (fr)" },
  { key: "en", label: "English (en)" },
];

interface LocaleDraft {
  shortDescription: string;
  description: string;
}

function normalizeHttpUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

function isValidHttpUrl(value: string): boolean {
  return normalizeHttpUrl(value) !== null;
}

export function ProjectForm({
  mode,
  initial,
  projectId,
}: {
  mode: "create" | "edit";
  initial?: AdminProject | null;
  projectId?: string;
}) {
  const router = useRouter();
  const toast = useToast();

  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [description, setDescription] = useState(serializeRichText(initial?.description));
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [status, setStatus] = useState(initial?.status ?? "InProgress");
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.coverImageUrl ?? null);
  const [gallery, setGallery] = useState<{ url: string; alt: string }[]>(
    initial?.gallery ?? [],
  );
  const [projectUrl, setProjectUrl] = useState(initial?.projectUrl ?? "");
  const [githubUrl, setGithubUrl] = useState(initial?.githubUrl ?? "");
  const [technologiesText, setTechnologiesText] = useState(
    (initial?.technologies ?? []).join(", "),
  );
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [published, setPublished] = useState(initial?.published ?? false);
  const [localeDrafts, setLocaleDrafts] = useState<Record<"ht" | "fr" | "en", LocaleDraft>>({
    ht: { shortDescription: initial?.locales?.ht?.shortDescription ?? "", description: serializeRichText(initial?.locales?.ht?.description) },
    fr: { shortDescription: initial?.locales?.fr?.shortDescription ?? "", description: serializeRichText(initial?.locales?.fr?.description) },
    en: { shortDescription: initial?.locales?.en?.shortDescription ?? "", description: serializeRichText(initial?.locales?.en?.description) },
  });
  const [activeLocale, setActiveLocale] = useState<"ht" | "fr" | "en">("fr");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState<"draft" | "publish" | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    listAdminCategories()
      .then((docs) => {
        if (!cancelled) setCategories(docs);
      })
      .catch(() => {
        if (!cancelled) setCategories([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const usableCategories = useMemo(() => {
    const fromDb = (categories ?? []).filter(
      (category) => category.type === "Project" || category.type === "Both",
    );
    if (fromDb.length > 0) return fromDb;
    if (categories === null) return [];
    return [
      ...legacyProjectCategories("fr").map((cat, idx) => ({
        id: `cat_${cat.slug}`,
        name: cat.name,
        slug: cat.slug,
        description: null,
        icon: cat.icon,
        type: "Project",
        order: (idx + 1) * 10,
        published: true,
        updatedAtIso: null,
      })),
      {
        id: "cat_web",
        name: "Web",
        slug: "web",
        description: null,
        icon: "globe",
        type: "Both",
        order: 60,
        published: true,
        updatedAtIso: null,
      },
    ];
  }, [categories]);

  const categoryOptions = useMemo(() => {
    return [
      { value: "", label: usableCategories.length ? "— Choisir une catégorie —" : "— Chargement… —" },
      ...usableCategories.map((category) => ({ value: category.id, label: category.name })),
    ];
  }, [usableCategories]);

  const selectedCategory = useMemo(
    () => usableCategories.find((category) => category.id === categoryId) ?? null,
    [usableCategories, categoryId],
  );

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Le titre est obligatoire.";
    if (!slug.trim()) next.slug = "Le slug est obligatoire.";
    if (!shortDescription.trim()) next.shortDescription = "La description courte est obligatoire.";
    if (projectUrl.trim() && !isValidHttpUrl(projectUrl)) {
      next.projectUrl = "URL invalide — adresse http(s) complète attendue.";
    }
    if (githubUrl.trim() && !isValidHttpUrl(githubUrl)) {
      next.githubUrl = "URL GitHub invalide.";
    }
    if (coverImageUrl && !isValidHttpUrl(coverImageUrl)) {
      next.coverImageUrl = "URL d'image de couverture invalide.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildLocales = () => {
    const out: NonNullable<ProjectPayload["locales"]> = {};
    for (const locale of ["ht", "fr", "en"] as const) {
      const draft = localeDrafts[locale];
      if (!draft.shortDescription.trim() && !draft.description.trim()) continue;
      out[locale] = {
        shortDescription: draft.shortDescription.trim(),
        description: parseRichText(draft.description),
      };
    }
    return Object.keys(out).length > 0 ? out : undefined;
  };

  const buildPayload = (): ProjectPayload => ({
    title: title.trim(),
    slug: slug.trim(),
    shortDescription: shortDescription.trim(),
    description: parseRichText(description),
    categoryId: selectedCategory?.id ?? (categoryId || null),
    categorySlug: selectedCategory?.slug ?? (initial?.categorySlug ?? null),
    categoryName: selectedCategory?.name ?? (initial?.categoryName ?? null),
    status,
    coverImageUrl: coverImageUrl ? normalizeHttpUrl(coverImageUrl) : null,
    gallery: gallery
      .map((image) => ({
        url: normalizeHttpUrl(image.url) ?? "",
        alt: image.alt.trim(),
      }))
      .filter((image) => image.url !== ""),
    projectUrl: projectUrl.trim() ? normalizeHttpUrl(projectUrl) : null,
    githubUrl: githubUrl.trim() ? normalizeHttpUrl(githubUrl) : null,
    technologies: technologiesText
      .split(",")
      .map((tech) => tech.trim())
      .filter(Boolean),
    tags: tagsText
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
    featured,
    published,
    dateCreated: initial?.dateCreated ?? new Date().toISOString().slice(0, 10),
    locales: buildLocales(),
  });

  const submit = async (target: "draft" | "publish", event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    if (!validate()) {
      toast.error("Formulaire incomplet — corrigez les champs signalés.");
      return;
    }
    const publishedState = target === "publish" ? true : published;
    setBusy(target);
    try {
      const duplicate = await slugExists("projects", slug.trim(), projectId);
      if (duplicate) {
        setErrors((current) => ({
          ...current,
          slug: "Ce slug existe déjà — choisissez un autre slug.",
        }));
        toast.error("Ce slug est déjà utilisé par un autre projet.");
        setBusy(null);
        return;
      }
      const payload = { ...buildPayload(), published: publishedState };
      if (mode === "create") {
        await createProject(payload);
        toast.success(
          publishedState
            ? `Projet créé et publié — « ${payload.title} » est visible sur le HUB.`
            : `Projet créé en brouillon — « ${payload.title} ».`,
        );
      } else {
        await updateProject(projectId!, payload);
        toast.success(
          publishedState
            ? "Projet mis à jour — publié sur le HUB."
            : "Projet mis à jour — enregistré en brouillon.",
        );
      }
      router.push("/admin/projects");
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setBusy(null);
  };

  return (
    <form onSubmit={(event) => void submit("draft", event)} className="flex flex-col gap-7">
      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Identité
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title" required error={errors.title}>
            <TextInput
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex. BAYONDY AKADEMI"
              disabled={busy !== null}
            />
          </Field>
          <SlugField
            kind="projects"
            title={title}
            value={slug}
            onChange={setSlug}
            excludeId={projectId}
            error={errors.slug}
          />
        </div>
        <Field label="Short description" required error={errors.shortDescription}>
          <Textarea
            rows={2}
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            placeholder="Ce qu'est le projet, en une phrase."
            disabled={busy !== null}
          />
        </Field>
        <Field label="Description" hint={RICH_TEXT_HELP}>
          <Textarea
            rows={6}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={"Présentation du projet.\n\n- Rôle dans l'écosystème\n- Technologies"}
            disabled={busy !== null}
          />
        </Field>
      </section>

      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Classement et statut
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Category">
            <Select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              options={categoryOptions}
              disabled={busy !== null || !categories}
            />
          </Field>
          <Field label="Status">
            <Select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              options={STATUS_OPTIONS}
              disabled={busy !== null}
            />
          </Field>
        </div>
      </section>

      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Images et liens
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <ImageUploadField
            label="Cover image"
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            folder="projects"
            error={errors.coverImageUrl}
            hint="Visuel principal — 16:9 conseillé"
          />
          <div className="flex flex-col gap-5">
            <Field label="Project URL" error={errors.projectUrl} hint="Site ou app du projet">
              <TextInput
                type="url"
                value={projectUrl}
                onChange={(event) => setProjectUrl(event.target.value)}
                placeholder="https://bayondy.vercel.app"
                disabled={busy !== null}
              />
            </Field>
            <Field label="GitHub URL" error={errors.githubUrl}>
              <TextInput
                type="url"
                value={githubUrl}
                onChange={(event) => setGithubUrl(event.target.value)}
                placeholder="https://github.com/bayondy/…"
                disabled={busy !== null}
              />
            </Field>
          </div>
        </div>

        {/* GALERIE */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="font-mono text-[0.625rem] tracking-[0.2em] text-ice/55 uppercase">
              Galerie ({gallery.length})
            </span>
            <button
              type="button"
              onClick={() => setGallery((current) => [...current, { url: "", alt: "" }])}
              disabled={busy !== null}
              className="rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3 py-1.5 text-[0.75rem] text-ice/80 transition-colors hover:border-ice/[0.22] disabled:opacity-50"
            >
              + Ajouter une image
            </button>
          </div>
          {gallery.length === 0 ? (
            <p className="text-[0.75rem] text-ice/35">Aucune image de galerie.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {gallery.map((image, index) => (
                <li key={index} className="rounded-xl border border-ice/[0.08] bg-white/[0.02] p-4">
                  <ImageUploadField
                    label={`Image ${index + 1}`}
                    value={image.url || null}
                    onChange={(url) =>
                      setGallery((current) =>
                        current.map((entry, entryIndex) =>
                          entryIndex === index
                            ? { url: url ?? "", alt: entry.alt || `Visuel ${index + 1}` }
                            : entry,
                        ),
                      )
                    }
                    folder="projects"
                    compact
                  />
                  <div className="mt-3 flex items-center gap-2">
                    <TextInput
                      value={image.alt}
                      onChange={(event) =>
                        setGallery((current) =>
                          current.map((entry, entryIndex) =>
                            entryIndex === index
                              ? { ...entry, alt: event.target.value }
                              : entry,
                          ),
                        )
                      }
                      placeholder="Texte alternatif (accessibilité)"
                      className="flex-1 text-[0.8125rem]"
                      disabled={busy !== null}
                    />
                    <AdminButton
                      type="button"
                      variant="danger"
                      onClick={() =>
                        setGallery((current) => current.filter((_, i) => i !== index))
                      }
                      disabled={busy !== null}
                    >
                      Retirer
                    </AdminButton>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </section>

      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Détails
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Technologies" hint="Séparées par des virgules">
            <TextInput
              value={technologiesText}
              onChange={(event) => setTechnologiesText(event.target.value)}
              placeholder="Next.js, Tailwind CSS, Firebase"
              disabled={busy !== null}
            />
          </Field>
          <Field label="Tags" hint="Séparés par des virgules">
            <TextInput
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="portail, écosystème"
              disabled={busy !== null}
            />
          </Field>
        </div>

        {/* TRILINGUISME */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1" role="tablist" aria-label="Langues éditoriales">
          {LOCALE_TABS.map((tab) => {
            const draft = localeDrafts[tab.key];
            const filled = Boolean(draft.shortDescription.trim() || draft.description.trim());
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={activeLocale === tab.key}
                onClick={() => setActiveLocale(tab.key)}
                className={`rounded-lg border px-3 py-1.5 text-[0.75rem] transition-colors duration-200 ${
                  activeLocale === tab.key
                    ? "border-brand/50 bg-brand/[0.1] text-brand-light"
                    : filled
                      ? "border-ice/[0.14] bg-white/[0.03] text-ice/70"
                      : "border-ice/[0.08] text-ice/35 hover:border-ice/[0.2]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
        <p className="text-[0.75rem] leading-snug text-ice/40">
          Facultatif : un onglet vide retombe sur les champs racine.
        </p>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label={`Short description — ${LOCALE_TABS.find((tab) => tab.key === activeLocale)?.label}`}>
            <Textarea
              rows={2}
              value={localeDrafts[activeLocale].shortDescription}
              onChange={(event) =>
                setLocaleDrafts((current) => ({
                  ...current,
                  [activeLocale]: { ...current[activeLocale], shortDescription: event.target.value },
                }))
              }
              disabled={busy !== null}
            />
          </Field>
          <Field label={`Description — ${LOCALE_TABS.find((tab) => tab.key === activeLocale)?.label}`} hint={RICH_TEXT_HELP}>
            <Textarea
              rows={4}
              value={localeDrafts[activeLocale].description}
              onChange={(event) =>
                setLocaleDrafts((current) => ({
                  ...current,
                  [activeLocale]: { ...current[activeLocale], description: event.target.value },
                }))
              }
              disabled={busy !== null}
            />
          </Field>
        </div>
      </section>

      <section className="panel flex flex-col gap-4 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Publication
        </h2>
        <div className="grid gap-3 md:grid-cols-2">
          <Toggle
            checked={published}
            onChange={setPublished}
            label="Published"
            description="Visible publiquement sur BAYONDY HUB"
            accent
            disabled={busy !== null}
          />
          <Toggle
            checked={featured}
            onChange={setFeatured}
            label="Featured"
            description="Projet en vedette en tête de page"
            disabled={busy !== null}
          />
        </div>
      </section>

      <div className="sticky bottom-4 z-30 flex flex-wrap items-center gap-2.5 rounded-xl border border-ice/[0.1] bg-[#0b0d13]/95 px-4 py-3 backdrop-blur">
        <AdminButton
          type="button"
          variant="primary"
          icon={Send}
          onClick={() => void submit("publish")}
          disabled={busy !== null}
        >
          {busy === "publish" ? (
            <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
          ) : null}
          {published ? "Save & Publish" : "Publish"}
        </AdminButton>
        <AdminButton type="submit" variant="secondary" icon={Save} disabled={busy !== null}>
          {busy === "draft" ? (
            <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
          ) : null}
          Save Draft
        </AdminButton>
        <AdminButton
          type="button"
          variant="ghost"
          icon={Eye}
          onClick={() => setPreviewOpen(true)}
          disabled={busy !== null}
        >
          Aperçu
        </AdminButton>
      </div>

      <ProjectPreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={{
          title: title.trim() || "Sans titre",
          shortDescription: shortDescription.trim(),
          description: parseRichText(description),
          coverImageUrl,
          categoryName: selectedCategory?.name ?? "Sans catégorie",
          status,
          technologies: technologiesText
            .split(",")
            .map((tech) => tech.trim())
            .filter(Boolean),
          tags: tagsText
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          published,
        }}
      />
    </form>
  );
}
