/**
 * Configuration centrale du site BAYONDY HUB.
 * — SITE_URL : domaine de production du HUB. Surchargable via NEXT_PUBLIC_SITE_URL.
 *   "bayondy.ht" est le domaine publiquement associé à la marque ; à confirmer
 *   avant la mise en ligne définitive (canonical, sitemap, hreflang l'utilisent).
 * — AKADEMI_URL : destination officielle confirmée de BAYONDY AKADEMI.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ?? "https://bayondy.ht";

export const AKADEMI_URL = "https://bayondy.vercel.app";

export const BRAND_NAME = "BAYONDY";
export const BRAND_LINE = "HUB";
