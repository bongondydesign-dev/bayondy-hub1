"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  LoaderCircle,
  Save,
  Send,
} from "lucide-react";
import type { Locale } from "@/lib/i18n";
import { legacyResourceCategories } from "@/lib/content/legacy";
import {
  createResource,
  firestoreErrorMessage,
  listAdminCategories,
  slugExists,
  updateResource,
  type AdminCategory,
  type AdminLocalizedText,
  type AdminResource,
  type RichTextBlock,
  type ResourcePayload,
} from "@/lib/firebase/admin-data";
import { ImageUploadField } from "./ImageUploadField";
import { SlugField } from "./SlugField";
import { parseRichText, serializeRichText, RICH_TEXT_HELP } from "./rich-text";
import { Field, Select, Textarea, TextInput, Toggle, AdminButton } from "./ui";
import { ResourcePreviewModal } from "./ResourcePreviewModal";
import { useToast } from "./Toast";

/**
 * FORMULAIRE RESOURCE (§7-§8) — création et édition, un seul gabarit.
 *
 * Les textes éditoriaux existent en trois langues du HUB (ht / fr / en)
 * : chaque langue a son onglet ; un onglet vide retombe sur les champs
 * racine à l'affichage. Toute donnée chargée est conservée telle quelle
 * à l'enregistrement — aucune perte en édition (§8).
 */

const TYPE_OPTIONS = [
  { value: "Tool", label: "Tool — Outil" },
  { value: "Website", label: "Website — Site" },
  { value: "Course", label: "Course — Cours" },
  { value: "Ebook", label: "Ebook" },
  { value: "Template", label: "Template — Modèle" },
  { value: "Software", label: "Software — Logiciel" },
  { value: "Article", label: "Article" },
  { value: "Kit", label: "Kit" },
  { value: "Other", label: "Other — Autre" },
];

const LEVEL_OPTIONS = [
  { value: "Beginner", label: "Beginner — Débutant" },
  { value: "Intermediate", label: "Intermediate — Intermédiaire" },
  { value: "Advanced", label: "Advanced — Avancé" },
  { value: "AllLevels", label: "AllLevels — Tous niveaux" },
];

const PRICING_OPTIONS = [
  { value: "Free", label: "Free — Gratuit" },
  { value: "Freemium", label: "Freemium" },
  { value: "FreeWithRegistration", label: "FreeWithRegistration — Gratuit sur inscription" },
  { value: "Paid", label: "Paid — Payant" },
];

const LANGUAGE_OPTIONS = [
  { value: "ht", label: "Créole (ht)" },
  { value: "fr", label: "Français (fr)" },
  { value: "en", label: "English (en)" },
  { value: "other", label: "Autre langue" },
];

const LOCALE_TABS: { key: Locale; label: string }[] = [
  { key: "ht", label: "Créole (ht)" },
  { key: "fr", label: "Français (fr)" },
  { key: "en", label: "English (en)" },
];

interface LocaleDraft {
  shortDescription: string;
  description: string;
  features: string;
  why: string;
}

const EMPTY_LOCALE: LocaleDraft = {
  shortDescription: "",
  description: "",
  features: "",
  why: "",
};

function localeDraftFromDoc(doc: AdminResource, locale: Locale): LocaleDraft {
  const entry = doc.locales?.[locale];
  if (!entry) return { ...EMPTY_LOCALE };
  return {
    shortDescription: entry.shortDescription ?? "",
    description: serializeRichText(entry.description),
    features: (entry.features ?? []).join("\n"),
    why: entry.whyRecommended ?? "",
  };
}

function isLocaleEmpty(draft: LocaleDraft): boolean {
  return (
    !draft.shortDescription.trim() &&
    !draft.description.trim() &&
    !draft.features.trim() &&
    !draft.why.trim()
  );
}

