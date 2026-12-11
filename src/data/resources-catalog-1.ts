import type { Resource } from "./resources";

/**
 * CATALOGUE 1/3 — IA, Web, Design.
 * Uniquement des services réels, liens officiels vérifiés.
 */
export const CATALOG_EDUCATION: Resource[] = [
  {
    slug: "chatgpt",
    name: "ChatGPT",
    category: "ia",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://chatgpt.com",
    domain: "chatgpt.com",
    tags: [
      "ia",
      "ai",
      "assistant",
      "conversation",
      "écriture",
      "chatbot",
      "gpt",
      "openai",
      "productivité",
    ],
    recommended: true,
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Asistan konvèsasyon OpenAI pou w redije, rezime, tradwi, aprann e rezoud pwoblèm chak jou.",
        longDescription:
          "ChatGPT se yon asistan IA ki reponn kesyon, redije e korije tèks, eksplike konsèp e ede w nan kòd. Vèsyon gratis la bay aksè modèl estanda a ; abònman yo louve modèl ki pi pisan ak limit ki pi lajè.",
        features: [
          "Redaksyon ak koriksyon tèks",
          "Eksplikasyon ak rezime dokiman",
          "Èd pou kòd ak debogaj",
          "Traduksyon ak refòmilasyon",
        ],
        whyRecommended:
          "Se kouto sisas IA la : pou yon etidyan, yon freelance oswa yon kreyatè, li fè w genyen anpil tan sou travay chak jou.",
      },
      fr: {
        description:
          "Assistant conversationnel d'OpenAI pour rédiger, résumer, traduire, apprendre et résoudre des problèmes au quotidien.",
        longDescription:
          "ChatGPT est un assistant IA qui répond aux questions, rédige et corrige des textes, explique des concepts et aide à programmer. La version gratuite donne accès au modèle standard ; les abonnements débloquent des modèles plus puissants et des limites élargies.",
        features: [
          "Rédaction et correction de textes",
          "Explications et résumés de documents",
          "Aide au code et au débogage",
          "Traduction et reformulation",
        ],
        whyRecommended:
          "C'est le couteau suisse de l'IA : pour un étudiant, un freelance ou un créateur, il fait gagner un temps considérable sur les tâches du quotidien.",
      },
      en: {
        description:
          "OpenAI's conversational assistant to write, summarize, translate, learn and solve everyday problems.",
        longDescription:
          "ChatGPT is an AI assistant that answers questions, drafts and proofreads text, explains concepts and helps with code. The free tier gives access to the standard model; subscriptions unlock more powerful models and wider limits.",
        features: [
          "Writing and proofreading",
          "Explanations and document summaries",
          "Coding and debugging help",
          "Translation and rephrasing",
        ],
        whyRecommended:
          "It's the AI Swiss Army knife: for a student, a freelancer or a creator, it saves a huge amount of time on everyday tasks.",
      },
    },
  },
  {
    slug: "claude",
    name: "Claude",
    category: "ia",
    type: "outil",
    level: "tous",
    languages: ["en"],
    pricing: "freemium",
    url: "https://claude.ai",
    domain: "claude.ai",
    tags: [
      "ia",
      "ai",
      "assistant",
      "rédaction",
      "analyse",
      "anthropic",
      "conversation",
      "code",
    ],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Asistan IA Anthropic, li renome pou kalite redaksyon li, analiz dokiman long ak èd nan kòd.",
        longDescription:
          "Claude fè pi byen nan redaksyon ki swen, analiz long dokiman ak pwogramasyon. Ou ka enpòte fichye pou w jwenn rezime, sentèz ak repons ak sous. Sèvi gratis la limite chak jou ; abònman an elaji l.",
        features: [
          "Redaksyon natirèl e estriktire",
          "Analiz dokiman long",
          "Serye èd pou kòd",
          "Repons niyanse ak sous",
        ],
        whyRecommended:
          "Pou w redije yon rapò, analyze yon PDF 40 paj oswa debogaje kòd, Claude se youn nan asistan ki pi fyab kounye a.",
      },
      fr: {
        description:
          "Assistant IA d'Anthropic, réputé pour la qualité de sa rédaction, son analyse de documents longs et son aide au code.",
        longDescription:
          "Claude excelle dans la rédaction soignée, l'analyse de longs documents et la programmation. On peut lui importer des fichiers pour obtenir résumés, synthèses et réponses sourcées. L'usage gratuit est limité chaque jour ; l'abonnement l'élargit.",
        features: [
          "Rédaction naturelle et structurée",
          "Analyse de documents longs",
          "Aide au code sérieuse",
          "Réponses nuancées et sourcées",
        ],
        whyRecommended:
          "Pour rédiger un rapport, analyser un PDF de 40 pages ou déboguer du code, Claude est l'un des assistants les plus fiables du moment.",
      },
      en: {
        description:
          "Anthropic's AI assistant, known for high-quality writing, long-document analysis and coding help.",
        longDescription:
          "Claude excels at careful writing, analysing long documents and programming. You can import files to get summaries, synthesis and sourced answers. Free usage is limited daily; the subscription widens it.",
        features: [
          "Natural, structured writing",
          "Long-document analysis",
          "Serious coding assistance",
          "Nuanced, sourced answers",
        ],
        whyRecommended:
          "To draft a report, analyse a 40-page PDF or debug code, Claude is one of the most reliable assistants around.",
      },
    },
  },
  {
    slug: "gemini",
    name: "Google Gemini",
    category: "ia",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://gemini.google.com",
    domain: "gemini.google.com",
    tags: ["ia", "ai", "google", "assistant", "recherche", "gratuit", "multimodal"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Asistan IA Google a, li antegre dirèkteman nan ekosistèm Gmail, Docs ak Drive.",
        longDescription:
          "Gemini reponn kesyon, redije tèks e travay ak dokiman Google ou. Vèsyon gratis ki lajè a fè l youn nan pi bon pòt antre nan IA, ak yon aplikasyon mobil konplè.",
        features: [
          "Antegre ak Gmail, Docs ak Drive",
          "Vèsyon gratis lajè",
          "Konprann tèks, imaj ak odyo",
          "Rechèch web an dirèk",
        ],
        whyRecommended:
          "Si w deja sèvi ak Google chak jou, Gemini se pi fason senp pou w mete IA nan travay ou.",
      },
      fr: {
        description:
          "L'assistant IA de Google, directement intégré à l'écosystème Gmail, Docs et Drive.",
        longDescription:
          "Gemini répond aux questions, rédige des textes et travaille avec vos documents Google. Sa version gratuite généreuse en fait l'un des meilleurs points d'entrée vers l'IA, avec une application mobile complète.",
        features: [
          "Intégré à Gmail, Docs et Drive",
          "Version gratuite généreuse",
          "Comprend texte, images et audio",
          "Recherche web en direct",
        ],
        whyRecommended:
          "Si vous utilisez déjà Google au quotidien, Gemini est le moyen le plus simple d'intégrer l'IA à votre flux de travail.",
      },
      en: {
        description: "Google's AI assistant, directly wired into Gmail, Docs and Drive.",
        longDescription:
          "Gemini answers questions, drafts text and works with your Google documents. Its generous free tier makes it one of the best entry points into AI, with a full mobile app.",
        features: [
          "Integrated with Gmail, Docs and Drive",
          "Generous free tier",
          "Understands text, images and audio",
          "Live web search",
        ],
        whyRecommended:
          "If you already live in Google's tools, Gemini is the simplest way to weave AI into your workflow.",
      },
    },
  },
  {
    slug: "perplexity",
    name: "Perplexity",
    category: "ia",
    type: "outil",
    level: "tous",
    languages: ["en"],
    pricing: "freemium",
    url: "https://www.perplexity.ai",
    domain: "perplexity.ai",
    tags: ["ia", "ai", "recherche", "moteur", "sources", "réponses", "engine"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description: "Motè repons IA ki site sous li : ideyal pou rechèch fyab e rapid.",
        longDescription:
          "Perplexity konbine IA ak rechèch web : chak repons vini ak sous ou ka klike. Se zouti ideyal pou verifye yon enfòmasyon, konpare pwodwi oswa eksplore yon sijè nouvo san w pa louvri dis onglet.",
        features: [
          "Repons ak sous site",
          "Rechèch web an tan reyèl",
          "Mode focus pa kalite sous",
          "Espas pou òganize rechèch ou",
        ],
        whyRecommended:
          "Lè fyablite konte plis pase vitès, yon motè ki montre sous li chanje tout — pou etid tankou pou travay.",
      },
      fr: {
        description:
          "Moteur de réponse IA qui cite ses sources : idéal pour des recherches fiables et rapides.",
        longDescription:
          "Perplexity combine IA et recherche web : chaque réponse arrive avec ses sources cliquables. C'est l'outil idéal pour vérifier une information, comparer des produits ou explorer un sujet nouveau sans passer dix onglets.",
        features: [
          "Réponses avec sources citées",
          "Recherche web en temps réel",
          "Mode focus par type de source",
          "Espaces pour organiser ses recherches",
        ],
        whyRecommended:
          "Quand la fiabilité compte plus que la vitesse, un moteur qui montre ses sources change tout — pour les études comme pour le travail.",
      },
      en: {
        description:
          "An AI answer engine that cites its sources: ideal for reliable, fast research.",
        longDescription:
          "Perplexity blends AI with web search: every answer ships with clickable sources. It's the ideal tool to verify a fact, compare products or explore a new topic without ten open tabs.",
        features: [
          "Answers with cited sources",
          "Real-time web search",
          "Focus mode per source type",
          "Spaces to organise research",
        ],
        whyRecommended:
          "When reliability matters more than speed, an engine that shows its sources changes everything — for study and for work.",
      },
    },
  },
  {
    slug: "deepl",
    name: "DeepL",
    category: "ia",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.deepl.com/translator",
    domain: "deepl.com",
    tags: ["traduction", "langues", "écriture", "anglais", "translation"],
    dateAdded: "2026-12-04",
    text: {
      ht: {
        description:
          "Tradiktè ki konsidere kòm pi presi a : tèks, dokiman ak paj web, soti nan e vè anpil lang.",
        longDescription:
          "DeepL tradwi tèks ak dokiman antye (PDF, Word, PowerPoint) ak yon kalite remakab, san l pa pèdi fòmasyon an. Vèsyon gratis la kouvri esansyèl la ; abònman an ogmante limit yo e ajoute fonksyon ekriti.",
        features: [
          "Traduksyon tèks ak fichye",
          "Miz an paj konsève",
          "Altènatif traduksyon pa mo",
          "Mode diksyonè entegre",
        ],
        whyRecommended:
          "Pou w li yon dokimantasyon an angle oswa remèt yon travay nan yon lòt lang, DeepL rete referans ki aksesib pou tout moun.",
      },
      fr: {
        description:
          "Traducteur réputé le plus précis : texte, documents et pages web, vers et depuis de nombreuses langues.",
        longDescription:
          "DeepL traduit des textes et des documents entiers (PDF, Word, PowerPoint) avec une qualité remarquable, en conservant la mise en forme. La version gratuite couvre l'essentiel ; l'abonnement augmente les limites et ajoute des fonctions d'écriture.",
        features: [
          "Traduction texte et fichiers",
          "Mise en page conservée",
          "Alternatives de traduction par mot",
          "Mode dictionnaire intégré",
        ],
        whyRecommended:
          "Pour lire une documentation en anglais ou rendre un travail dans une autre langue, DeepL reste la référence accessible à tous.",
      },
      en: {
        description:
          "The translator widely considered the most accurate: text, documents and web pages, across many languages.",
        longDescription:
          "DeepL translates text and entire documents (PDF, Word, PowerPoint) with remarkable quality, preserving the layout. The free tier covers the essentials; the subscription raises the limits and adds writing features.",
        features: [
          "Text and file translation",
          "Layout preserved",
          "Alternative translations per word",
          "Built-in dictionary mode",
        ],
        whyRecommended:
          "To read English documentation or submit work in another language, DeepL remains the reference anyone can use.",
      },
    },
  },
  {
    slug: "wordpress",
    name: "WordPress",
    category: "web",
    type: "logiciel",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "gratuit",
    url: "https://wordpress.org",
    domain: "wordpress.org",
    tags: ["site web", "blog", "cms", "création de site", "open source"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Sistèm jesyon kontni open source ki fè yon gwo pati web la mache.",
        longDescription:
          "WordPress pèmèt ou kreye blog, sit vitrin ak boutik san w pa kòmanse depi zewo : dè milye tèm ak extansyon gratis kouvri prèske chak bezwen. Lojisyèl la gratis ; hebergeman ak domèn nan se chaj ou.",
        features: [
          "Lojisyèl open source gratis",
          "Dè milye tèm ak extansyon",
          "Kominote ak dokimantasyon enòm",
          "Soti nan blog senp rive boutik",
        ],
        whyRecommended:
          "Aprann WordPress se genyen yon konpetans ou ka moneize : majorite sit nan mond an ap mache sou li.",
      },
      fr: {
        description:
          "Le système de gestion de contenu open source qui fait tourner une grande partie du web.",
        longDescription:
          "WordPress permet de créer blogs, sites vitrines et boutiques sans partir de zéro : des milliers de thèmes et d'extensions gratuits couvrent presque chaque besoin. Le logiciel est gratuit ; l'hébergement et le domaine restent à votre charge.",
        features: [
          "Logiciel open source gratuit",
          "Milliers de thèmes et extensions",
          "Communauté et documentation immenses",
          "Du blog simple à la boutique",
        ],
        whyRecommended:
          "Apprendre WordPress, c'est acquérir une compétence monétisable : la majorité des sites du monde tournent dessus.",
      },
      en: {
        description:
          "The open source content management system behind a huge share of the web.",
        longDescription:
          "WordPress lets you build blogs, business sites and shops without starting from scratch: thousands of free themes and plugins cover almost every need. The software is free; hosting and domain remain your responsibility.",
        features: [
          "Free, open source software",
          "Thousands of themes and plugins",
          "Immense community and docs",
          "From simple blog to full shop",
        ],
        whyRecommended:
          "Learning WordPress gives you a monetisable skill: a large share of the world's websites run on it.",
      },
    },
  },
  {
    slug: "html5up",
    name: "HTML5 UP",
    category: "web",
    type: "template",
    level: "debutant",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://html5up.net",
    domain: "html5up.net",
    tags: ["templates", "site", "html", "responsive", "gratuit"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Template HTML5 responsive, elegan e totalman gratis, menm pou sèvis komèsyal.",
        longDescription:
          "HTML5 UP ofri modèl sit modèn e 100 % responsive, ou ka telechaje lib e ki an lisans Creative Commons. Ideyal pou mete yon pòtfolyo oswa yon vitrin an liy nan yon aswè, san w pa peye template.",
        features: [
          "Desen modèn e responsive",
          "Lisans ouver, komèsyal OK",
          "Pa gen enskripsyon ki nesesè",
          "Kòd HTML/CSS/JS pwòp",
        ],
        whyRecommended:
          "Pi bon fason pou mete premye sit ou an liy gratis — e aprann an menm tan kòman yon vrè sit estriktire.",
      },
      fr: {
        description:
          "Templates HTML5 responsive, élégants et entièrement gratuits, même pour un usage commercial.",
        longDescription:
          "HTML5 UP propose des modèles de sites modernes et 100 % responsive, téléchargeables librement et sous licence Creative Commons. Idéal pour mettre en ligne un portfolio ou une vitrine en une soirée, sans payer de template.",
        features: [
          "Designs modernes et responsive",
          "Licence ouverte, usage commercial OK",
          "Aucune inscription requise",
          "Code HTML/CSS/JS propre",
        ],
        whyRecommended:
          "Le meilleur moyen de mettre son premier site en ligne gratuitement — en apprenant au passage comment un vrai site est structuré.",
      },
      en: {
        description:
          "Responsive, elegant HTML5 templates, fully free — even for commercial use.",
        longDescription:
          "HTML5 UP offers modern, fully responsive site templates, freely downloadable under a Creative Commons licence. Ideal for putting a portfolio or landing page online in one evening, without paying for a template.",
        features: [
          "Modern, responsive designs",
          "Open licence, commercial use OK",
          "No sign-up required",
          "Clean HTML/CSS/JS code",
        ],
        whyRecommended:
          "The best way to get your first site online for free — while learning how a real site is structured.",
      },
    },
  },
  {
    slug: "startbootstrap",
    name: "Start Bootstrap",
    category: "web",
    type: "template",
    level: "debutant",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://startbootstrap.com",
    domain: "startbootstrap.com",
    tags: ["templates", "bootstrap", "html", "thèmes", "gratuit"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Santèn tèm ak template Bootstrap gratis pou w kòmanse yon sit rapidman.",
        longDescription:
          "Start Bootstrap rasanble tèm gratis kalite : landing page, pòtfolyo, dashboard, blog. Chak template se yon kòd pwòp ou ka modifye dirèkteman — yon ekselan teren aprantisaj pou HTML ak CSS.",
        features: [
          "Tèm gratis ak premium lejè",
          "Landing page ak pòtfolyo pare",
          "Kòd senp pou pèsonalize",
          "Baze sou Bootstrap",
        ],
        whyRecommended:
          "Pou yon premye pwojè kliyan oswa yon egzèsis entegrasyon, template sa yo fè w genyen jounen antye.",
      },
      fr: {
        description:
          "Des centaines de thèmes et templates Bootstrap gratuits pour démarrer un site rapidement.",
        longDescription:
          "Start Bootstrap rassemble des thèmes gratuits de qualité : landing pages, portfolios, dashboards, blogs. Chaque template est du code propre à modifier directement — un excellent terrain d'apprentissage pour le HTML et le CSS.",
        features: [
          "Thèmes gratuits et premium légers",
          "Landing pages et portfolios prêts",
          "Code simple à personnaliser",
          "Basés sur Bootstrap",
        ],
        whyRecommended:
          "Pour un premier projet client ou un exercice d'intégration, ces templates font gagner des journées entières.",
      },
      en: {
        description: "Hundreds of free Bootstrap themes and templates to start a site fast.",
        longDescription:
          "Start Bootstrap gathers quality free themes: landing pages, portfolios, dashboards, blogs. Every template ships clean code you can edit directly — an excellent training ground for HTML and CSS.",
        features: [
          "Free and light premium themes",
          "Ready landing pages and portfolios",
          "Easy-to-customise code",
          "Built on Bootstrap",
        ],
        whyRecommended:
          "For a first client project or a front-end exercise, these templates save entire days.",
      },
    },
  },
  {
    slug: "canva",
    name: "Canva",
    category: "design",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.canva.com",
    domain: "canva.com",
    tags: [
      "design",
      "visuels",
      "réseaux sociaux",
      "présentation",
      "affiche",
      "logo",
    ],
    featured: true,
    recommended: true,
    popular: true,
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Kreye fasilman vizyèl, prezantasyon ak kontni pou rezo sosyo yo.",
        longDescription:
          "Canva gen dè milye modèl afich, piblikasyon, prezantasyon ak videyo, ou ka modifye ak glise-jete. Vèsyon gratis la sifi pou majorite itilizasyon yo ; Canva Pro louve fonksyon avanse pou kreyatè regilye.",
        features: [
          "Dè milye modèl gratis",
          "Glise-jete, zewo konpetans ki nesesè",
          "Redaksyon, videyo ak PDF gen ladann",
          "Bibyotè foto ak ikòn",
        ],
        whyRecommended:
          "Se zouti ki pi aksesib pou pwodui vizyèl pwòp san w pa grafis — pafè pou yon mak, yon lekòl oswa yon pwojè.",
      },
      fr: {
        description:
          "Créez facilement des visuels, présentations et contenus pour les réseaux sociaux.",
        longDescription:
          "Canva propose des milliers de modèles d'affiches, publications, présentations et vidéos, modifiables en glisser-déposer. La version gratuite suffit pour la majorité des usages ; Canva Pro débloque des fonctions avancées pour les créateurs réguliers.",
        features: [
          "Des milliers de modèles gratuits",
          "Glisser-déposer, zéro compétence requise",
          "Rédaction, vidéo et PDF inclus",
          "Bibliothèque photos et icônes",
        ],
        whyRecommended:
          "C'est l'outil le plus accessible pour produire des visuels propres sans être graphiste — parfait pour une marque, une classe ou un projet.",
      },
      en: {
        description: "Easily create visuals, presentations and social media content.",
        longDescription:
          "Canva offers thousands of templates for posters, posts, presentations and videos, editable with drag and drop. The free tier covers most uses; Canva Pro unlocks advanced features for regular creators.",
        features: [
          "Thousands of free templates",
          "Drag and drop, zero skills needed",
          "Copy, video and PDF included",
          "Photo and icon library",
        ],
        whyRecommended:
          "It's the most accessible tool for producing clean visuals without being a designer — perfect for a brand, a class or a project.",
      },
    },
  },
  {
    slug: "figma",
    name: "Figma",
    category: "design",
    type: "outil",
    level: "tous",
    languages: ["fr", "en"],
    pricing: "freemium",
    url: "https://www.figma.com",
    domain: "figma.com",
    tags: ["design", "ui", "ux", "prototype", "maquette", "interface"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Zouti referans pou konsepsyon entèfas : makèt, prototip ak sistèm design.",
        longDescription:
          "Figma pèmèt ou konsevwa entèfas, fè prototip e kolabore an tan reyèl, dirèkteman nan navigatè a. Ofr gratis la lajè pou aprantisaj, e konesans Figma vle di nan chak pòs designer UI.",
        features: [
          "Edisyon nan navigatè a",
          "Prototip ou ka klike",
          "Kolaborasyon an tan reyèl",
          "Konpozan reutilizab",
        ],
        whyRecommended:
          "Konpetans design ki pi mande nan mache a aprann isit, gratis — e pwojè yo afiche nan yon senp lyen.",
      },
      fr: {
        description:
          "L'outil de référence pour le design d'interfaces : maquettes, prototypes et systèmes de design.",
        longDescription:
          "Figma permet de concevoir des interfaces, de les prototyper et de collaborer en temps réel, directement dans le navigateur. Son offre gratuite est généreuse pour l'apprentissage, et la connaissance de Figma est attendue dans tout poste de designer UI.",
        features: [
          "Édition dans le navigateur",
          "Prototypes cliquables",
          "Collaboration en temps réel",
          "Composants réutilisables",
        ],
        whyRecommended:
          "La compétence design la plus demandée du marché s'apprend ici, gratuitement — et les projets se partagent dans un simple lien.",
      },
      en: {
        description:
          "The reference tool for interface design: mockups, prototypes and design systems.",
        longDescription:
          "Figma lets you design interfaces, prototype them and collaborate in real time, right in the browser. Its free plan is generous for learning, and knowing Figma is expected in any UI design role.",
        features: [
          "Editing in the browser",
          "Clickable prototypes",
          "Real-time collaboration",
          "Reusable components",
        ],
        whyRecommended:
          "The most in-demand design skill is learned here, for free — and projects are shared as a simple link.",
      },
    },
  },
  {
    slug: "photopea",
    name: "Photopea",
    category: "design",
    type: "outil",
    level: "intermediaire",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://www.photopea.com",
    domain: "photopea.com",
    tags: ["photoshop", "retouche", "image", "gratuit", "éditeur", "psd"],
    dateAdded: "2026-10-18",
    text: {
      ht: {
        description:
          "Editè imaj avanse nan navigatè a, konpatib PSD — altènatif gratis Photoshop.",
        longDescription:
          "Photopea louve e modifye fòma PSD, XCF, Sketch ak imaj klasik yo, ak kouch, mask ak filtè — san enstalasyon ni kont. Zouti a finanse pa piblisite diskè ; aksè konplè a rete gratis.",
        features: [
          "Konpatib PSD ak XCF",
          "Kouch, mask ak filtè",
          "Pa gen enstalasyon, pa gen kont",
          "Mache nan navigatè a",
        ],
        whyRecommended:
          "Lè yon fichye PSD rive e pa gen lisans Photoshop disponib, Photopea sove sitiyasyon an — gratis.",
      },
      fr: {
        description:
          "Éditeur d'images avancé dans le navigateur, compatible PSD — alternative gratuite à Photoshop.",
        longDescription:
          "Photopea ouvre et édite les formats PSD, XCF, Sketch et les images classiques, avec calques, masques et filtres — sans installation ni compte. L'outil est financé par des publicités discrètes ; l'accès complet reste gratuit.",
        features: [
          "Compatible PSD et XCF",
          "Calques, masques et filtres",
          "Aucune installation, aucun compte",
          "Fonctionne dans le navigateur",
        ],
        whyRecommended:
          "Quand un fichier PSD arrive et qu'aucune licence Photoshop n'est disponible, Photopea sauve la mise — gratuitement.",
      },
      en: {
        description:
          "An advanced image editor in the browser, PSD-compatible — a free alternative to Photoshop.",
        longDescription:
          "Photopea opens and edits PSD, XCF, Sketch and standard image formats, with layers, masks and filters — no install, no account. The tool is funded by discreet ads; full access stays free.",
        features: [
          "PSD and XCF compatible",
          "Layers, masks and filters",
          "No installation, no account",
          "Runs in the browser",
        ],
        whyRecommended:
          "When a PSD lands and no Photoshop licence is around, Photopea saves the day — for free.",
      },
    },
  },
  {
    slug: "google-fonts",
    name: "Google Fonts",
    category: "design",
    type: "site",
    level: "tous",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://fonts.google.com",
    domain: "fonts.google.com",
    tags: ["polices", "typographie", "fonts", "gratuit", "web"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Dè milye polis gratis, an lisans ouver, pare pou web ak enprimanti.",
        longDescription:
          "Google Fonts santralize fanmi tipografik lib dwa, ou ka teste an liy e telechaje nan yon klik. Ou jwenn klasik web modèn lan — Inter, Sora, JetBrains Mono — ak polis pou chak idantite vizyèl.",
        features: [
          "Lisans ouver, itilizasyon lib",
          "Previzualizasyon an dirèk",
          "Optimize pou web",
          "Filtè pa estil ak lang",
        ],
        whyRecommended:
          "Tipografi se mwatye yon idantite vizyèl : isit li gratis e legal pou tout pwojè ou.",
      },
      fr: {
        description:
          "Des milliers de polices gratuites, sous licence ouverte, prêtes pour le web et la print.",
        longDescription:
          "Google Fonts centralise des familles typographiques libres de droits, testables en ligne et téléchargeables en un clic. On y trouve les classiques du web moderne — Inter, Sora, JetBrains Mono — et des polices pour chaque identité visuelle.",
        features: [
          "Licence ouverte, usage libre",
          "Prévisualisation en direct",
          "Optimisées pour le web",
          "Filtres par style et langue",
        ],
        whyRecommended:
          "La typographie est la moitié d'une identité visuelle : ici, elle est gratuite et légale pour tous vos projets.",
      },
      en: {
        description: "Thousands of free, openly licensed fonts, ready for web and print.",
        longDescription:
          "Google Fonts centralises royalty-free typefaces you can test online and download in one click. It hosts the classics of the modern web — Inter, Sora, JetBrains Mono — and a face for every visual identity.",
        features: [
          "Open licence, free to use",
          "Live preview",
          "Web-optimised delivery",
          "Filters by style and language",
        ],
        whyRecommended:
          "Typography is half of a visual identity: here it's free and legal for all your projects.",
      },
    },
  },
  {
    slug: "unsplash",
    name: "Unsplash",
    category: "design",
    type: "site",
    level: "tous",
    languages: ["en"],
    pricing: "gratuit",
    url: "https://unsplash.com",
    domain: "unsplash.com",
    tags: ["photos", "images libres", "banque d'images", "gratuit"],
    dateAdded: "2026-10-02",
    text: {
      ht: {
        description:
          "Santèn milye foto wo kalite, lib itilizasyon, san atribisyon obligatwa.",
        longDescription:
          "Unsplash se ban imaj ki pi sèvi nan web la : foto kalite pwofesyonèl, ou ka sèvi gratis nan pwojè pèsonèl kòm komèsyal, dapre lisans ouver li. Rechèch la ekselan, koleksyon yo swen.",
        features: [
          "Lisans ouver e gratis",
          "Kalite pwofesyonèl",
          "Pa gen atribisyon ki obligatwa",
          "Koleksyon pa tèm",
        ],
        whyRecommended:
          "Vizyèl nivo ajans pou yon sit, yon prezantasyon oswa yon pwodwi — san bidjè imaj.",
      },
      fr: {
        description:
          "Des centaines de milliers de photos haute qualité, libres d'usage, sans attribution.",
        longDescription:
          "Unsplash est la banque d'images la plus utilisée du web : des photos de qualité professionnelle, utilisables gratuitement dans des projets personnels comme commerciaux, selon sa licence ouverte. La recherche est excellente, les collections sont soignées.",
        features: [
          "Licence ouverte et gratuite",
          "Qualité professionnelle",
          "Aucune attribution obligatoire",
          "Collections par thème",
        ],
        whyRecommended:
          "Des visuels de niveau agence pour un site, une présentation ou un produit — sans budget image.",
      },
      en: {
        description:
          "Hundreds of thousands of high-quality photos, free to use, no attribution required.",
        longDescription:
          "Unsplash is the web's most used image bank: professional-grade photos, free for personal and commercial projects under its open licence. Search is excellent and the collections are curated.",
        features: [
          "Open, free licence",
          "Professional quality",
          "No attribution required",
          "Curated collections",
        ],
        whyRecommended:
          "Agency-grade visuals for a site, a deck or a product — with zero image budget.",
      },
    },
  },
];
