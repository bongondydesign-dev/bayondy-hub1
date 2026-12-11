# BAYONDY ADMIN — Guide de l'interface d'administration

`/admin` est l'espace privé qui gère tout le contenu de BAYONDY HUB
(Resources, Projects, Categories, Suggestions, Settings) **sans toucher
au code**. Ce document couvre l'installation, la sécurité et le
quotidien. La connexion Firebase elle-même est décrite dans
[GUIDE-FIREBASE.md](./GUIDE-FIREBASE.md).

---

## 1. Ce que couvre cette étape

```
/admin/login          → connexion (aucune inscription publique)
/admin                → Dashboard — statistiques réelles Firebase
/admin/resources      → tableau complet (recherche, filtres, pagination)
/admin/resources/new  → créer une Resource
/admin/resources/{id}/edit → modifier une Resource (aperçu inclus)
/admin/projects[/new|/{id}/edit] → même logique pour les Projects
/admin/categories     → taxonomie (réordre, activation, suppression protégée)
/admin/suggestions    → propositions des visiteurs (Pending/Approved/Rejected)
/admin/settings       → réglages publics + état de la configuration
```

Le frontend public n'a pas été modifié, hormis la connexion aux données
déjà en place. Les 33 ressources existantes sont conservées.

## 2. Premier accès (une seule fois)

1. Connecter Firebase (GUIDE-FIREBASE §3) — variables
   `NEXT_PUBLIC_FIREBASE_*` dans `.env.local`.
2. Créer le compte admin : console Firebase → **Authentication** →
   *Utilisateurs* → *Ajouter un utilisateur* (e-mail + mot de passe).
3. Promouvoir ce compte : console → **Firestore** → collection
   `admins` → *Ajouter un document* → ID = **UID de l'utilisateur** →
   champ `role: "admin"`. Ou en une commande :
   `FIREBASE_ADMIN_UID=<uid> npm run seed:firebase`.
4. Ouvrir `/admin/login` et se connecter.

## 3. Sécurité — trois barrières indépendantes

| Barrière | Où | Effet |
| --- | --- | --- |
| Garde de route | `/admin` (client) | anonyme → connexion ; connecté sans `admins/{uid}` → « Accès refusé » |
| Règles Firestore | `firestore.rules` (serveur) | toute écriture exige `admins/{uid}` — un client non admin reçoit `permission-denied`, même en forgeant la requête |
| Règles Storage | `storage.rules` | téléversement réservé aux admins, jpg/png/webp < 2 Mo |

Être connecté ne suffit jamais : la présence du document
`admins/{uid}` fait foi. Les brouillons ne sont lisibles que par un
admin ; le public ne voit que `published == true`.

## 4. Workflow éditorial (§21 du brief)

```
Dashboard → Resources → New Resource → remplir → Save Draft
          → Aperçu → Publish → visible sur BAYONDY HUB immédiatement
```

- **Save Draft** : enregistré avec `published: false` — invisible du
  public.
- **Publish** (ou bascule *Published* + Save) : visible aussitôt sur le
  site, sans rebuild — les sections vivantes du HUB rechargent la liste
  publiée à chaque visite.
- **Dépublier** : action *Dépublier* du tableau ou bascule *Published*
  → la fiche disparaît immédiatement (les règles bloquent la lecture
  publique).
- **Delete** : confirmation obligatoire (« Cette action est
  irréversible »), suppression définitive dans Firestore.
- **Slug** : généré depuis le titre, modifiable, unicité vérifiée dans
  Firebase (badge vert = disponible, orange = déjà pris).
- **Trilinguisme** : chaque fiche porte les champs racine (affichés
  dans toutes les langues) et des onglets ht / fr / en facultatifs —
  un onglet vide retombe sur les champs racine ; les textes existants
  sont conservés à chaque enregistrement.
- **Images** : téléversement direct si Storage est disponible
  (progression, aperçu, remplacement, retrait) ; sinon champ URL https
  (projets Spark sans bucket — voir GUIDE-FIREBASE §9).
- **updatedAt** est écrit automatiquement (`serverTimestamp`) à chaque
  enregistrement ; `createdAt` ne change jamais.

Même logique pour les **Projects** (statut, galerie, GitHub).

## 5. Catégories

- Ordre : boutons ▲/▼ (échange du champ `order`, repris par le site).
- Activation : la case verte/le badge « inactive » = `published`.
- Suppression **protégée** : l'interface compte d'abord les Resources
  et Projects qui utilisent la catégorie (requêtes `count()`) et
  affiche ces nombres dans la confirmation.
- Noms trilingues : `locales.ht/fr/en.name`, sinon le nom racine
  s'applique partout.

## 6. Suggestions

Statut **Pending / Approved / Rejected**. Approuver ne publie rien :
c'est une validation de préparation — la ressource reste à créer.
Rejet et suppression demandent confirmation. La création publique est
déjà permise par les règles (formulaire visiteur à venir), avec
validation stricte des champs côté règles.

## 7. Économie Firebase (plan Spark)

- Dashboard : requêtes d'agrégation `count()` — 8 lectures par visite.
- Listes : pagination curseur 20/page, tris sur champ simple
  (aucun index composite à créer).
- Recherche : requête de plage sur le préfixe du titre (limit 20).
- Aucun listener temps réel : une lecture par ouverture de page, une
  écriture par action.
- Catégories : chargées entières (≤ 100 documents) — filtrage local.
- Journal d'audit `adminLogs` : prévu par les règles, **volontairement
  non écrit en V1** (chaque entrée coûterait des écritures). Activer
  plus tard depuis `ResourceForm`/`ProjectForm` si nécessaire.

## 8. Développement local sur les émulateurs (gratuit)

```bash
npx firebase-tools emulators:start --only auth,firestore
# autre terminal :
NEXT_PUBLIC_FIRESTORE_EMULATOR_HOST=127.0.0.1:8080 \
NEXT_PUBLIC_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9099 \
npm run dev
```

Créer un compte admin de test :

```bash
AUTH_EMULATOR_HOST=127.0.0.1:9099 node --input-type=module -e "
import { initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
initializeApp({ projectId: 'essai' });
const u = await getAuth().createUser({ email: 'admin@test.ht', password: 'mot-de-passe' });
await getFirestore().collection('admins').doc(u.uid).set({ role: 'admin' });
console.log('admin prêt :', u.uid);
process.exit(0);
"
```

Suite de tests automatisée (émulateurs + règles appliquées) :

```bash
NEXT_PUBLIC_FIREBASE_PROJECT_ID=essai npx firebase-tools emulators:exec \
  --only auth,firestore --project essai \
  "npm run seed:firebase && node scripts/verify-admin.mjs"
```

Vérifie les scénarios du brief §22 : anonyme bloqué, connecté non
admin bloqué, workflow complet créer → publier → visible → dépublier →
disparu → supprimé, pour Resources ET Projects.

## 9. Limites connues (V1)

- Les fiches pré-générées (`/{locale}/resources/{slug}`) se
  rafraîchissent à chaque visite côté navigateur ; un rebuild reste
  nécessaire pour actualiser le HTML statique (SEO) — le contenu
  dépublié reste néanmoins inaccessible entre-temps (règles).
- La recherche admin est un préfixe de titre (index simple) ; un
  fuzzing complet exigerait un service externe ou Algolia (payant).
- `adminLogs` prévu mais non écrit (§7).
