import { NextResponse, type NextRequest } from "next/server";
import { defaultLocale } from "@/lib/i18n";

/**
 * La route "/" sert directement le créole haïtien (langue par défaut)
 * via une rewrite : contenu identique à /ht, sans aller-retour HTTP.
 * Le canonical déclaré reste /ht — aucune duplication SEO.
 */
export function middleware(request: NextRequest) {
  const url = new URL(`/${defaultLocale}`, request.url);
  return NextResponse.rewrite(url);
}

export const config = {
  matcher: ["/"],
};
