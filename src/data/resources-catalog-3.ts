import type { Resource } from "./resources";

/**
 * CATALOGUE 3/3 — Freelance, Entrepreneuriat, Productivité, Gaming.
 * Uniquement des services réels, liens officiels vérifiés.
 */
export const CATALOG_WORK: Resource[] = [
  {
    slug: "malt",
    name: "Malt",
    category: "freelance",
    type: "site",
    level: "tous",
    languages: ["fr"],
    pricing: "gratuit",
    url: "https://www.malt.fr",
    domain: "malt.fr",
    tags: ["freelance", "missions", "clients", "facturation", "france"],
    dateAdded: "2026-11-18",
    text: {
      ht: {
        description:
          "Platfòm ewopeyen referans pou jwenn misyon freelance ak kliyan.",
        longDescription:
          "Malt met freelans (web, design, maketing, redaksyon) ak antrepriz an relasyon, ak pwofil, avè kliyan ak jesyon administratif senplifye. Kreyasyon pwofil la gratis ; platfòm nan pran yon komisyon sou misyon w reyalize.",
        features: [
          "Misyon web, design, maketing",
          "Pwofil ak avè kliyan",
          "Jesyon administratif senplifye",
          "Enskripsyon gratis",
        ],
        whyRecommended:
          "Pwen antre ki pi kredib pou jwenn premye misyon ou nan ekosistèm frankofòn lan.",
      },
      fr: {
        description:
          "La plateforme européenne de référence pour trouver des missions freelance et des clients.",
        longDescription:
          "Malt met en relation freelances (web, design, marketing, rédaction) et entreprises, avec profils, avis clients et gestion administrative simplifiée. La création de profil est gratuite ; la plateforme prélève une commission sur les missions réalisées.",
        features: [
          "Missions en web, design, marketing",
          "Profils avec avis clients",
          "Gestion administrative simplifiée",
          "Inscription gratuite",
        ],
        whyRecommended:
          "Le point d'entrée le plus crédible pour décrocher ses premières missions dans l'écosystème francophone.",
      },
      en: {
        description:
          "Europe's reference platform for finding freelance missions and clients.",
        longDescription:
          "Malt connects freelancers (web, design, marketing, writing) with companies, with profiles, client reviews and simplified admin. Creating a profile is free; the platform takes a commission on completed missions.",
        features: [
          "Web, design, marketing missions",
          "Profiles with client reviews",
          "Simplified paperwork",
          "Free sign-up",
        ],
        whyRecommended:
          "The most credible entry point to land your first missions in the French-speaking ecosystem.",
      },
    },
  },
  {
    slug: "wave",
    name: "Wave",
    category: "freelance",
    type: "outil",
    level: "tous",
    languages: ["en"],
    pricing: "freemium",
    url: "https://www.waveapps.com",
    domain: "waveapps.com",
    tags: [
      "facturation",
      "comptabilité",
      "invoicing",
      "compte de résultat",
      "entrepreneur",
    ],
    dateAdded: "2026-11-12",
    text: {
      ht: {
        description:
          "Faktirasyon ak kontabilite gratis pou endepandan ak ti estrikti.",
        longDescription:
          "Wave ofri faktirasyon, swiv depans ak kontabilite baz gratis — yon bagay ki ra nan sektè sa a. Peman an liy ak kat se opsyonèl e peye a tranzaksyon, sa ki kite esansyèl zouti a aksesib san abònman.",
        features: [
          "Fakti pwofesyonèl gratis",
          "Swiv depans entegre",
          "Rapò finansye senp",
          "Peman an liy opsyonèl",
        ],
        whyRecommended:
          "Pou yon freelance ki kòmanse, se pi fason senp pou emèt fakti serye san w pa peye abònman.",
      },
      fr: {
        description:
          "Facturation et comptabilité gratuites pour indépendants et petites structures.",
        longDescription:
          "Wave offre facturation, suivi des dépenses et comptabilité de base gratuitement — une rareté dans ce secteur. Les paiements en ligne par carte sont optionnels et facturés à la transaction, ce qui laisse l'essentiel de l'outil accessible sans abonnement.",
        features: [
          "Factures professionnelles gratuites",
          "Suivi des dépenses intégré",
          "Rapports financiers simples",
          "Paiements en ligne optionnels",
        ],
        whyRecommended:
          "Pour un freelance qui démarre, c'est le moyen le plus simple d'émettre des factures sérieuses sans payer d'abonnement.",
      },
      en: {
        description:
          "Free invoicing and accounting for independents and small businesses.",
        longDescription:
          "Wave offers invoicing, expense tracking and basic accounting for free — a rarity in this field. Online card payments are optional and charged per transaction, leaving the core of the tool accessible without a subscription.",
        features: [
          "Free professional invoices",
          "Built-in expense tracking",
          "Simple financial reports",
          "Optional online payments",
        ],
        whyRecommended:
          "For a starting freelancer, it's the simplest way to send serious invoices without paying a subscription.",
      },
    },
  },
  {
    slug: "stripe",
    name: "Stripe",
    category: "entrepreneuriat",
    type: "outil",
    level: "intermediaire",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://stripe.com",
    domain: "stripe.com",
    tags: ["paiements", "e-commerce", "encaisser", "business", "api"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Resevwa peman an liy nan mond antye a, ak yon entegrasyon teknik pwòp.",
        longDescription:
          "Stripe se enfrastrikti peman startups yo : kat, pòtfolyo dijital ak peman lokal, ak dokimantasyon ki gen bon kalite. Pa gen frè fiks — revni fèt pa tranzaksyon, sa ki pèmèt w kòmanse san kout inisyal.",
        features: [
          "Peman kat ak pòtfolyo",
          "Dokimantasyon trè bon kalite",
          "Faktirasyon ak abònman entegre",
          "Pa gen frè fiks",
        ],
        whyRecommended:
          "Estanda mondyal pou w vire yon pwojè nan yon aktivite ki resevwa lajan — depi premye lavan rive gran espas.",
      },
      fr: {
        description:
          "Encaisser des paiements en ligne dans le monde entier, avec une intégration technique propre.",
        longDescription:
          "Stripe est l'infrastructure de paiement des startups : cartes, portefeuilles et paiements locaux, avec une documentation d'excellente qualité. Aucun frais fixe — la rémunération se fait par transaction, ce qui permet de démarrer sans coût initial.",
        features: [
          "Paiements cartes et portefeuilles",
          "Documentation d'excellente qualité",
          "Facturation et abonnements intégrés",
          "Aucun frais fixe",
        ],
        whyRecommended:
          "Le standard mondial pour transformer un projet en activité qui encaisse — de la première vente à l'échelle.",
      },
      en: {
        description:
          "Accept online payments worldwide, with a clean technical integration.",
        longDescription:
          "Stripe is the payment infrastructure of startups: cards, wallets and local methods, with excellent documentation. No fixed fees — revenue comes per transaction, so you can start with zero upfront cost.",
        features: [
          "Cards and wallet payments",
          "Excellent documentation",
          "Invoicing and subscriptions built in",
          "No fixed fees",
        ],
        whyRecommended:
          "The world standard for turning a project into a venture that gets paid — from first sale to scale.",
      },
    },
  },
  {
    slug: "startup-school",
    name: "Y Combinator Startup School",
    category: "entrepreneuriat",
    type: "cours",
    level: "tous",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://www.startupschool.org",
    domain: "startupschool.org",
    tags: [
      "startup",
      "entrepreneuriat",
      "business",
      "gratuit",
      "yc",
      "mentorat",
    ],
    dateAdded: "2026-11-24",
    text: {
      ht: {
        description:
          "Kout gratis Y Combinator pou w lanse yon startup, ak konsèy vrè fondatè.",
        longDescription:
          "Startup School konpile eksperyans pi selèb akseleratè mond lan : videyo fondatè, konsèy pratik, gid soti lide rive pwodwi. Yon pawkomplè serye, totalman gratis, pou w estriktire yon pwojè antreprenoryal.",
        features: [
          "Videyo fondatè ki gen non",
          "Konsèy soti lide rive lansman",
          "Matching kofondatè entegre",
          "Totalman gratis",
        ],
        whyRecommended:
          "Eksperyans antreprenè ki bati jitan yo, ofri pou tout moun : difisil pou jwenn pi byen pou kòmanse.",
      },
      fr: {
        description:
          "Le cours gratuit de Y Combinator pour lancer une startup, avec conseils de vrais fondateurs.",
        longDescription:
          "Startup School compile l'expérience du plus célèbre accélérateur du monde : vidéos de fondateurs, conseils pratiques, guides de l'idée au produit. Un curriculum sérieux, entièrement gratuit, pour structurer un projet entrepreneurial.",
        features: [
          "Vidéos de fondateurs réputés",
          "Conseils de l'idée au lancement",
          "Co-fondateur matching intégré",
          "Entièrement gratuit",
        ],
        whyRecommended:
          "L'expérience d'entrepreneurs qui ont bâti des géants, offerte à tous : difficile de trouver mieux pour commencer.",
      },
      en: {
        description:
          "Y Combinator's free course on starting a startup, with advice from real founders.",
        longDescription:
          "Startup School compiles the experience of the world's most famous accelerator: founder videos, practical advice and guides from idea to product. A serious, entirely free curriculum to structure an entrepreneurial project.",
        features: [
          "Videos from renowned founders",
          "Advice from idea to launch",
          "Built-in co-founder matching",
          "Entirely free",
        ],
        whyRecommended:
          "The experience of entrepreneurs who built giants, open to all: hard to find better to get started.",
      },
    },
  },
  {
    slug: "notion",
    name: "Notion",
    category: "productivite",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.notion.com",
    domain: "notion.com",
    tags: [
      "notes",
      "organisation",
      "wiki",
      "base de données",
      "productivité",
      "workspace",
    ],
    recommended: true,
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Nòt, wiki, baz done ak jesyon pwojè nan yon sèl espas travay.",
        longDescription:
          "Notion ranplase dis zouti ak yon sèl : paj ki konekte, baz done fleksib, template pou kou, pwojè oswa bidjè. Plan pèsonèl gratis la trè lajè, e dè milye modèl kominotè akselere chak kòmansman.",
        features: [
          "Paj ak baz done ki konekte",
          "Dè milye template gratis",
          "Kolaborasyon tan reyèl",
          "Plan gratis trè lajè",
        ],
        whyRecommended:
          "Espas travay etidyan ak ekip modèn yo : yon sèl aplikasyon pou òganize tout.",
      },
      fr: {
        description:
          "Notes, wikis, bases de données et gestion de projets dans un seul espace de travail.",
        longDescription:
          "Notion remplace dix outils par un : pages liées, bases de données flexibles, templates pour cours, projets ou budgets. Le plan personnel gratuit est très généreux, et des milliers de modèles communautaires accélèrent chaque démarrage.",
        features: [
          "Pages et bases de données liées",
          "Milliers de templates gratuits",
          "Collaboration temps réel",
          "Plan gratuit très généreux",
        ],
        whyRecommended:
          "L'espace de travail des étudiants et des équipes modernes : une seule application pour tout organiser.",
      },
      en: {
        description: "Notes, wikis, databases and project management in one workspace.",
        longDescription:
          "Notion replaces ten tools with one: linked pages, flexible databases, templates for courses, projects or budgets. The free personal plan is very generous, and thousands of community templates speed up every start.",
        features: [
          "Linked pages and databases",
          "Thousands of free templates",
          "Real-time collaboration",
          "Very generous free plan",
        ],
        whyRecommended:
          "The workspace of modern students and teams: one app to organise everything.",
      },
    },
  },
  {
    slug: "obsidian",
    name: "Obsidian",
    category: "productivite",
    type: "logiciel",
    level: "tous",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://obsidian.md",
    domain: "obsidian.md",
    tags: [
      "notes",
      "knowledge base",
      "markdown",
      "privé",
      "second brain",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Yon kane nòt ki pwisan an Markdown, prive e konekte an rezo konesans.",
        longDescription:
          "Obsidian estoke nòt ou nan fichye Markdown lokal — anyen pa fèmen nan yon cloud propriétè. Lyen ant nòt yo konstwi yon graf konesans pèsonèl, ou ka pwolonje ak dè milye plugin kominotè gratis.",
        features: [
          "Nòt Markdown lokal, prive",
          "Graf konesans vizyèl",
          "Dè milye plugin gratis",
          "Gratis pou itilizasyon pèsonèl",
        ],
        whyRecommended:
          "Pou w bati yon memwa pèsonèl ki dourable san w depann de yon sèvis an liy, Obsidian se referans la.",
      },
      fr: {
        description:
          "Un carnet de notes puissant en Markdown, privé et lié en réseau de connaissances.",
        longDescription:
          "Obsidian stocke vos notes en fichiers Markdown locaux — rien n'est enfermé dans le cloud propriétaire. Les liens entre notes construisent un graphe de connaissances personnel, extensible par des milliers de plugins communautaires gratuits.",
        features: [
          "Notes Markdown locales, privées",
          "Graphe de connaissances visuel",
          "Milliers de plugins gratuits",
          "Gratuit pour un usage personnel",
        ],
        whyRecommended:
          "Pour bâtir une mémoire personnelle durable sans dépendre d'un service en ligne, Obsidian est la référence.",
      },
      en: {
        description:
          "A powerful Markdown note vault, private and linked as a knowledge network.",
        longDescription:
          "Obsidian stores your notes as local Markdown files — nothing is locked in a proprietary cloud. Links between notes build a personal knowledge graph, extensible with thousands of free community plugins.",
        features: [
          "Local, private Markdown notes",
          "Visual knowledge graph",
          "Thousands of free plugins",
          "Free for personal use",
        ],
        whyRecommended:
          "To build a durable personal memory without depending on an online service, Obsidian is the reference.",
      },
    },
  },
  {
    slug: "trello",
    name: "Trello",
    category: "productivite",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://trello.com",
    domain: "trello.com",
    tags: [
      "kanban",
      "gestion de projet",
      "tâches",
      "organisation",
      "équipe",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Òganize pwojè ou nan tablo kanban senp, vizyèl e pataje.",
        longDescription:
          "Trello òganize travay la nan kat ou deplase ant kolòn : pou fè, an kours, fini. Sifizan senp pou yon pwojè pèsonèl, sifizan konplè pou yon ti ekip — ak yon plan gratis ki kouvri esansyèl la.",
        features: [
          "Tablo kanban vizyèl",
          "Kat ak chèklist ak dat",
          "Pataj ekip fasil",
          "Plan gratis ki sifi",
        ],
        whyRecommended:
          "Metòd ki fè pwojè vin vizib : nan yon kou dèyè w wè kote chak tach ye.",
      },
      fr: {
        description:
          "Organiser ses projets en tableaux kanban simples, visuels et partagés.",
        longDescription:
          "Trello organise le travail en cartes déplacées entre colonnes : à faire, en cours, fait. Suffisamment simple pour un projet personnel, suffisamment complet pour une petite équipe — avec un plan gratuit qui couvre l'essentiel.",
        features: [
          "Tableaux kanban visuels",
          "Cartes avec checklists et dates",
          "Partage en équipe facile",
          "Plan gratuit suffisant",
        ],
        whyRecommended:
          "La méthode qui rend les projets visibles : on voit d'un coup d'œil où en est chaque tâche.",
      },
      en: {
        description: "Organise projects into simple, visual, shared kanban boards.",
        longDescription:
          "Trello organises work as cards moved between columns: to do, doing, done. Simple enough for a personal project, complete enough for a small team — with a free plan covering the essentials.",
        features: [
          "Visual kanban boards",
          "Cards with checklists and dates",
          "Easy team sharing",
          "Free plan is enough",
        ],
        whyRecommended:
          "The method that makes projects visible: one glance shows where every task stands.",
      },
    },
  },
  {
    slug: "godot",
    name: "Godot Engine",
    category: "gaming",
    type: "logiciel",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://godotengine.org",
    domain: "godotengine.org",
    tags: [
      "jeux vidéo",
      "game dev",
      "moteur de jeu",
      "open source",
      "2d",
      "3d",
    ],
    popular: true,
    dateAdded: "2026-10-30",
    text: {
      ht: {
        description:
          "Motè jwèt open source e gratis pou kreye jwèt 2D ak 3D, san royalty.",
        longDescription:
          "Godot se yon motè konplè — sèn, fizik, animasyon, script GDScript ki pròch Python — devlope pa yon kominote open source. Li 100 % gratis, san royalty ni kondisyon : sa ou kreye se ou menm ki posede l tout antye.",
        features: [
          "100 % gratis, open source",
          "Pa gen royalty sou lavan yo",
          "GDScript senp pou aprann",
          "Editè lejè, miltiplatfòm",
        ],
        whyRecommended:
          "Pi bon pwen antre gratis nan game dev : yon vrè motè, yon vrè kominote, zewo kout.",
      },
      fr: {
        description:
          "Moteur de jeu open source et gratuit pour créer des jeux 2D et 3D, sans royalties.",
        longDescription:
          "Godot est un moteur complet — scène, physique, animations, scripts GDScript proche de Python — développé par une communauté open source. Il est 100 % gratuit, sans royalties ni conditions : ce qu'on crée nous appartient entièrement.",
        features: [
          "100 % gratuit, open source",
          "Aucune royalty sur les ventes",
          "GDScript simple à apprendre",
          "Éditeur léger, multiplateforme",
        ],
        whyRecommended:
          "Le meilleur point d'entrée gratuit dans le game dev : un vrai moteur, une vraie communauté, zéro coût.",
      },
      en: {
        description:
          "The open source, royalty-free game engine for building 2D and 3D games.",
        longDescription:
          "Godot is a complete engine — scenes, physics, animation, Python-like GDScript scripting — developed by an open source community. It's 100 % free, with no royalties or conditions: what you create belongs entirely to you.",
        features: [
          "100 % free, open source",
          "No royalties on sales",
          "Easy-to-learn GDScript",
          "Light, cross-platform editor",
        ],
        whyRecommended:
          "The best free entry point into game dev: a real engine, a real community, zero cost.",
      },
    },
  },
  {
    slug: "itch-io",
    name: "itch.io",
    category: "gaming",
    type: "site",
    level: "tous",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://itch.io",
    domain: "itch.io",
    tags: [
      "jeux indés",
      "assets de jeux",
      "distribution",
      "communauté",
      "game dev",
    ],
    dateAdded: "2026-11-06",
    text: {
      ht: {
        description:
          "Vitrin jwèt endepandan yo : jwe dè milye jwèt gratis, pibliye pa ou yo.",
        longDescription:
          "itch.io se platfòm kreyatè jwèt endepandan yo : dè milye jwèt gratis oswa peye-sa-w-vle, asset, zouti ak jam kreyasyon. Nou jwe la, nou pibliye la, nou jwenn yon kominote ki vrèman kòmante.",
        features: [
          "Dè milye jwèt gratis",
          "Piblikasyon ak pri lib",
          "Asset ak zouti game dev",
          "Game jam regilye",
        ],
        whyRecommended:
          "Pi bon kote pou dekouvri game dev reyèl — e pou pibliye premye jwèt ou devan yon piblik ki gen kè.",
      },
      fr: {
        description:
          "La vitrine des jeux indépendants : jouer à des milliers de jeux gratuits, publier les siens.",
        longDescription:
          "itch.io est la plateforme des créateurs de jeux indépendants : milliers de jeux gratuits ou pay-what-you-want, assets, outils et jams de création. On y joue, on y publie, on y trouve une communauté qui commente vraiment.",
        features: [
          "Milliers de jeux gratuits",
          "Publication avec prix libre",
          "Assets et outils pour game dev",
          "Game jams régulières",
        ],
        whyRecommended:
          "Le meilleur endroit pour découvrir le game dev réel — et pour publier son premier jeu devant un public bienveillant.",
      },
      en: {
        description:
          "The indie games showcase: play thousands of free games, publish your own.",
        longDescription:
          "itch.io is the platform of independent game creators: thousands of free or pay-what-you-want games, assets, tools and creation jams. You play there, you publish there, and you find a community that actually comments.",
        features: [
          "Thousands of free games",
          "Flexible pricing on publishing",
          "Assets and tools for game dev",
          "Regular game jams",
        ],
        whyRecommended:
          "The best place to discover real game dev — and to publish a first game in front of a kind audience.",
      },
    },
  },
];
