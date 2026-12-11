/**
 * Recherche — normalisation tolérante : casse, accents et diacritiques
 * ignorés. « video », « vidéo » et « VIDEO » retournent les mêmes
 * résultats, côté serveur comme côté navigateur.
 */
export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

/** Chaque token doit être présent quelque part dans le tas de paille. */
export function matchesAllTokens(
  tokens: string[],
  haystack: string,
): boolean {
  const normalized = normalizeText(haystack);
  return tokens.every((token) => normalized.includes(token));
}
