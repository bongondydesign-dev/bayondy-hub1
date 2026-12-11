import type { Locale } from "@/lib/i18n";

/**
 * Format de date — rendu serveur (statique). Le créole suit la convention
 * fr (l'ICU n'a pas de jeu fiable pour ht), l'anglais reste en GB.
 */
const DATE_LOCALES: Record<Locale, string> = {
  ht: "fr-FR",
  fr: "fr-FR",
  en: "en-GB",
};

const DATE_FORMATTERS: Record<Locale, Intl.DateTimeFormat> = {
  ht: new Intl.DateTimeFormat(DATE_LOCALES.ht, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  fr: new Intl.DateTimeFormat(DATE_LOCALES.fr, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  en: new Intl.DateTimeFormat(DATE_LOCALES.en, {
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
};

export function formatResourceDate(iso: string, locale: Locale): string {
  return DATE_FORMATTERS[locale].format(new Date(`${iso}T00:00:00Z`));
}
