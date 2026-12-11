export const locales = ["ht", "fr", "en"] as const;

export type Locale = (typeof locales)[number];

/** Le créole haïtien est la langue par défaut de l'écosystème BAYONDY. */
export const defaultLocale: Locale = "ht";

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** Codes BCP-47 utilisés pour <html lang> et les métadonnées. */
export const htmlLang: Record<Locale, string> = {
  ht: "ht",
  fr: "fr",
  en: "en",
};

/** Codes de locale Open Graph. */
export const ogLocale: Record<Locale, string> = {
  ht: "ht_HT",
  fr: "fr_FR",
  en: "en_US",
};

/** Chemin de base pour une langue donnée : "/ht", "/fr", "/en". */
export function localePath(locale: Locale): string {
  return `/${locale}`;
}
