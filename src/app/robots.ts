import type { MetadataRoute } from "next";
import { SITE_URL } from "@/data/site";

// Requis pour output: "export" (déploiement statique) ; sans effet sinon.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        /* L'espace d'administration (/admin, étape 2) et les coquilles
           de fiches dynamiques ne sont jamais indexés. */
        disallow: ["/admin", "/*/resources/view", "/*/projects/view"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