function buildLocales(
  drafts: Record<Locale, LocaleDraft>,
): Partial<Record<Locale, AdminLocalizedText>> | undefined {
  const out: Partial<Record<Locale, AdminLocalizedText>> = {};
  for (const locale of ["ht", "fr", "en"] as const) {
    const draft = drafts[locale];
    if (isLocaleEmpty(draft)) continue;
    out[locale] = {
      shortDescription: draft.shortDescription.trim(),
      description: parseRichText(draft.description),
      features: draft.features
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
      whyRecommended: draft.why.trim(),
    };
  }
  return Object.keys(out).length > 0 ? out : undefined;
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

export function ResourceForm({
  mode,
  initial,
  resourceId,
}: {
  mode: "create" | "edit";
  initial?: AdminResource | null;
  resourceId?: string;
}) {
  const router = useRouter();
  const toast = useToast();

  const [categories, setCategories] = useState<AdminCategory[] | null>(null);
  const [title, setTitle] = useState(initial?.title ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [description, setDescription] = useState(
    serializeRichText(initial?.description),
  );
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? "");
  const [type, setType] = useState(initial?.type ?? "Tool");
  const [level, setLevel] = useState(initial?.level ?? "AllLevels");
  const [pricing, setPricing] = useState(initial?.pricing ?? "Free");
  const [languages, setLanguages] = useState<string[]>(
    initial?.language?.length ? initial.language : ["fr"],
  );
  const [officialUrl, setOfficialUrl] = useState(initial?.officialUrl ?? "");
  const [logoUrl, setLogoUrl] = useState(initial?.logoUrl ?? null);
  const [coverImageUrl, setCoverImageUrl] = useState(initial?.coverImageUrl ?? null);
  const [tagsText, setTagsText] = useState((initial?.tags ?? []).join(", "));
  const [featuresText, setFeaturesText] = useState((initial?.features ?? []).join("\n"));
  const [whyRecommended, setWhyRecommended] = useState(initial?.whyRecommended ?? "");
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [recommended, setRecommended] = useState(initial?.recommended ?? false);
  const [popular, setPopular] = useState(initial?.popular ?? false);
  const [published, setPublished] = useState(initial?.published ?? false);
  const [localeDrafts, setLocaleDrafts] = useState<Record<Locale, LocaleDraft>>({
    ht: initial ? localeDraftFromDoc(initial, "ht") : { ...EMPTY_LOCALE },
    fr: initial ? localeDraftFromDoc(initial, "fr") : { ...EMPTY_LOCALE },
    en: initial ? localeDraftFromDoc(initial, "en") : { ...EMPTY_LOCALE },
  });
  const [activeLocale, setActiveLocale] = useState<Locale>("fr");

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
      (category) => category.type === "Resource" || category.type === "Both",
    );
    if (fromDb.length > 0) return fromDb;
    if (categories === null) return [];
    return legacyResourceCategories("fr").map((cat, idx) => ({
      id: `cat_${cat.slug}`,
      name: cat.name,
      slug: cat.slug,
      description: null,
      icon: cat.icon,
      type: "Resource",
      order: (idx + 1) * 10,
      published: true,
      updatedAtIso: null,
    }));
  }, [categories]);

  const usingFallbackCategories =
    categories !== null &&
    categories.filter((c) => c.type === "Resource" || c.type === "Both").length === 0;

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

  const validate = (target: "draft" | "publish"): boolean => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Le titre est obligatoire.";
    if (!slug.trim()) next.slug = "Le slug est obligatoire.";
    if (!shortDescription.trim())
      next.shortDescription = "La description courte est obligatoire.";
    if (!officialUrl.trim()) {
      next.officialUrl = "L'URL officielle est obligatoire.";
    } else if (!isValidHttpUrl(officialUrl)) {
      next.officialUrl = "URL invalide — utilisez une adresse http(s) complète.";
    }
    if (logoUrl && !isValidHttpUrl(logoUrl)) {
      next.logoUrl = "URL de logo invalide.";
    }
    if (coverImageUrl && !isValidHttpUrl(coverImageUrl)) {
      next.coverImageUrl = "URL d'image invalide.";
    }
    if (target === "publish" && !categoryId) {
      next.categoryId = "Choisissez une catégorie avant publication.";
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = (): ResourcePayload => ({
    title: title.trim(),
    slug: slug.trim(),
    shortDescription: shortDescription.trim(),
    description: parseRichText(description),
    categoryId: selectedCategory?.id ?? (categoryId || null),
    categorySlug: selectedCategory?.slug ?? (initial?.categorySlug ?? null),
    categoryName: selectedCategory?.name ?? (initial?.categoryName ?? null),
    type,
    level,
    pricing,
    language: languages,
    officialUrl: normalizeHttpUrl(officialUrl) ?? officialUrl.trim(),
    logoUrl: logoUrl ? normalizeHttpUrl(logoUrl) : null,
    coverImageUrl: coverImageUrl ? normalizeHttpUrl(coverImageUrl) : null,
    tags: tagsText
      .split(",")
      .map((tag) => tag.trim().toLowerCase())
      .filter(Boolean),
    features: featuresText
      .split("\n")
      .map((line) => line.trim())
      .filter(Boolean),
    whyRecommended: whyRecommended.trim(),
    featured,
    recommended,
    popular,
    published,
    dateAdded: initial?.dateAdded ?? new Date().toISOString().slice(0, 10),
    locales: buildLocales(localeDrafts),
  });

  const submit = async (target: "draft" | "publish", event?: FormEvent) => {
    event?.preventDefault();
    if (busy) return;
    if (!validate(target)) {
      toast.error("Formulaire incomplet — corrigez les champs signalés.");
      return;
    }
    const publishedState = target === "publish" ? true : published;
    setBusy(target);
    try {
      const duplicate = await slugExists("resources", slug.trim(), resourceId);
      if (duplicate) {
        setErrors((current) => ({
          ...current,
          slug: "Ce slug existe déjà — choisissez un autre slug.",
        }));
        toast.error("Ce slug est déjà utilisé par une autre resource.");
        setBusy(null);
        return;
      }
      const payload = { ...buildPayload(), published: publishedState };
      if (mode === "create") {
        const id = await createResource(payload);
        toast.success(
          publishedState
            ? `Resource créée et publiée — « ${payload.title} » est visible sur le HUB.`
            : `Resource créée en brouillon — « ${payload.title} ».`,
        );
        router.push(`/admin/resources`);
        void id;
        return;
      }
      await updateResource(resourceId!, payload);
      toast.success(
        publishedState
          ? `Resource mise à jour — publiée sur le HUB.`
          : "Resource mise à jour — enregistrée en brouillon.",
      );
      router.push(`/admin/resources`);
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setBusy(null);
  };

  return (
    <form onSubmit={(event) => void submit("draft", event)} className="flex flex-col gap-7">
      {/* IDENTITÉ */}
      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Identité
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Title" required error={errors.title}>
            <TextInput
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Ex. ChatGPT"
              disabled={busy !== null}
            />
          </Field>
          <SlugField
            kind="resources"
            title={title}
            value={slug}
            onChange={setSlug}
            excludeId={resourceId}
            error={errors.slug}
          />
        </div>
        <Field
          label="Short description"
          required
          error={errors.shortDescription}
          hint="Carte + référencement — 1 à 2 phrases"
        >
          <Textarea
            rows={2}
            value={shortDescription}
            onChange={(event) => setShortDescription(event.target.value)}
            placeholder="Ce que fait la ressource, en une phrase claire."
            disabled={busy !== null}
          />
        </Field>
        <Field label="Description" hint={RICH_TEXT_HELP}>
          <Textarea
            rows={6}
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder={"Premier paragraphe.\n\n### À retenir\n\n- Point clé un\n- Point clé deux"}
            disabled={busy !== null}
          />
        </Field>
      </section>

      {/* CLASSEMENT */}
      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Classement
        </h2>
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          <Field label="Category" required error={errors.categoryId}>
            <Select
              value={categoryId}
              onChange={(event) => setCategoryId(event.target.value)}
              options={categoryOptions}
              disabled={busy !== null || !categories}
            />
          </Field>
          <Field label="Type">
            <Select
              value={type}
              onChange={(event) => setType(event.target.value)}
              options={TYPE_OPTIONS}
              disabled={busy !== null}
            />
          </Field>
          <Field label="Level">
            <Select
              value={level}
              onChange={(event) => setLevel(event.target.value)}
              options={LEVEL_OPTIONS}
              disabled={busy !== null}
            />
          </Field>
          <Field label="Pricing">
            <Select
              value={pricing}
              onChange={(event) => setPricing(event.target.value)}
              options={PRICING_OPTIONS}
              disabled={busy !== null}
            />
          </Field>
        </div>

        <Field label="Language" hint="Langues d'usage de la ressource elle-même">
          <div className="flex flex-wrap gap-2">
            {LANGUAGE_OPTIONS.map((option) => {
              const active = languages.includes(option.value);
              return (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={active}
                  disabled={busy !== null}
                  onClick={() =>
                    setLanguages((current) =>
                      active
                        ? current.filter((value) => value !== option.value)
                        : [...current, option.value],
                    )
                  }
                  className={`rounded-lg border px-3 py-1.5 text-[0.75rem] transition-colors duration-200 ${
                    active
                      ? "border-brand/50 bg-brand/[0.1] text-brand-light"
                      : "border-ice/[0.12] bg-white/[0.02] text-ice/55 hover:border-ice/[0.25]"
                  }`}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
        </Field>
      </section>

      {/* LIEN & IMAGES */}
      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Lien et images
        </h2>
        <Field
          label="Official URL"
          required
          error={errors.officialUrl}
          hint="Seule destination du bouton public — jamais d'URL inventée"
        >
          <TextInput
            type="url"
            value={officialUrl}
            onChange={(event) => setOfficialUrl(event.target.value)}
            placeholder="https://exemple.com"
            disabled={busy !== null}
          />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <ImageUploadField
            label="Logo"
            value={logoUrl}
            onChange={setLogoUrl}
            folder="resources"
            error={errors.logoUrl}
            compact
            hint="Facultatif — tuile carrée"
          />
          <ImageUploadField
            label="Cover image"
            value={coverImageUrl}
            onChange={setCoverImageUrl}
            folder="resources"
            error={errors.coverImageUrl}
            hint="Facultative — 16:9 conseillé"
          />
        </div>
        {usingFallbackCategories ? (
          <p className="text-[0.75rem] leading-snug text-ice/40">
            Catégories par défaut affichées en attendant votre liste personnalisée dans{" "}
            <Link href="/admin/categories" className="text-brand-light hover:underline">
              Categories
            </Link>
            .
          </p>
        ) : null}
      </section>

      {/* RECOMMANDATION BAYONDY */}
      <section className="panel flex flex-col gap-5 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Recommandation BAYONDY
        </h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Tags" hint="Séparés par des virgules — multilingues">
            <TextInput
              value={tagsText}
              onChange={(event) => setTagsText(event.target.value)}
              placeholder="design, vidéo, montage"
              disabled={busy !== null}
            />
          </Field>
          <Field label="Features" hint="Une fonctionnalité par ligne">
            <Textarea
              rows={3}
              value={featuresText}
              onChange={(event) => setFeaturesText(event.target.value)}
              placeholder={"Montage multipiste\nÉtalonnage professionnel"}
              disabled={busy !== null}
            />
          </Field>
        </div>
        <Field label="Why BAYONDY recommends it">
          <Textarea
            rows={3}
            value={whyRecommended}
            onChange={(event) => setWhyRecommended(event.target.value)}
            placeholder="Pourquoi cette ressource mérite la confiance des visiteurs."
            disabled={busy !== null}
          />
        </Field>
      </section>

      {/* TRILINGUISME */}
      <section className="panel flex flex-col gap-5 p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
            Textes par langue du HUB
          </h2>
          <div className="flex gap-1.5" role="tablist" aria-label="Langues éditoriales">
            {LOCALE_TABS.map((tab) => {
              const filled = !isLocaleEmpty(localeDrafts[tab.key]);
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
                        : "border-ice/[0.08] bg-transparent text-ice/35 hover:border-ice/[0.2]"
                  }`}
                >
                  {tab.label}
                  {filled && activeLocale !== tab.key ? (
                    <span
                      aria-hidden="true"
                      className="ml-1.5 inline-block size-1.5 rounded-full bg-brand/70 align-middle"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
        <p className="text-[0.75rem] leading-snug text-ice/40">
          Facultatif : un onglet vide retombe sur les champs racine.
          {initial?.locales ? " Les textes existants sont conservés à l'enregistrement." : null}
        </p>
        <div className="flex flex-col gap-5">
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
              rows={5}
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
          <div className="grid gap-5 md:grid-cols-2">
            <Field label={`Features — ${LOCALE_TABS.find((tab) => tab.key === activeLocale)?.label}`} hint="Une par ligne">
              <Textarea
                rows={3}
                value={localeDrafts[activeLocale].features}
                onChange={(event) =>
                  setLocaleDrafts((current) => ({
                    ...current,
                    [activeLocale]: { ...current[activeLocale], features: event.target.value },
                  }))
                }
                disabled={busy !== null}
              />
            </Field>
            <Field label={`Why recommended — ${LOCALE_TABS.find((tab) => tab.key === activeLocale)?.label}`}>
              <Textarea
                rows={3}
                value={localeDrafts[activeLocale].why}
                onChange={(event) =>
                  setLocaleDrafts((current) => ({
                    ...current,
                    [activeLocale]: { ...current[activeLocale], why: event.target.value },
                  }))
                }
                disabled={busy !== null}
              />
            </Field>
          </div>
        </div>
      </section>

      {/* PUBLICATION */}
      <section className="panel flex flex-col gap-4 p-6">
        <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
          Publication et mise en avant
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
            description="Grande carte en tête de la bibliothèque"
            disabled={busy !== null}
          />
          <Toggle
            checked={recommended}
            onChange={setRecommended}
            label="Recommended"
            description="Badge « Recommandé » sur la carte"
            disabled={busy !== null}
          />
          <Toggle
            checked={popular}
            onChange={setPopular}
            label="Les plus utiles"
            description="Sélection « ressources les plus utiles »"
            disabled={busy !== null}
          />
        </div>
      </section>

      {/* ACTIONS */}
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
        <AdminButton
          type="submit"
          variant="secondary"
          icon={Save}
          disabled={busy !== null}
        >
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
        <p className="ml-auto hidden font-mono text-[0.625rem] text-ice/30 md:block">
          {published ? "Enregistrer conserve l'état publié" : "Brouillon invisible du public"}
        </p>
      </div>

      <ResourcePreviewModal
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        data={{
          title: title.trim() || "Sans titre",
          shortDescription: shortDescription.trim(),
          description: parseRichText(description),
          features: featuresText
            .split("\n")
            .map((line) => line.trim())
            .filter(Boolean),
          why: whyRecommended.trim(),
          tags: tagsText
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean),
          logoUrl,
          coverImageUrl,
          categoryName: selectedCategory?.name ?? "Sans catégorie",
          pricing,
          level,
          published,
        }}
      />
    </form>
  );
}

/** Blocs de texte riche → type du formulaire d'aperçu. */
export type { RichTextBlock };
