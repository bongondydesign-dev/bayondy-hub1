import type { Metadata } from "next";
import "@/app/globals.css";

/**
 * Racine du groupe (admin) — layout indépendant du site public :
 * pas de navigation BAYONDY, indexation refusée. /admin est un espace
 * privé : jamais exposé aux moteurs de recherche ni aux visiteurs.
 */
export const metadata: Metadata = {
  title: "BAYONDY ADMIN",
  description: "Administration du contenu BAYONDY HUB — accès privé.",
  robots: { index: false, follow: false, nocache: true },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen bg-obsidian text-ice antialiased">
        {children}
      </body>
    </html>
  );
}
