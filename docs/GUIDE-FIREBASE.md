# BAYONDY HUB — Guide Firebase (Firestore)

Ce document explique comment connecter **Firebase**, migrer le contenu
(les **33 ressources** + les projets), vérifier les **règles de
sécurité** et gérer le contenu au quotidien.

> Règle d'or inchangée : la base gère le contenu, Next.js gère le
> frontend. Aucun ajout de ressource ne demande de toucher au code.

---

## 1. Ce qui a changé (Sanity → Firebase)

| Supprimé (Sanity) | Créé (Firebase) |
| --- | --- |
| `/studio` (Studio embarqué) | Lectures Firestore publiques dans `src/lib/firebase/` |
| `src/sanity/` (schémas, config Studio) | `scripts/seed-firebase.ts` (33 ressources, idempotent) |
| `src/lib/sanity/` (client, GROQ) | `firestore.rules` + `storage.rules` + `firebase.json` |
| `scripts/sanity-seed.mjs` | `src/lib/firebase/auth.ts` (rôle admin, prêt pour `/admin`) |
| Dépendances `sanity`, `next-sanity`, `@sanity/vision`, `styled-components` | `src/lib/firebase/storage.ts` (téléversement validé) |
| Variables `NEXT_PUBLIC_SANITY_*`, `SANITY_TOKEN` | Variables `NEXT_PUBLIC_FIREBASE_*` (voir §3) |

**Conservé à l'identique** : design, animations, multilingue (ht/fr/en),
routes, SEO (metadata, canonical, OG, sitemap, robots), composants,
les **33 ressources réelles** (catalogue intégré conservé comme repli).

**Collections Firestore** (5, pas plus) :

```
resources    → 33 fiches trilingues       res_<slug>
projects     → 2 projets réels            proj_<slug>
categories   → 15 catégories              cat_<slug>
settings     → réglages du site           site
suggestions  → (réservée, étape 2)        —
admins       → rôle administrateur        {uid}
```

**Panneau `/admin`** : volontairement NON développé dans cette étape.
Tout est prêt (auth, rôle `admins/{uid}`, règles, stockage) pour la
deuxième étape. En attendant, la gestion se fait dans la **console
Firebase** (édition des champs) — voir §7.

---

## 2. Lancer le projet

```bash
npm install
npm run dev            # http://localhost:3000 → /ht
npm run typecheck      # TypeScript strict
npm run lint           # ESLint
npm run seed:firebase  # migration du contenu (voir §5)
```

Sans Firebase configuré, le site tourne sur le catalogue intégré :
**les 33 ressources s'affichent quand même** — rien ne casse jamais.

---

## 3. Créer le projet Firebase (une seule fois)

