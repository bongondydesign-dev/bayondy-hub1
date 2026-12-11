"use client";

import { usePathname } from "next/navigation";
import { AdminAuthProvider, AdminGuard } from "@/components/admin/AdminAuth";
import { AdminErrorBoundary } from "@/components/admin/AdminErrorBoundary";
import { AdminShell } from "@/components/admin/AdminShell";
import { ToastProvider } from "@/components/admin/Toast";

/**
 * Layout /admin — protège TOUTES les routes d'administration.
 *
 * /admin/login est rendu brut (pas de sidebar) : la page de connexion
 * doit rester accessible sans session. Chaque autre chemin passe par
 * <AdminGuard> : anonyme → connexion, non admin → refus, admin →
 * interface complète. La sécurité réelle reste dans firestore.rules.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLogin = pathname === "/admin/login";

  return (
    <ToastProvider>
      <AdminErrorBoundary>
        <AdminAuthProvider>
          {isLogin ? (
            children
          ) : (
            <AdminGuard>
              <AdminShell>{children}</AdminShell>
            </AdminGuard>
          )}
        </AdminAuthProvider>
      </AdminErrorBoundary>
    </ToastProvider>
  );
}
