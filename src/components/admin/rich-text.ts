import type { RichTextBlock } from "@/lib/firebase/admin-data";

/**
 * Texte riche côté ADMIN — syntaxe volontairement simple, documentée
 * dans les formulaires :
 *
 *   Paragraphe normal          → ligne de texte
 *   Ligne vide                 → nouvelle section
 *   ### Titre                  → intertitre (h3)
 *   > Citation                 → citation
 *   - élément / 1. élément     → liste (à puces ou numérotée)
 *
 * Le stockage Firestore reste en TEXTE BRUT (jamais de HTML) : le rendu
 * public échappe tout — aucun contenu malveillant possible.
 */

export function parseRichText(input: string): RichTextBlock[] {
  const blocks: RichTextBlock[] = [];
  const sections = input
    .split(/\n{2,}/)
    .map((section) => section.trim())
    .filter(Boolean);

  for (const section of sections) {
    const lines = section.split("\n").map((line) => line.trim()).filter(Boolean);

    if (lines.every((line) => /^(-|•)\s+/.test(line))) {
      blocks.push({
        kind: "list",
        ordered: false,
        items: lines.map((line) => line.replace(/^(-|•)\s+/, "")),
      });
      continue;
    }

    if (lines.every((line) => /^\d+[.)]\s+/.test(line))) {
      blocks.push({
        kind: "list",
        ordered: true,
        items: lines.map((line) => line.replace(/^\d+[.)]\s+/, "")),
      });
      continue;
    }

    if (lines.every((line) => line.startsWith("> "))) {
      blocks.push({ kind: "quote", text: lines.map((line) => line.slice(2)).join(" ") });
      continue;
    }

    if (lines.length === 1 && lines[0].startsWith("### ")) {
      blocks.push({ kind: "heading", text: lines[0].slice(4).trim(), level: 3 });
      continue;
    }

    blocks.push({ kind: "para", text: lines.join(" ") });
  }

  return blocks;
}

/** Blocs Firestore → texte éditable (opération inverse, fidèle). */
export function serializeRichText(blocks: RichTextBlock[] | null | undefined): string {
  const sections: string[] = [];
  for (const block of blocks ?? []) {
    if (block.kind === "para") {
      sections.push(block.text);
    } else if (block.kind === "heading") {
      sections.push(`### ${block.text}`);
    } else if (block.kind === "quote") {
      sections.push(`> ${block.text}`);
    } else {
      sections.push(
        block.items.map((item) => `${block.ordered ? "1." : "-"} ${item}`).join("\n"),
      );
    }
  }
  return sections.join("\n\n");
}

export const RICH_TEXT_HELP =
  "Ligne vide = nouveau paragraphe · « ### Titre » = intertitre · « - élément » = liste · « > texte » = citation";