1. [console.firebase.google.com](https://console.firebase.google.com) →
   **Ajouter un projet** (ex. `bayondy-hub`). Le plan **Spark (gratuit)**
   suffit — aucune carte bancaire requise.
2. **Firestore Database** → *Créer une base* → mode **production**
   (les règles de ce dépôt seront publiées ensuite) → région
   `europe-west1` ou `us-central1` (la plus proche).
3. **Authentication** → *Commencer* → fournisseur **E-mail/Mot de
   passe** activé → créer UN utilisateur (votre compte admin) et
   copier son **UID**.
4. **Paramètres du projet** → *Vos applications* → icône **Web
   (`</>`)** → enregistrer → copier les valeurs de configuration.

### Variables `.env.local`

Copier `.env.example` vers `.env.local` puis remplir :

| Variable | Où la trouver | Obligatoire |
| --- | --- | --- |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Config SDK Web (apiKey) | Oui |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Config SDK Web (authDomain) | Oui |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Config SDK Web (projectId) | Oui |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Config SDK Web (storageBucket) | Non (voir §9) |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Config SDK Web | Non |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Config SDK Web (appId) | Oui |
| `GOOGLE_APPLICATION_CREDENTIALS` | Chemin du JSON compte de service (§5) | Pour le seed |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | ou JSON complet inline (CI) | Alternative |
| `FIREBASE_ADMIN_UID` | UID créé en §3.3 | Recommandé |
| `NEXT_PUBLIC_SITE_URL` | Domaine public (canonical/sitemap) | Non |

Ces variables `NEXT_PUBLIC_FIREBASE_*` sont **publiques par design
Firebase** (c'est le modèle standard du SDK Web) : les données sont
protégées par les règles Firestore, pas par la clé. Aucun token privé
ne va côté navigateur — le compte de service reste dans `.env.local`
et sur votre machine.

---

## 4. Publier les règles de sécurité

Deux options au choix :

**Option console (la plus simple)** — Firestore → onglet **Règles** →
coller le contenu de `firestore.rules` → **Publier**. Idem pour
Storage : menu *Storage* → onglet **Règles** → coller `storage.rules`
(si le bucket existe).

**Option CLI** :

```bash
npm i -g firebase-tools      # une seule fois
firebase login
firebase use --add           # sélectionner le projet
firebase deploy --only firestore:rules
firebase deploy --only storage   # si bucket disponible
```

Ce que garantissent les règles (testées, voir §8) :

- le public lit **uniquement** `resources`, `projects`, `categories`
  avec `published == true` — une ressource dépubliée devient
  **immédiatement** illisible, y compris côté navigateur, sans rebuild ;
- **aucune écriture publique** (create / update / delete rejetés) ;
- `admins/{uid}` n'est **ni listable ni lisible publiquement** ; seul
  l'admin consulte son propre rôle ; il n'est éditable que depuis la
  console ou l'Admin SDK.

---

## 5. Migrer le contenu : `npm run seed:firebase`

1. **Compte de service** : console → Paramètres du projet →
   **Comptes de service** → *Générer une clé privée* (JSON) →
   enregistrer le fichier HORS du dépôt (jamais commité) puis :

   ```bash
   # .env.local
   GOOGLE_APPLICATION_CREDENTIALS=/chemin/absolu/compte-service.json
   NEXT_PUBLIC_FIREBASE_PROJECT_ID=bayondy-hub
   FIREBASE_ADMIN_UID=<uid créé en §3.3>   # optionnel mais recommandé
   ```

2. **Vérification à sec** (aucune écriture) :

   ```bash
   npm run seed:firebase -- --dry-run
   # → « À écrire : 15 catégories · 33 resources · 2 projets · 1 settings »
   ```

3. **Écriture réelle** :

   ```bash
   npm run seed:firebase
   ```

Propriétés du seed :

- **Idempotent** : identifiants stables `res_<slug>` / `proj_<slug>` /
  `cat_<slug>` + fusion — relançable sans doublon (vérifié : au 2ᵉ
  passage, « 0 créées, 33 mises à jour »).
- **Respecte vos dépublications** : si vous avez basculé
  `published: false` sur un document, relancer le seed ne le republie
  pas (seul le contenu éditorial est rafraîchi).
- **Timestamps réels** : `createdAt` (écrit une seule fois) et
  `updatedAt` sont des `Timestamp` Firestore, pas des chaînes.
- **Trilinguisme préservé** : les textes ht / fr / en du catalogue sont
  stockés dans la map `locales` du document ; les champs racine
  (`shortDescription`, `description`, `features`, `whyRecommended`)
  reprennent la version ht et servent de contenu par défaut.
- `FIREBASE_ADMIN_UID` crée au passage `admins/{uid}` — votre
  administrateur pour l'étape 2 (panneau `/admin`).

### Emulateur local (aucun quota consommé)

```bash
npx firebase-tools emulators:start --only firestore
# autre terminal :
NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 npm run dev
```

Le site lit alors l'émulateur (règles appliquées), production intacte.

---

## 6. Vérifier que les 33 ressources sont présentes

**Console** — Firestore → collection `resources` : 33 documents
`res_<slug>`, `projects` : 2 documents (`proj_akademi`, `proj_hub`),
`categories` : 15 documents, `admins` : votre UID.

**Ligne de commande** (compte de service requis) :

```bash
GOOGLE_APPLICATION_CREDENTIALS=... node --input-type=module -e "
import { initializeApp, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { readFileSync } from 'node:fs';
const app = initializeApp({ credential: cert(JSON.parse(readFileSync(process.env.GOOGLE_APPLICATION_CREDENTIALS))) });
const db = getFirestore(app);
for (const c of ['resources','projects','categories','admins']) {
  console.log(c, (await db.collection(c).count().get()).data().count);
}
process.exit(0);
"
```

**Site** — ouvrir `/{locale}/resources` : le compteur d'en-tête affiche
`33`, la recherche « montage vidéo » retourne DaVinci Resolve, la fiche
`/{locale}/resources/canva` s'affiche.

---

## 7. Workflow éditorial

**Depuis BAYONDY ADMIN (`/admin`)** — voie normale depuis la mise en
place de l'interface d'administration (voir
[GUIDE-ADMIN.md](./GUIDE-ADMIN.md)) : ajouter, modifier, publier,
dépublier, supprimer Resources et Projects, gérer catégories et
suggestions — tout se fait en quelques clics, sans la console.

**Depuis la console Firebase** (dépannage ou opérations fines) :

| Action | Comment faire | Effet sur le site |
| --- | --- | --- |
| **Ajouter** une ressource | `resources` → *Ajouter un document* → id `res_<slug>` + champs (copier une fiche existante comme modèle) → `published: true` | Visible au rechargement de la page, sans rebuild (section vivante), puis page statique au prochain déploiement |
| **Modifier** | éditer les champs du document | idem |
| **Dépublier** | `published` → `false` | La fiche disparaît **immédiatement** du site (règles + garde de publication), sans rebuild |
| **Catégorie** | collection `categories` (noms dans `locales.ht/fr/en.name`) | Les filtres suivent |
| **Mettre en avant** | `featured: true` | Grande carte + filtre « En vedette » |

Le champ `published` est le seul interrupteur public/privé. Un
document sans `published: true` n'apparaît jamais sur le site public
et n'est pas lisible depuis le navigateur.

---

## 8. Vérifier les règles de sécurité

Suite automatisée — émulateur Firestore (aucun projet ni quota requis) :

```bash
npx firebase-tools emulators:exec --only firestore --project essai \
  "npm run seed:firebase && node scripts/verify-firebase.mjs"
```

Vérifications incluses : lectures publiques (33/2/15), fiche par slug,
trilinguisme, timestamps, dépublication (33 → 32, fiche introuvable,
lecture directe rejetée `permission-denied`), écritures publiques
rejetées sur `resources` / `projects` / `categories` / `admins`,
`admins/{uid}` illisible sans authentification, ré-publication.
Résultat attendu : **« TOUS LES TESTS PASSENT ✓ »**.

Manuellement : déconnecté de tout compte, tenter d'éditer un document
depuis un client quelconque doit échouer (`permission-denied`) ; la
lecture d'un document dépublié doit échouer aussi.

---

## 9. Plan Spark (gratuit) — ce qui est inclus ou non

**Fonctionne sur Spark** (dimensionné pour) :

- Firestore lectures/écritures : 50 k / 20 k par jour — le site
  consomme ~40 lectures par visite (listes + fiches), requêtes
  limitées, index simples uniquement (aucun index composite manuel),
  tris en mémoire ;
- Authentication e-mail/mot de passe : inclus ;
- Règles, émulateur : inclus ;
- **Aucune Cloud Function** — tout est résolu côté application.

**Nécessite Blaze (signalé avant implémentation, volontairement NON
intégré)** :

- **Firebase Storage** : depuis octobre 2024, le bucket par défaut
  n'est provisionné que sur les projets avec plan Blaze (le bucket
  reste ensuite dans les quotas gratuits). Si votre projet Spark n'a
  pas de bucket : laissez `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` vide
  et renseignez `logoUrl` / `coverImageUrl` avec des URL https
  externes — **aucune fonctionnalité du site n'en dépend**. Le code
  (`src/lib/firebase/storage.ts`) et les règles sont prêts si vous
  activez Blaze un jour (jpg/jpeg/png/webp, 2 Mo max, noms uniques).
- **Firebase App Hosting / Cloud Functions** : non utilisés.

---

## 10. Déploiement du site

Le HUB est un export statique (`STATIC_EXPORT=1`) : le contenu Firestore
présent **au moment du build** est pré-généré (SEO complet), puis les
sections vivantes rafraîchissent à chaque visite côté navigateur —
publier ou dépublier dans Firestore se voit **sans nouveau déploiement**.
Un rebuild n'est nécessaire que pour actualiser les pages HTML statiques
(SEO) ; tant qu'il n'a pas lieu, les règles garantissent déjà qu'aucun
contenu dépublié n'est visible.
