import {
  BookOpen,
  Bot,
  Briefcase,
  Camera,
  Clapperboard,
  Code,
  Coins,
  Database,
  Film,
  Gamepad2,
  Globe,
  GraduationCap,
  Heart,
  Languages,
  Layers,
  Music,
  Palette,
  PenTool,
  Rocket,
  Smartphone,
  Sparkles,
  Store,
  Terminal,
  Zap,
  type LucideIcon,
} from "lucide-react";

/**
 * Icônes de catégories — mêmes clés que le champ `icon` du schéma
 * Category côté Studio. Une clé inconnue retombe sur une icône neutre :
 * ajouter une catégorie CMS ne demande aucune modification de code.
 */
const CATEGORY_ICONS: Record<string, LucideIcon> = {
  bot: Bot,
  globe: Globe,
  palette: Palette,
  code: Code,
  clapperboard: Clapperboard,
  "graduation-cap": GraduationCap,
  briefcase: Briefcase,
  rocket: Rocket,
  zap: Zap,
  gamepad2: Gamepad2,
  "pen-tool": PenTool,
  "book-open": BookOpen,
  film: Film,
  coins: Coins,
  language: Languages,
  sparkles: Sparkles,
  terminal: Terminal,
  database: Database,
  smartphone: Smartphone,
  music: Music,
  camera: Camera,
  heart: Heart,
  store: Store,
  layers: Layers,
};

/** Correspondances héritées des identifiants du catalogue intégré. */
const LEGACY_ID_ALIASES: Record<string, string> = {
  ia: "bot",
  web: "globe",
  design: "palette",
  developpement: "code",
  creation: "clapperboard",
  etudes: "graduation-cap",
  freelance: "briefcase",
  entrepreneuriat: "rocket",
  productivite: "zap",
  gaming: "gamepad2",
  education: "graduation-cap",
  content: "film",
  saas: "layers",
  outils: "zap",
  ai: "bot",
};

export function getCategoryIcon(key: string | null | undefined): LucideIcon {
  if (!key) return BookOpen;
  return (
    CATEGORY_ICONS[key] ??
    CATEGORY_ICONS[LEGACY_ID_ALIASES[key]] ??
    BookOpen
  );
}
