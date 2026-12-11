# BAYONDY HUB

**Portail numérique central de l'écosystème BAYONDY.**
Le point d'entrée unique vers les ressources, les projets et les univers BAYONDY — en trois langues : créole haïtien (`/ht`, par défaut), français (`/fr`) et anglais (`/en`).

> Site en production : https://bayondy-hub-ce94.zai-ai.site

---

## Stack technique

| Couche | Technologie |
| --- | --- |
| Framework | Next.js 16 (App Router, React 19, TypeScript strict) |
| Styles | Tailwind CSS 4 (design system « Studio Carbone & Verre Fumé ») |
| Icônes | Lucide React |
| CMS / données | **Firebase** — Authentication + Cloud Firestore (+ Storage, voir guide) |
| Déploiement | Sortie statique possible (`STATIC_EXPORT=1`) ou `next start` |

Le contenu n'est pas codé en dur : les pages publiques lisent Firestore en temps réel
et retombent sur le catalogue local (`src/data/`) si Firebase n'est pas configuré —
le site ne peut pas s'afficher vide.

## Structure du projet

```
├── docs/
│   ├── GUIDE-FIREBASE.md      # Installation Firebase pas à pas (plan Spark)
│   └── GUIDE-ADMIN.md         # BAYONDY ADMIN — gestion du contenu
├── scripts/
│   ├── seed-firebase.ts       # Migration idempotente : 33 ressources + catégories + projets
│   ├── verify-firebase.mjs    # Vérification de la connexion et des règles
│   └── verify-admin.mjs       # Test final complet (émulateurs Auth + Firestore)
├── firestore.rules            # Sécurité stricte : public = publié uniquement
├── storage.rules              # Images : lecture publique, écriture admin (< 2 Mo)
├── firebase.json              # Règles + émulateurs (auth:9099, firestore:8080)
└── src/
    ├── app/
    │   ├── (site)/[locale]/   # Site public : /ht /fr /en (accueil, resources, projects)
    │   ├── (admin)/admin/     # BAYONDY ADMIN (auth Firebase, rôle admins/{uid})
    │   ├── sitemap.ts, robots.ts, opengraph-image.png, icon.svg
    ├── components/            # Hero, Bento grids, resources/, projects/, admin/, ui/
    ├── data/                  # Catalogue local (33 ressources) + traductions ht/fr/en
    └── lib/
        ├── firebase/          # config, auth, firestore, storage, admin-data
        ├── content/           # Adaptateurs données → modèle unifié
        └── i18n.ts            # Routage trilingue
```

## Démarrage rapide

```bash
npm install

# 1. Configurer Firebase (plan gratuit Spark compatible)
cp .env.example .env.local
# → suivre docs/GUIDE-FIREBASE.md section par section

# 2. Migrer le contenu vers Firestore (idempotent : ré-exécutable sans doublons)
npm run seed:firebase

# 3. Lancer le site
npm run dev            # http://localhost:3000 → redirige vers /ht
npm run build          # build de production
```

## Collections Firestore (5 uniquement)

| Collection | Accès public | Rôle |
| --- | --- | --- |
| `resources` | lecture si `published == true` | Les 33+ ressources du hub |
| `projects` | lecture si `published == true` | Projets BAYONDY |
| `categories` | lecture si `published == true` | Catégories resources / projets |
| `settings` | lecture | Réglages publics du site |
| `suggestions` | création encadrée uniquement | Suggestions de visiteurs (modération admin) |

Le rôle administrateur est porté par la collection `admins/{uid}` — **jamais** par un simple
« utilisateur connecté ». Toute écriture (create / update / delete) est refusée au public
par `firestore.rules`, y compris sur les brouillons : un document non publié est
illisible publiquement et renvoie une vraie 404 côté site.

## Administration

Le back-office `BAYONDY ADMIN` (`/admin`) permet de créer, modifier, publier, dépublier
et supprimer ressources, projets et catégories — voir `docs/GUIDE-ADMIN.md`.
Promotion d'un administrateur : `FIREBASE_ADMIN_UID=<uid> npm run seed:firebase`
(ou directement dans la console Firebase, collection `admins`).

## Développement hors quota (émulateurs)

```bash
npx firebase-tools emulators:start --only auth,firestore
# .env.local : NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=...  (voir .env.example)
npx firebase-tools emulators:exec --only auth,firestore --project essai \
  "npm run seed:firebase && node scripts/verify-admin.mjs"
```

## Scripts npm

| Commande | Description |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Build de production |
| `npm run lint` | ESLint (config core-web-vitals + TypeScript) |
| `npm run typecheck` | TypeScript strict, zéro `any` implicite |
| `npm run seed:firebase` | Migration idempotente du contenu vers Firestore |

---

© BAYONDY — tous droits réservés. Le design (« Studio Carbone & Verre Fumé »), la marque
et le contenu du catalogue sont la propriété de BAYONDY.
