"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import { useSearchParams } from "next/navigation";
import { LoaderCircle, LockKeyhole } from "lucide-react";
import { signInAdmin, signInAdminWithGoogle } from "@/lib/firebase/auth";
import { useAdminAuth } from "@/components/admin/AdminAuth";
import { Field, TextInput } from "@/components/admin/ui";

/**
 * /admin/login (§2) — connexion Firebase Authentication, design simple
 * et professionnel. AUCUNE inscription publique : les comptes existent
 * uniquement côté console Firebase / seed. Redirige vers /admin après
 * connexion (ou vers `?next=` si une route protégée était visée).
 *
 * `useSearchParams` exige une frontière <Suspense> en rendu statique —
 * le formulaire est donc encapsulé ci-dessous.
 */

function LoginForm() {
  const { state } = useAdminAuth();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const safeNext =
    nextPath && nextPath.startsWith("/admin") && !nextPath.startsWith("/admin/login")
      ? nextPath
      : "/admin";

  /* Déjà connecté ET admin → directement le dashboard. */
  useEffect(() => {
    if (state.phase === "admin") {
      window.location.replace(safeNext);
    }
  }, [state.phase, safeNext]);

  const onGoogleSignIn = async () => {
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const result = await signInAdminWithGoogle();
      if (result.error) {
        setError(result.error);
        setBusy(false);
        return;
      }
      if (result.user) {
        window.location.replace(safeNext);
        return;
      }
      setError("Connexion Google impossible — réessayez.");
    } catch {
      setError("Réseau indisponible — vérifiez la connexion.");
    }
    setBusy(false);
  };

  const onSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (busy) return;
    setError(null);
    setBusy(true);
    try {
      const result = await signInAdmin(email.trim(), password);
      if (result.error) {
        setError(result.error);
        setBusy(false);
        return;
      }
      if (result.user) {
        /* Le rôle est vérifié par le guard après la redirection. */
        window.location.replace(safeNext);
        return;
      }
      setError("Connexion impossible — réessayez.");
    } catch {
      setError("Réseau indisponible — vérifiez la connexion.");
    }
    setBusy(false);
  };

  return (
    <div className="w-full max-w-sm">
      {/* Marque */}
      <div className="mb-9 flex flex-col items-center gap-3 text-center">
        <span
          aria-hidden="true"
          className="h-12 w-px bg-gradient-to-b from-brand via-brand/40 to-transparent"
        />
        <div className="flex flex-col items-center gap-1.5">
          <span className="font-display text-[1.375rem] font-bold tracking-[0.04em] text-ice">
            BAYONDY
          </span>
          <span className="font-mono text-[0.625rem] tracking-[0.4em] text-brand/85 uppercase">
            Admin
          </span>
        </div>
        <p className="mt-1 text-[0.8125rem] leading-relaxed text-ice/45">
          Espace privé de gestion du contenu.
        </p>
      </div>

      <form
        onSubmit={onSubmit}
        className="flex flex-col gap-5 rounded-2xl border border-ice/[0.08] bg-white/[0.02] p-6 md:p-7"
        noValidate
      >
        <div className="flex items-center gap-2.5">
          <LockKeyhole className="size-4 text-brand" strokeWidth={1.75} aria-hidden="true" />
          <h1 className="font-display text-[1rem] font-semibold tracking-[-0.01em] text-ice/90">
            Connexion administrateur
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void onGoogleSignIn()}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2.5 rounded-lg border border-ice/[0.14] bg-white/[0.04] px-4 py-2.5 text-[0.875rem] font-medium text-ice transition-colors duration-200 hover:border-ice/[0.26] hover:bg-white/[0.07] disabled:pointer-events-none disabled:opacity-45"
        >
          {busy ? (
            <LoaderCircle className="size-4 animate-spin" strokeWidth={2} aria-hidden="true" />
          ) : null}
          Se connecter avec Google
        </button>

        <div className="flex items-center gap-3 text-[0.625rem] font-mono tracking-[0.2em] text-ice/30 uppercase">
          <span className="h-px flex-1 bg-ice/[0.08]" />
          <span>ou</span>
          <span className="h-px flex-1 bg-ice/[0.08]" />
        </div>

        <Field label="E-mail" required>
          <TextInput
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="admin@bayondy.ht"
            disabled={busy}
          />
        </Field>

        <Field label="Mot de passe" required>
          <TextInput
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="••••••••••"
            disabled={busy}
          />
        </Field>

        {error ? (
          <p
            role="alert"
            className="rounded-lg border border-brand/30 bg-brand/[0.08] px-3.5 py-2.5 text-[0.8125rem] leading-snug text-brand-light"
          >
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={busy || !email.trim() || !password}
          className="mt-1 inline-flex items-center justify-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-[0.875rem] font-medium text-white transition-colors duration-200 hover:bg-brand-dark disabled:pointer-events-none disabled:opacity-45"
        >
          {busy ? (
            <>
              <LoaderCircle
                className="size-4 animate-spin"
                strokeWidth={2}
                aria-hidden="true"
              />
              Connexion…
            </>
          ) : (
            "Se connecter"
          )}
        </button>

        <p className="text-center text-[0.6875rem] leading-relaxed text-ice/35">
          Aucune inscription publique. L&apos;accès est réservé aux
          administrateurs autorisés dans Firebase.
        </p>
      </form>

      <p className="mt-6 text-center font-mono text-[0.5625rem] tracking-[0.22em] text-ice/25 uppercase">
        BAYONDY HUB — accès protégé par Firebase Auth + règles Firestore
      </p>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <Suspense
        fallback={
          <div className="flex items-center gap-3 text-ice/40">
            <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
            <span className="font-mono text-[0.625rem] tracking-[0.26em] uppercase">
              Chargement…
            </span>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </main>
  );
}
