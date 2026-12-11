import {
  Code2,
  Gamepad2,
  BrainCircuit,
  TrendingUp,
  FolderKanban,
  Library,
  type LucideIcon,
} from "lucide-react";
import { AKADEMI_URL } from "./site";
import type { Locale } from "@/lib/i18n";
import { getDictionary } from "@/data/translations";
import { sectionIds } from "@/lib/navigation";

type TopicId = "web" | "gaming" | "ai" | "money" | "projects" | "resources";

type TopicDestination =
  | { kind: "akademi"; href: string; external: true }
  | { kind: "community"; href: string; external: false }
  | { kind: "projects"; href: string; external: false }
  | { kind: "resources"; href: string; external: false };

/**
 * Morphologies bento — cinq tailles distinctes pour une composition
 * asymétrique mais équilibrée : grande, verticale, moyenne, petite,
 * horizontale.
 */
export type TopicVariant =
  | "large"
  | "vertical"
  | "medium"
  | "small"
  | "horizontal";

/**
 * Identités visuelles — mêmes tokens (obsidian, deep navy, surface,
 * verre fumé, grille, halo), dosages différents par carte.
 */
export type TopicIdentity =
  | "navy"
  | "ember"
  | "carbon"
  | "slate"
  | "blueprint"
  | "surface";

export interface Topic {
  id: TopicId;
  number: string;
  icon: LucideIcon;
  /** Morphologie dans la grille bento. */
  variant: TopicVariant;
  /** Identité visuelle (fond + décor, à partir des mêmes tokens). */
  identity: TopicIdentity;
  /** Classes de placement (présentation uniquement). */
  span: string;
  /** Hauteur minimale hors grille lg (mobile / tablette). */
  minH: string;
  destination: TopicDestination;
}

/**
 * Résout les destinations réelles pour une langue donnée.
 * `anchor` = section de la landing (flèche vers le bas) ;
 * `false` = page réelle du HUB (ex. /{locale}/resources).
 */
export function resolveDestination(
  destination: TopicDestination,
  locale: Locale,
): { href: string; external: boolean; anchor: boolean } {
  if (destination.kind !== "akademi") {
    if (destination.kind === "resources") {
      return { href: `/${locale}/resources`, external: false, anchor: false };
    }
    if (destination.kind === "projects") {
      /* Les projets ont désormais leur véritable page /projects. */
      return { href: `/${locale}/projects`, external: false, anchor: false };
    }
    const ids = sectionIds(locale);
    const anchor = ids.community;
    return { href: `/${locale}#${anchor}`, external: false, anchor: true };
  }
  return { href: destination.href, external: true, anchor: false };
}

/**
 * Les 6 portes du HUB — composition bento (lg : 6 colonnes,
 * rangées 232/232/232/156) :
 *   01 Web   — GRANDE      4×2   (r1-2, c1-4)  vedette, Akademi
 *   02 Gaming— VERTICALE   2×3   (r1-3, c5-6)  tour, communauté
 *   03 IA    — MOYENNE     2×1   (r3, c1-2)
 *   04 Kòb   — PETITE      1×1   (r3, c3)
 *   05 Pwojè — PETITE      1×1   (r3, c4)
 *   06 Resous— HORIZONTALE 6×1   (r4)          bande pleine largeur
 * Ajouter un univers = ajouter une entrée ici + ses textes dans les
 * 3 dictionnaires.
 */
export const topics: Topic[] = [
  {
    id: "web",
    number: "01",
    icon: Code2,
    variant: "large",
    identity: "navy",
    span: "sm:col-span-2 lg:col-span-4 lg:row-span-2",
    minH: "min-h-[300px]",
    destination: { kind: "akademi", href: AKADEMI_URL, external: true },
  },
  {
    id: "gaming",
    number: "02",
    icon: Gamepad2,
    variant: "vertical",
    identity: "ember",
    span: "lg:col-span-2 lg:row-span-3",
    minH: "min-h-[280px]",
    destination: { kind: "community", href: "", external: false },
  },
  {
    id: "ai",
    number: "03",
    icon: BrainCircuit,
    variant: "medium",
    identity: "carbon",
    span: "lg:col-span-2",
    minH: "min-h-[200px]",
    destination: { kind: "akademi", href: AKADEMI_URL, external: true },
  },
  {
    id: "money",
    number: "04",
    icon: TrendingUp,
    variant: "small",
    identity: "slate",
    span: "lg:col-span-1",
    minH: "min-h-[190px]",
    destination: { kind: "akademi", href: AKADEMI_URL, external: true },
  },
  {
    id: "projects",
    number: "05",
    icon: FolderKanban,
    variant: "small",
    identity: "blueprint",
    span: "lg:col-span-1",
    minH: "min-h-[190px]",
    destination: { kind: "projects", href: "", external: false },
  },
  {
    id: "resources",
    number: "06",
    icon: Library,
    variant: "horizontal",
    identity: "surface",
    span: "sm:col-span-2 lg:col-span-6",
    minH: "min-h-[170px]",
    destination: { kind: "resources", href: "", external: false },
  },
];

export function topicText(topic: Topic, locale: Locale) {
  return getDictionary(locale).univers.items[topic.id];
}
