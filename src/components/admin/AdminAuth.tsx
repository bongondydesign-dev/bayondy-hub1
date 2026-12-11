"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { ShieldOff, LoaderCircle } from "lucide-react";
import type { User } from "firebase/auth";
import { testConnection } from "@/lib/firebase/config";
import { observeUser, isCurrentUserAdmin, signOutAdmin } from "@/lib/firebase/auth";

/**
 * AUTHENTIFICATION + PROTECTION DES ROUTES BAYONDY ADMIN (§2-§3, §19).
 *
 * Deux barrières indépendantes :
 *   1. ICI (interface) : aucune page d'administration ne se rend tant
 *      qu'un utilisateur authentifié n'a pas un document `admins/{uid}` ;
 *      un visiteur anonyme est renvoyé vers /admin/login.
 *   2. Firestore (règles) : toute écriture exige `admins/{uid}` — un
 *      utilisateur connecté non admin est rejeté par le serveur même en
 *      forgeant la requête. Les règles ne font JAMAIS confiance à
 *      l'interface.
 */

type AdminAuthState =
  | { phase: "loading" }
  | { phase: "anonymous" }
  | { phase: "forbidden"; user: User }
  | { phase: "admin"; user: User };

interface AdminAuthContextValue {
  state: AdminAuthState;
  authReady: boolean;
  user: User | null;
  isAdmin: boolean;
  logout: () => Promise<void>;
  /** Revérifie le rôle admins/{uid} (ex. après promotion dans la console). */
  refreshRole: () => Promise<void>;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function AdminAuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AdminAuthState>({ phase: "loading" });

  const resolveRole = useCallback(async (user: User | null) => {
    if (!user) {
      setState({ phase: "anonymous" });
      return;
    }
    const admin = await isCurrentUserAdmin();
    setState(admin ? { phase: "admin", user } : { phase: "forbidden", user });
  }, []);

  useEffect(() => {
    void testConnection();
    const unsubscribe = observeUser((user) => {
      void resolveRole(user);
    });
    return unsubscribe;
  }, [resolveRole]);

  const logout = useCallback(async () => {
    await signOutAdmin();
    setState({ phase: "anonymous" });
  }, []);

  const refreshRole = useCallback(async () => {
    if (state.phase === "admin") {
      await resolveRole(state.user);
    }
  }, [state, resolveRole]);

  const value = useMemo<AdminAuthContextValue>(
    () => ({
      state,
      authReady: state.phase !== "loading",
      user: state.phase === "admin" || state.phase === "forbidden" ? state.user : null,
      isAdmin: state.phase === "admin",
      logout,
      refreshRole,
    }),
    [state, logout, refreshRole],
  );

  return (
    <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>
  );
}

export function useAdminAuth(): AdminAuthContextValue {
  const context = useContext(AdminAuthContext);
  if (!context) {
    throw new Error("useAdminAuth doit être utilisé dans <AdminAuthProvider>.");
  }
  return context;
}

/* ------------------------------------------------------------------ */
/* GARDE DE ROUTE — utilisé par le layout /admin                       */
/* ------------------------------------------------------------------ */

export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { state, logout } = useAdminAuth();

  /* Visiteur anonyme → /admin/login (remplacement, pas d'historique). */
  useEffect(() => {
    if (state.phase === "anonymous") {
      const redirect = encodeURIComponent(
        window.location.pathname + window.location.search,
      );
      window.location.replace(`/admin/login?next=${redirect}`);
    }
  }, [state.phase]);

  if (state.phase === "loading") {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex items-center gap-3 text-ice/45">
          <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-mono text-[0.625rem] tracking-[0.26em] uppercase">
            Vérification de la session…
          </span>
        </div>
      </div>
    );
  }

  if (state.phase === "anonymous") {
    return (
      <div className="grid min-h-screen place-items-center">
        <div className="flex items-center gap-3 text-ice/45">
          <LoaderCircle className="size-4 animate-spin" strokeWidth={1.75} aria-hidden="true" />
          <span className="font-mono text-[0.625rem] tracking-[0.26em] uppercase">
            Redirection vers la connexion…
          </span>
        </div>
      </div>
    );
  }

  /* Connecté mais PAS administrateur → accès refusé (pas de redirection
     masquée : l'utilisateur comprend pourquoi il est bloqué). */
  if (state.phase === "forbidden") {
    return (
      <div className="grid min-h-[70vh] place-items-center px-4">
        <div className="flex w-full max-w-md flex-col items-center gap-6 text-center">
          <span className="grid size-14 place-items-center rounded-2xl border border-brand/30 bg-brand/[0.08] text-brand">
            <ShieldOff className="size-6" strokeWidth={1.5} aria-hidden="true" />
          </span>
          <div className="flex flex-col gap-2.5">
            <h1 className="font-display text-[1.25rem] font-semibold tracking-[-0.02em] text-ice/90">
              Accès refusé
            </h1>
            <p className="text-[0.875rem] leading-[1.7] text-ice/55">
              Le compte <span className="font-mono text-[0.75rem] text-ice/70">{state.user.email}</span>{" "}
              est connecté mais ne figure pas dans la liste des administrateurs
              (<span className="font-mono text-[0.75rem]">admins/{"{uid}"}</span>).
              Demandez à un administrateur de vous ajouter, puis réessayez.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <Link
              href="/ht"
              className="rounded-lg border border-ice/[0.12] bg-white/[0.03] px-3.5 py-2 text-[0.8125rem] text-ice/85 transition-colors hover:border-ice/[0.22]"
            >
              Voir le site public
            </Link>
            <button
              type="button"
              onClick={() => void logout()}
              className="rounded-lg bg-brand px-3.5 py-2 text-[0.8125rem] font-medium text-white transition-colors hover:bg-brand-dark"
            >
              Se déconnecter
            </button>
          </div>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
