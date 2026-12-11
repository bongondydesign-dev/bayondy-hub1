import type { NextConfig } from "next";

/**
 * STATIC_EXPORT=1 (utilisé pour le déploiement ZCode Sites) : sortie 100 %
 * statique. Sans cette variable, le comportement dev / next start est inchangé.
 */
const nextConfig: NextConfig = {
  poweredByHeader: false,
  ...(process.env.STATIC_EXPORT === "1"
    ? {
        output: "export",
        trailingSlash: false,
        images: { unoptimized: true },
      }
    : {
        output: "standalone",
      }),
};

export default nextConfig;
