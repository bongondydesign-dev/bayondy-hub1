import {
  Bot,
  Sparkles,
  Gem,
  Search,
  Languages,
  Globe,
  LayoutTemplate,
  Layers,
  Palette,
  PenTool,
  Image,
  Type,
  Camera,
  Code,
  GitBranch,
  BookOpen,
  GraduationCap,
  Compass,
  Clapperboard,
  Film,
  Images,
  School,
  Bird,
  Brain,
  Briefcase,
  Receipt,
  CreditCard,
  Rocket,
  Notebook,
  Hexagon,
  SquareKanban,
  Gamepad2,
  Store,
  type LucideIcon,
} from "lucide-react";

/**
 * Icône de chaque ressource — une seule source de vérité, sérialisable :
 * les composants clients (recherche, filtres) résolvent l'icône par slug,
 * sans transporter l'icône dans les props serveur → client.
 *
 * Éditorial : on représente chaque ressource par une icône du système,
 * jamais par un logo usurpé qui n'appartiendrait pas à BAYONDY.
 */
const RESOURCE_ICONS: Record<string, LucideIcon> = {
  // IA
  chatgpt: Bot,
  claude: Sparkles,
  gemini: Gem,
  perplexity: Search,
  deepl: Languages,
  // Web
  wordpress: Globe,
  html5up: LayoutTemplate,
  startbootstrap: Layers,
  // Design
  canva: Palette,
  figma: PenTool,
  photopea: Image,
  "google-fonts": Type,
  unsplash: Camera,
  // Développement
  vscode: Code,
  github: GitBranch,
  mdn: BookOpen,
  freecodecamp: GraduationCap,
  "odin-project": Compass,
  // Création
  "davinci-resolve": Clapperboard,
  capcut: Film,
  pixabay: Images,
  // Études
  "khan-academy": School,
  duolingo: Bird,
  anki: Brain,
  // Freelance
  malt: Briefcase,
  wave: Receipt,
  // Entrepreneuriat
  stripe: CreditCard,
  "startup-school": Rocket,
  // Productivité
  notion: Notebook,
  obsidian: Hexagon,
  trello: SquareKanban,
  // Gaming
  godot: Gamepad2,
  "itch-io": Store,
};

export function getResourceIcon(slug: string): LucideIcon {
  return RESOURCE_ICONS[slug] ?? BookOpen;
}
