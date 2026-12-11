"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Check, Database, LoaderCircle, Save, ShieldCheck } from "lucide-react";
import {
  fetchSiteSettings,
  firestoreErrorMessage,
  saveSiteSettings,
  type SiteSettings,
} from "@/lib/firebase/admin-data";
import { isFirebaseStorageConfigured } from "@/lib/firebase/storage";
import { useAdminAuth } from "@/components/admin/AdminAuth";
import { useToast } from "@/components/admin/Toast";
import { Field, PageHeader, Select, Spinner, TextInput, AdminButton } from "@/components/admin/ui";

/**
 * SETTINGS (§5) — réglages publics du site (document settings/site),
 * état de la configuration Firebase et informations de session admin.
 * Aucune statistique inventée : seules les valeurs réellement lues
 * dans Firebase sont affichées.
 */

const LOCALE_OPTIONS = [
  { value: "ht", label: "Créole (ht) — langue par défaut" },
  { value: "fr", label: "Français (fr)" },
  { value: "en", label: "English (en)" },
];

export default function AdminSettingsPage() {
  const toast = useToast();
  const { user } = useAdminAuth();

  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [siteName, setSiteName] = useState("");
  const [defaultLocale, setDefaultLocale] = useState("ht");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);

  const load = useCallback(async (): Promise<void> => {
    try {
      const data = await fetchSiteSettings();
      setSettings(data);
      setSiteName(data?.siteName ?? "BAYONDY HUB");
      setDefaultLocale(data?.defaultLocale ?? "ht");
      setLoadError(null);
    } catch (cause) {
      setLoadError(firestoreErrorMessage(cause));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    /* Chargement via callback temporisé : aucune écriture d'état
       synchrone dans le corps de l'effet. */
    const timer = window.setTimeout(() => void load(), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (!siteName.trim()) {
      toast.error("Le nom du site est obligatoire.");
      return;
    }
    setSaving(true);
    try {
      const payload: SiteSettings = {
        siteName: siteName.trim(),
        defaultLocale,
        locales: settings?.locales?.length ? settings.locales : ["ht", "fr", "en"],
      };
      await saveSiteSettings(payload);
      toast.success("Réglages enregistrés dans Firebase.");
    } catch (cause) {
      toast.error(firestoreErrorMessage(cause));
    }
    setSaving(false);
  };

  const storageReady = isFirebaseStorageConfigured();

  return (
    <div className="flex flex-col gap-7">
      <PageHeader
        eyebrow="Système"
        title="Settings"
        description="Réglages du site stockés dans Firebase (document settings/site) et état de la configuration de l'administration."
      />

      {loading ? <Spinner label="Lecture des réglages…" /> : null}

      {loadError ? (
        <div className="rounded-xl border border-brand/30 bg-brand/[0.06] px-5 py-4">
          <p className="text-[0.875rem] text-brand-light">{loadError}</p>
        </div>
      ) : null}

      {!loading && !loadError ? (
        <>
          <form onSubmit={onSubmit} className="panel flex flex-col gap-5 p-6">
            <h2 className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
              <Database className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              Réglages publics — settings/site
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              <Field label="Nom du site" hint="Affiché dans l'interface et le référencement">
                <TextInput
                  value={siteName}
                  onChange={(event) => setSiteName(event.target.value)}
                  placeholder="BAYONDY HUB"
                />
              </Field>
              <Field label="Langue par défaut" hint="Langue servie sur /">
                <Select
                  value={defaultLocale}
                  onChange={(event) => setDefaultLocale(event.target.value)}
                  options={LOCALE_OPTIONS}
                />
              </Field>
            </div>
            <div>
              <AdminButton
                type="submit"
                variant="primary"
                icon={saving ? LoaderCircle : Save}
                disabled={saving}
              >
                {saving ? "Enregistrement…" : "Enregistrer les réglages"}
              </AdminButton>
            </div>
          </form>

          <section className="panel flex flex-col gap-4 p-6">
            <h2 className="flex items-center gap-2 font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
              <ShieldCheck className="size-3.5" strokeWidth={1.75} aria-hidden="true" />
              Configuration Firebase
            </h2>
            <ul className="flex flex-col gap-2.5 text-[0.8125rem] text-ice/65">
              <li className="flex items-center justify-between gap-4 border-b border-ice/[0.05] pb-2.5">
                <span>Firestore</span>
                <span className="font-mono text-[0.6875rem] text-emerald-300">connecté</span>
              </li>
              <li className="flex items-center justify-between gap-4 border-b border-ice/[0.05] pb-2.5">
                <span>Authentication</span>
                <span className="font-mono text-[0.6875rem] text-emerald-300">actif</span>
              </li>
              <li className="flex items-center justify-between gap-4 border-b border-ice/[0.05] pb-2.5">
                <span>Firebase Storage</span>
                {storageReady ? (
                  <span className="font-mono text-[0.6875rem] text-emerald-300">disponible</span>
                ) : (
                  <span className="max-w-[60%] text-right font-mono text-[0.6875rem] text-amber-300/90">
                    non provisionné — uploads par URL (plan Spark)
                  </span>
                )}
              </li>
              <li className="flex items-center justify-between gap-4 border-b border-ice/[0.05] pb-2.5">
                <span>Session admin</span>
                <span className="font-mono text-[0.6875rem] text-ice/50">
                  {user?.email ?? "—"}
                </span>
              </li>
            </ul>
            <p className="text-[0.75rem] leading-[1.7] text-ice/40">
              Les règles Firestore (firestore.rules) restent la protection
              effective : toute écriture exige le document
              <span className="font-mono"> admins/{"{uid}"}</span>. Un journal
              d&apos;audit complet (collection <span className="font-mono">adminLogs</span>)
              est prévu par les règles mais volontairement non écrit en V1 —
              chaque écriture coûterait des lectures/écritures au plan gratuit.
            </p>
          </section>

          <section className="panel flex flex-col gap-3 p-6">
            <h2 className="font-mono text-[0.625rem] tracking-[0.26em] text-ice/45 uppercase">
              Rappel du workflow
            </h2>
            <ul className="flex flex-col gap-2 text-[0.8125rem] leading-[1.8] text-ice/60">
              <li className="flex gap-2.5">
                <Check className="mt-1 size-3.5 shrink-0 text-brand" strokeWidth={2} aria-hidden="true" />
                Dashboard → Resources → New Resource → remplir → Save Draft → Aperçu → Publish.
              </li>
              <li className="flex gap-2.5">
                <Check className="mt-1 size-3.5 shrink-0 text-brand" strokeWidth={2} aria-hidden="true" />
                Publier rend la fiche visible immédiatement sur BAYONDY HUB ;
                dépublier la fait disparaître, sans rebuild.
              </li>
              <li className="flex gap-2.5">
                <Check className="mt-1 size-3.5 shrink-0 text-brand" strokeWidth={2} aria-hidden="true" />
                Supprimer demande toujours une confirmation — action irréversible.
              </li>
            </ul>
          </section>
        </>
      ) : null}
    </div>
  );
}
