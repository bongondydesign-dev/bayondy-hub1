import type { Resource } from "./resources";

/**
 * CATALOGUE 2/3 — Développement, Création, Études.
 * Uniquement des services réels, liens officiels vérifiés.
 */
export const CATALOG_DEV_LIFE: Resource[] = [
  {
    slug: "vscode",
    name: "Visual Studio Code",
    category: "developpement",
    type: "logiciel",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://code.visualstudio.com",
    domain: "code.visualstudio.com",
    tags: [
      "éditeur de code",
      "développement",
      "programmation",
      "ide",
      "gratuit",
    ],
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Editè kòd gratis ki pi sèvi nan mond lan, ou ka pwolonje pou chak langaj.",
        longDescription:
          "VS Code se editè referans devlopè yo : lejè, rapid, e pwolonje pa dè milye extansyon — langaj, tèm, zouti IA. Li gratis, Microsoft kenbe l, e li gen dokimantasyon nan anpil lang.",
        features: [
          "Gratis e miltiplatfòm",
          "Dè milye extansyon",
          "Terminal ak debigè entegre",
          "Sipò pou chak langaj",
        ],
        whyRecommended:
          "Premye zouti pou enstale lè w aprann pwogram : se li majorite ekip teknik yo vrèman sèvi ak.",
      },
      fr: {
        description:
          "L'éditeur de code gratuit le plus utilisé au monde, extensible pour chaque langage.",
        longDescription:
          "VS Code est l'éditeur de référence des développeurs : léger, rapide, et extensible par des milliers d'extensions — langages, thèmes, outils IA. Il est gratuit, maintenu par Microsoft et documenté en plusieurs langues.",
        features: [
          "Gratuit et multiplateforme",
          "Des milliers d'extensions",
          "Terminal et débogueur intégrés",
          "Support de chaque langage",
        ],
        whyRecommended:
          "Premier outil à installer pour apprendre à programmer : celui que la majorité des équipes techniques utilisent vraiment.",
      },
      en: {
        description:
          "The most used free code editor in the world, extensible for every language.",
        longDescription:
          "VS Code is the developers' reference editor: light, fast, and extendable with thousands of extensions — languages, themes, AI tools. It's free, maintained by Microsoft and documented in many languages.",
        features: [
          "Free and cross-platform",
          "Thousands of extensions",
          "Built-in terminal and debugger",
          "Support for every language",
        ],
        whyRecommended:
          "The first tool to install when learning to code: the one most tech teams actually use.",
      },
    },
  },
  {
    slug: "github",
    name: "GitHub",
    category: "developpement",
    type: "outil",
    level: "intermediaire",
    languages: ["en"],
    pricing: "freemium",
    url: "https://github.com",
    domain: "github.com",
    tags: ["git", "versioning", "code", "open source", "portfolio", "hébergement"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Platfòm mondyal kòd la : swiv vèsyon pwojè ou, kolabore e pibliye sit gratis.",
        longDescription:
          "GitHub heberge milyo pwojè open source e pèmèt w swiv istori kòd ou, kolabore e montre travay ou. GitHub Pages heberge sit estatik gratis — yon pòtfolyo teknik an vitrin.",
        features: [
          "Kontwòl vèsyon Git konplè",
          "Pages gratis pou sit estatik",
          "Kolaborasyon ak revizyon kòd",
          "Aksè open source mondyal",
        ],
        whyRecommended:
          "Yon pwofil GitHub aktif vle di pi bon pase yon CV : se prèv dirèk pou sa w konnen konstwi.",
      },
      fr: {
        description:
          "La plateforme mondiale du code : versionner ses projets, collaborer et publier des sites gratuits.",
        longDescription:
          "GitHub héberge des millions de projets open source et permet de suivre l'historique de son code, de collaborer et de montrer son travail. GitHub Pages y héberge des sites statiques gratuitement — un portfolio technique en vitrine.",
        features: [
          "Contrôle de version Git complet",
          "Pages gratuites pour sites statiques",
          "Collaboration et revues de code",
          "Accès à l'open source mondial",
        ],
        whyRecommended:
          "Un profil GitHub actif vaut mieux qu'un CV : c'est la preuve directe de ce que vous savez construire.",
      },
      en: {
        description:
          "The world's code platform: version your projects, collaborate and publish free websites.",
        longDescription:
          "GitHub hosts millions of open source projects and lets you track your code's history, collaborate and showcase your work. GitHub Pages serves static sites for free — a technical portfolio on display.",
        features: [
          "Full Git version control",
          "Free static hosting with Pages",
          "Collaboration and code review",
          "Access to global open source",
        ],
        whyRecommended:
          "An active GitHub profile beats a CV: it's direct proof of what you can build.",
      },
    },
  },
  {
    slug: "mdn",
    name: "MDN Web Docs",
    category: "developpement",
    type: "ressource",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://developer.mozilla.org",
    domain: "developer.mozilla.org",
    tags: ["documentation", "html", "css", "javascript", "web", "référence"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Dokimantasyon referans web la : HTML, CSS ak JavaScript, esplike ak egzanp.",
        longDescription:
          "MDN se bib devlopè web yo, Mozilla kenbe l : chak baliz, chak pwopriyete CSS ak chak API JavaScript dokimante la, ak egzanp ou ka egzekite ak gid aprantisaj estriktire. Gwo pati a tradwi an fransè.",
        features: [
          "Referans konplè HTML/CSS/JS",
          "Egzanp entèaktif",
          "Gid aprantisaj estriktire",
          "Dokimantasyon pasyèlman an fransè",
        ],
        whyRecommended:
          "Lè yon sentaks echape w, ou pa chache sou yon fowòm : w verifye sou MDN, sous ki genyen navigatè yo respekte.",
      },
      fr: {
        description:
          "La documentation de référence du web : HTML, CSS et JavaScript, expliqués avec exemples.",
        longDescription:
          "MDN est la bible des développeurs web, maintenue par Mozilla : chaque balise, chaque propriété CSS et chaque API JavaScript y est documentée, avec des exemples exécutables et des guides d'apprentissage. Une grande partie est traduite en français.",
        features: [
          "Référence complète HTML/CSS/JS",
          "Exemples interactifs",
          "Guides d'apprentissage structurés",
          "Documentation partiellement en français",
        ],
        whyRecommended:
          "Quand une syntaxe échappe, on ne cherche pas sur un forum : on vérifie sur MDN, la source que les navigateurs eux-mêmes respectent.",
      },
      en: {
        description:
          "The web's reference documentation: HTML, CSS and JavaScript, explained with examples.",
        longDescription:
          "MDN is the web developer's bible, maintained by Mozilla: every tag, CSS property and JavaScript API is documented, with runnable examples and structured learning guides. Much of it is translated into French.",
        features: [
          "Complete HTML/CSS/JS reference",
          "Interactive examples",
          "Structured learning guides",
          "Partly translated into French",
        ],
        whyRecommended:
          "When syntax slips away, you don't search a forum: you check MDN, the source browsers themselves follow.",
      },
    },
  },
  {
    slug: "freecodecamp",
    name: "freeCodeCamp",
    category: "developpement",
    type: "cours",
    level: "debutant",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://www.freecodecamp.org",
    domain: "freecodecamp.org",
    tags: [
      "apprendre à programmer",
      "cours gratuits",
      "certificats",
      "web",
      "curriculum",
    ],
    recommended: true,
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Aprann pwogram gratis, nan pratik, ak yon pawkomplè konplè ak sètifika.",
        longDescription:
          "freeCodeCamp ofri yon pawkomplè konplè — HTML/CSS, JavaScript, Python, done — totalman gratis e 100 % pratik : ou kode dirèkteman nan navigatè a, pwojè apre pwojè, e w jwenn sètifika resètè konnen.",
        features: [
          "Pawkomplè 100 % gratis",
          "Aprantisaj pa pwojè reyèl",
          "Sètifika nan fen chak pawkou",
          "Kominote mondyal k'ap ede chak lòt",
        ],
        whyRecommended:
          "Chemen gratis ki pi pwouve pou vin devlopè : dè milye karyè te kòmanse isit.",
      },
      fr: {
        description:
          "Apprendre la programmation gratuitement, par la pratique, avec un parcours complet et des certificats.",
        longDescription:
          "freeCodeCamp propose un curriculum complet — HTML/CSS, JavaScript, Python, données — entièrement gratuit et 100 % pratique : on code directement dans le navigateur, projet après projet, et on obtient des certificats reconnus par des recruteurs.",
        features: [
          "Curriculum 100 % gratuit",
          "Apprentissage par projets réels",
          "Certificats à la fin de chaque parcours",
          "Communauté mondiale d'entraide",
        ],
        whyRecommended:
          "Le chemin gratuit le plus éprouvé vers le métier de développeur : des milliers de carrières ont commencé ici.",
      },
      en: {
        description:
          "Learn to code for free, by practising, with a full curriculum and certificates.",
        longDescription:
          "freeCodeCamp offers a complete curriculum — HTML/CSS, JavaScript, Python, data — entirely free and 100 % hands-on: you code right in the browser, project after project, and earn certificates recruiters recognise.",
        features: [
          "100 % free curriculum",
          "Learning through real projects",
          "Certificates per track",
          "Worldwide mutual-aid community",
        ],
        whyRecommended:
          "The most proven free path into development: thousands of careers started here.",
      },
    },
  },
  {
    slug: "odin-project",
    name: "The Odin Project",
    category: "developpement",
    type: "cours",
    level: "debutant",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://www.theodinproject.com",
    domain: "theodinproject.com",
    tags: [
      "apprendre à programmer",
      "curriculum",
      "fullstack",
      "web dev",
      "open source",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Yon pawkou open source konplè pou vin devlopè web fullstack, depi zewo.",
        longDescription:
          "The Odin Project se yon pawkou open source ki mache depi baz web la rive JavaScript, React ak Node.js. Li pa tini w pou w men : w enstale anviwònman ou, w li vrè dokimantasyon an, w konstwi vrè pwojè — tankou nan travay.",
        features: [
          "Pawkou open source e gratis",
          "Pwojè pòtfolyo konkrè",
          "Depi baz HTML rive fullstack",
          "Kominote Discord aktif",
        ],
        whyRecommended:
          "Pou moun ki vle vrèman konprann pito pase swiv tito, se fòmasyon gratis ki pi rijè.",
      },
      fr: {
        description:
          "Un curriculum open source complet pour devenir développeur web fullstack, de zéro.",
        longDescription:
          "The Odin Project est un parcours open source qui va des bases du web jusqu'à JavaScript, React et Node.js. Il ne vous tient pas la main : on installe son environnement, on lit la vraie documentation, on construit de vrais projets — comme en entreprise.",
        features: [
          "Curriculum open source et gratuit",
          "Projets portfolio concrets",
          "De la base HTML au fullstack",
          "Communauté Discord active",
        ],
        whyRecommended:
          "Pour ceux qui veulent comprendre vraiment plutôt que suivre des tutos, c'est la formation gratuite la plus rigoureuse.",
      },
      en: {
        description:
          "A complete open source curriculum to become a fullstack web developer, from zero.",
        longDescription:
          "The Odin Project is an open source path from web basics to JavaScript, React and Node.js. It doesn't hold your hand: you set up your environment, read real documentation and build real projects — just like on the job.",
        features: [
          "Free, open source curriculum",
          "Concrete portfolio projects",
          "From HTML basics to fullstack",
          "Active Discord community",
        ],
        whyRecommended:
          "For those who want to truly understand rather than follow tutorials, it's the most rigorous free training.",
      },
    },
  },
  {
    slug: "davinci-resolve",
    name: "DaVinci Resolve",
    category: "creation",
    type: "logiciel",
    level: "intermediaire",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://www.blackmagicdesign.com/products/davinciresolve",
    domain: "blackmagicdesign.com",
    tags: [
      "montage vidéo",
      "étalonnage",
      "vidéo",
      "cinéma",
      "éditeur vidéo",
    ],
    recommended: true,
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Lojisyèl montaj ak talonaj nivo pwofesyonèl, ak yon vèsyon gratis konplè.",
        longDescription:
          "DaVinci Resolve se estanda Hollywood nan talonaj, ak montaj, efè, odyo ak talonaj nan yon sèl lojisyèl. Vèsyon gratis la tonbe konplè : li sifi pou YouTuber ak kout metaj ki egzijan.",
        features: [
          "Montaj miltipis avanse",
          "Talonaj pwofesyonèl",
          "Fairlight odyo entegre",
          "Vèsyon gratis konplè",
        ],
        whyRecommended:
          "Lojisyèl estyo yo itilize a, ofri an vèsyon gratis : pi serye pòt antre pou montaj videyo.",
      },
      fr: {
        description:
          "Logiciel de montage et d'étalonnage de niveau professionnel, avec une version gratuite complète.",
        longDescription:
          "DaVinci Resolve est le standard hollywoodien de l'étalonnage, avec montage, effets, audio et étalonnage dans un seul logiciel. La version gratuite est étonnamment complète : elle suffit pour des YouTubeurs et des courts-métrages exigeants.",
        features: [
          "Montage multipiste avancé",
          "Étalonnage professionnel",
          "Fairlight audio intégré",
          "Version gratuite complète",
        ],
        whyRecommended:
          "Le logiciel qu'utilisent les studios, offert en version gratuite : la porte d'entrée la plus sérieuse vers le montage vidéo.",
      },
      en: {
        description:
          "Professional-grade editing and colour grading software, with a full free version.",
        longDescription:
          "DaVinci Resolve is Hollywood's colour standard, with editing, effects, audio and grading in one application. The free version is remarkably complete: enough for demanding YouTubers and short films.",
        features: [
          "Advanced multitrack editing",
          "Professional colour grading",
          "Built-in Fairlight audio",
          "Complete free version",
        ],
        whyRecommended:
          "The software studios rely on, offered free: the most serious gateway into video editing.",
      },
    },
  },
  {
    slug: "capcut",
    name: "CapCut",
    category: "creation",
    type: "outil",
    level: "debutant",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.capcut.com",
    domain: "capcut.com",
    tags: [
      "montage vidéo",
      "réseaux sociaux",
      "tiktok",
      "reels",
      "mobile",
    ],
    dateAdded: "2026-11-30",
    text: {
      ht: {
        description:
          "Montaj videyo senp e rapid, panse pou TikTok, Reels ak Shorts, sou mobil ak PC.",
        longDescription:
          "CapCut fè montaj vin aksesib : soutitè otomatik, tranzisyon, efè ak mizik nan kèk jès. Vèsyon gratis la kouvri esansyèl la ; kèk fonksyon avanse pase pa abònman Pro a.",
        features: [
          "Soutitè otomatik",
          "Modèl tandans pare pou sèvi",
          "Mobil ak òdinatè",
          "Ekspòt adapte pou rezo yo",
        ],
        whyRecommended:
          "Pou pibliye regilyèman videyo kout san gwo aprantisaj, CapCut se pi efikas chemen kout la.",
      },
      fr: {
        description:
          "Montage vidéo simple et rapide, pensé pour TikTok, Reels et Shorts, sur mobile et PC.",
        longDescription:
          "CapCut rend le montage accessible : sous-titres automatiques, transitions, effets et musiques en quelques gestes. La version gratuite couvre l'essentiel ; certaines fonctions avancées passent par l'abonnement Pro.",
        features: [
          "Sous-titres automatiques",
          "Modèles tendances prêts à l'emploi",
          "Mobile et ordinateur",
          "Export adapté aux réseaux",
        ],
        whyRecommended:
          "Pour publier régulièrement des vidéos courtes sans courbe d'apprentissage, CapCut est le raccourci le plus efficace.",
      },
      en: {
        description:
          "Simple, fast video editing built for TikTok, Reels and Shorts, on mobile and desktop.",
        longDescription:
          "CapCut makes editing accessible: auto captions, transitions, effects and music in a few gestures. The free tier covers the essentials; some advanced features sit behind the Pro subscription.",
        features: [
          "Automatic captions",
          "Ready-made trend templates",
          "Mobile and desktop",
          "Exports tuned for social",
        ],
        whyRecommended:
          "To publish short videos regularly without a learning curve, CapCut is the most effective shortcut.",
      },
    },
  },
  {
    slug: "pixabay",
    name: "Pixabay",
    category: "creation",
    type: "site",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://pixabay.com",
    domain: "pixabay.com",
    tags: [
      "images libres",
      "vidéos libres",
      "musiques",
      "sons",
      "gratuit",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description: "Foto, videyo, mizik ak efè son lib dwa, nan yon sèl kote.",
        longDescription:
          "Pixabay rasanble milyo imaj, klip videyo, mizik ak son an lisans lib. Yon sèl rechèch kouvri tout kalite asset, sa ki fè l bwat resous ideyal pou montè ak kreyatè kontni.",
        features: [
          "Imaj, videyo, mizik, son",
          "Lisans lib, itilizasyon komèsyal",
          "Rechèch pa kalite asset",
          "Pa gen atribisyon ki nesesè",
        ],
        whyRecommended:
          "Yon sèl platfòm pou tout sa k ap ilistre videyo ou, vizyèl ou ak prezantasyon ou — gratis.",
      },
      fr: {
        description:
          "Photos, vidéos, musiques et effets sonores libres de droits, en un seul endroit.",
        longDescription:
          "Pixabay regroupe des millions d'images, de clips vidéo, de musiques et de sons sous licence libre. Une seule recherche couvre tous les types d'assets, ce qui en fait la boîte à ressources idéale pour les monteurs et les créateurs de contenu.",
        features: [
          "Images, vidéos, musique, sons",
          "Licence libre, usage commercial",
          "Recherche par type d'asset",
          "Aucune attribution requise",
        ],
        whyRecommended:
          "Une seule plateforme pour tout ce qui illustrera vos vidéos, vos visuels et vos présentations — gratuitement.",
      },
      en: {
        description: "Royalty-free photos, videos, music and sound effects, in one place.",
        longDescription:
          "Pixabay gathers millions of images, video clips, music tracks and sounds under a free licence. One search covers every asset type, making it the ideal resource box for editors and content creators.",
        features: [
          "Images, video, music, sounds",
          "Free licence, commercial use OK",
          "Search per asset type",
          "No attribution required",
        ],
        whyRecommended:
          "One platform for everything that will illustrate your videos, visuals and decks — free.",
      },
    },
  },
  {
    slug: "khan-academy",
    name: "Khan Academy",
    category: "etudes",
    type: "cours",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://fr.khanacademy.org",
    domain: "fr.khanacademy.org",
    tags: [
      "maths",
      "sciences",
      "cours en ligne",
      "études",
      "gratuit",
      "scolaire",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Kout gratis matematik, syans ak plis ankò, depi primè rive inivèsite, ak egzèsis.",
        longDescription:
          "Khan Academy se yon asosyasyon san rezim pwofi ki misyon edikasyon gratis pou tout moun. Videyo kout, egzèsis koreje ak swiv pwogresyon kouvri matematik, syans, enfòmatik ak ekonomi — an fransè sou fr.khanacademy.org.",
        features: [
          "Totalman gratis, san piblisite",
          "Egzèsis ak koriksyon",
          "Pwogresyon swiv pa matyè",
          "Kontni tradwi an fransè",
        ],
        whyRecommended:
          "Konpayon etid ki pi fyab : lè yon chapit bloke nan lekòl, nou reprike l isit nan pwòp ritm nou.",
      },
      fr: {
        description:
          "Des cours gratuits de maths, sciences et plus, du primaire à l'université, avec exercices.",
        longDescription:
          "Khan Academy est une association à but non lucratif dont la mission est l'éducation gratuite pour tous. Vidéos courtes, exercices corrigés et suivi de progression couvrent maths, sciences, informatique et économie — en français sur fr.khanacademy.org.",
        features: [
          "Entièrement gratuit, sans pub",
          "Exercices avec corrections",
          "Progression suivie par matière",
          "Contenus traduits en français",
        ],
        whyRecommended:
          "Le compagnon d'études le plus fiable : quand un chapitre bloque à l'école, il se retient ici à son rythme.",
      },
      en: {
        description:
          "Free courses in maths, science and more, from primary school to university, with exercises.",
        longDescription:
          "Khan Academy is a non-profit whose mission is free education for everyone. Short videos, corrected exercises and progress tracking cover maths, science, computing and economics — French content at fr.khanacademy.org.",
        features: [
          "Entirely free, no ads",
          "Exercises with solutions",
          "Progress tracked per subject",
          "Content translated into French",
        ],
        whyRecommended:
          "The most reliable study companion: when a school chapter won't stick, it gets relearned here at your own pace.",
      },
    },
  },
  {
    slug: "duolingo",
    name: "Duolingo",
    category: "etudes",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.duolingo.com",
    domain: "duolingo.com",
    tags: ["langues", "anglais", "espagnol", "apprentissage", "quotidien"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Aprann yon lang chak jou pa ti leson ou jwe tankou yon jwèt.",
        longDescription:
          "Duolingo kape aprantisaj lang yo nan leson kèk minit, ak jwèt ak repetisyon espase. Angle, panyòl, fransè ak anpil lòt : vèsyon gratis la sifi pou yon pratik chak jou serye.",
        features: [
          "Leson kout ki motive",
          "Plis pase 40 lang",
          "Rapèl ak seri chak jou",
          "Gratis pou esansyèl la",
        ],
        whyRecommended:
          "Regilarite fè plis pase entansite : Duolingo enstale abitid chak jou ke angle a egzije.",
      },
      fr: {
        description:
          "Apprendre une langue chaque jour par petites leçons jouées comme un jeu.",
        longDescription:
          "Duolingo découpe l'apprentissage des langues en leçons de quelques minutes, avec gamification et répétition espacée. Anglais, espagnol, français et bien d'autres : la version gratuite suffit pour une pratique quotidienne sérieuse.",
        features: [
          "Leçons courtes et motivantes",
          "Plus de 40 langues",
          "Rappels et séries quotidiennes",
          "Gratuit pour l'essentiel",
        ],
        whyRecommended:
          "La régularité fait plus que l'intensité : Duolingo installe l'habitude quotidienne que l'anglais exige.",
      },
      en: {
        description: "Learn a language daily through short, game-like lessons.",
        longDescription:
          "Duolingo breaks language learning into minutes-long lessons with gamification and spaced repetition. English, Spanish, French and many more: the free tier is enough for serious daily practice.",
        features: [
          "Short, motivating lessons",
          "40+ languages",
          "Streaks and daily reminders",
          "Free for the essentials",
        ],
        whyRecommended:
          "Consistency beats intensity: Duolingo installs the daily habit English demands.",
      },
    },
  },
  {
    slug: "anki",
    name: "Anki",
    category: "etudes",
    type: "logiciel",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://apps.ankiweb.net",
    domain: "apps.ankiweb.net",
    tags: [
      "mémorisation",
      "cartes mémoire",
      "révision",
      "examens",
      "spaced repetition",
    ],
    dateAdded: "2026-10-24",
    text: {
      ht: {
        description:
          "Sistèm kat memwa a repetisyon espase, ki pa ka manke pou egzamen yo.",
        longDescription:
          "Anki kalkile pou chak kat egzak moman ki fèt pou w revize l pou l rete nan memwa. Se zam etidyan medsin ak aprenan lang yo : pakè pataje yo kouvri dè milye matyè, e vèsyon web la gratis.",
        features: [
          "Repetisyon espase otomatik",
          "Dè milye pakè pataje",
          "Senkronizasyon miltiaparey",
          "Vèsyon web gratis",
        ],
        whyRecommended:
          "Pou w genyen bagay nan memwa pou lontan — vokabilè, fòmil, definisyon — Anki se matematikman ki pi efikas.",
      },
      fr: {
        description:
          "Le système de cartes mémoire à répétition espacée, incontournable pour les examens.",
        longDescription:
          "Anki calcule pour chaque carte le moment exact où elle doit être revue pour rester en mémoire. C'est l'arme des étudiants en médecine et des apprenants de langues : ses paquets partagés couvrent des milliers de matières, et la version web est gratuite.",
        features: [
          "Répétition espacée automatique",
          "Milliers de paquets partagés",
          "Synchronisation multi-appareils",
          "Version web gratuite",
        ],
        whyRecommended:
          "Pour retenir durablement — vocabulaire, formules, définitions — Anki est mathématiquement le plus efficace.",
      },
      en: {
        description: "The spaced-repetition flashcard system, essential for exams.",
        longDescription:
          "Anki computes the exact moment each card should be reviewed to stay in memory. It's the weapon of choice for medical students and language learners: shared decks cover thousands of subjects, and the web version is free.",
        features: [
          "Automatic spaced repetition",
          "Thousands of shared decks",
          "Cross-device sync",
          "Free web version",
        ],
        whyRecommended:
          "For durable retention — vocabulary, formulas, definitions — Anki is mathematically the most efficient.",
      },
    },
  },
];
