# Architecture technique — Parchemin de quête (Le Serpentaire)

## 1. Résumé

L'application est une **PWA statique, 100 % côté client**, publiée sur GitHub Pages. Elle ne possède ni serveur, ni compte, ni base de données distante. L'état du parchemin est un **document JSON versionné conservé dans `localStorage`** et exportable/importable manuellement.

Le cœur métier est un **domaine TypeScript pur**, testé en TDD, sans dépendance à Svelte, au DOM ou au stockage. L'interface Svelte 5 est une couche mince qui affiche l'état et envoie des commandes. Toute mutation passe par une commande validée ; l'interface ne recalcule jamais une règle.

## 2. Objectifs et contraintes

### Objectifs

- Application installable sur l'écran d'accueil, utilisable hors ligne, en portrait, à une main.
- Un seul parchemin, un seul utilisateur, aucune authentification.
- Application stricte des règles de gestion, avec messages en français.
- Persistance immédiate et export/import JSON fiable.
- Base de code simple, testable, maintenable, sans dépendance serveur.
- Développement guidé par les tests (TDD).

### Contraintes

- Hébergement statique GitHub Pages, HTTPS, chemin de base `/le-serpentaire-parchemin-de-quete/`.
- Aucune ressource externe au runtime (polices, CDN, API, analytics).
- Données uniquement dans le navigateur.
- Mobile first, cibles tactiles ≥ 44 px, contrastes accessibles.
- Français comme langue unique de l'interface et des messages.

### Non-objectifs V1

- Mode sombre, i18n, comptes, cloud, synchronisation multi-appareils.
- Multi-parchemins, historique, undo, statistiques, animations de dés.
- Synchronisation multi-onglets.
- Backend, base de données, télémétrie.

## 3. Stack et outillage

| Élément                 | Choix                                                                                                                                     |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Framework UI            | Svelte 5 (runes)                                                                                                                          |
| Langage                 | TypeScript strict                                                                                                                         |
| Build                   | Vite                                                                                                                                      |
| PWA                     | `vite-plugin-pwa` + Workbox                                                                                                               |
| Tests unitaires         | Vitest                                                                                                                                    |
| Tests de composants     | `@testing-library/svelte` + jsdom                                                                                                         |
| Tests de bout en bout   | Playwright (Chromium + WebKit)                                                                                                            |
| Qualité                 | ESLint (+ `eslint-plugin-svelte`, `eslint-config-prettier`) + Prettier (+ `prettier-plugin-svelte`), husky + lint-staged (hook precommit) |
| Gestionnaire de paquets | npm, lockfile commité                                                                                                                     |
| Runtime CI              | Node.js 22 LTS                                                                                                                            |
| Hébergement             | GitHub Pages via GitHub Actions                                                                                                           |

## 4. Vue d'ensemble

```mermaid
flowchart LR
  U[Utilisateur] --> UI[UI Svelte]
  UI --> STORE[Store]
  STORE --> DOM[Domaine pur]
  STORE --> PERS[Adaptateur de persistance]
  PERS --> LS[(localStorage)]
  SW[Service Worker] -. précache .-> UI
  PAGES[GitHub Pages] --> SW
```

- **UI** : écrans de création, de parchemin et d'erreur de chargement, sections repliables, dialogues, chips.
- **Store** : détient l'état courant, l'état d'interface de session, orchestre les commandes et la persistance.
- **Domaine** : types, constantes, invariants, commandes pures, validation, import/export.
- **Persistance** : lecture/écriture d'un document JSON dans `localStorage`.
- **Service Worker** : précache de l'app shell et des assets ; aucun appel applicatif au runtime, seuls les assets statiques peuvent être mis à jour.

## 5. Couches et règles de dépendance

```mermaid
flowchart TB
  UI[src/lib/ui] --> STORE[src/lib/store]
  STORE --> DOMAIN[src/lib/domain pur]
  STORE --> PERS[src/lib/store/persistence]
  PERS --> LS[(localStorage)]
```

Règle de dépendance : `ui → store → domain`. Le domaine ne connaît ni Svelte, ni le DOM, ni `localStorage`. La persistance est injectée dans le store via un port.

### 5.1 Domaine (`src/lib/domain`)

Responsabilités :

- Définir les types du parchemin et les constantes de règles.
- Valider les données du parchemin (`validateParchmentData`), le document stocké (`validateStoredDocument`) et l'enveloppe d'export (`validateExportEnvelope`).
- Exposer des commandes pures : `(state, payload) => Result<state>`.
- Exposer des sélecteurs purs pour l'UI (`vigueurMax`, `isDead`, `canCreateParchment`, `canAdjust`).
- Gérer la création initiale, les bornes, les écrêtages et l'état de mort dérivé (`vigueur.actuelle === 0`).
- Valider et sérialiser l'export/import.
- Fournir un tirage uniforme 0..9 via une source aléatoire injectée.

Le domaine ne produit aucun effet de bord. Il ne lit ni n'écrit le stockage. Il ne génère ni identifiant ni date : les commandes qui créent un élément reçoivent l'identifiant déjà généré (`id`), et l'export reçoit l'horloge. Le store fournit ces valeurs via ses dépendances injectées. Le domaine ne dépend d'aucune API navigateur.

### 5.2 Store (`src/lib/store`)

Responsabilités :

- Détenir l'état `parchment` et l'état d'interface de session.
- Exécuter une commande, puis persister avant de commiter le nouvel état.
- Charger l'état au démarrage et gérer les erreurs de stockage.
- Détecter les transitions de Vigueur actuelle en comparant l'état avant et après une commande, pour afficher ou masquer la chip de mort ; le chargement et l'import forcent la chip à masqué.
- Exposer les actions utilisées par l'UI.
- Fournir des dépendances injectables : stockage, horloge, générateur d'identifiants, source aléatoire.

Le store est créé par une fabrique `createParchmentStore(deps)` afin de permettre des tests déterministes.

### 5.3 UI (`src/lib/ui`)

Responsabilités :

- Afficher l'écran 0, l'écran principal ou l'écran d'erreur de chargement selon l'état.
- Afficher les valeurs, listes, chips, dialogues et messages.
- Désactiver les boutons aux bornes.
- Ne contenir aucune règle métier dupliquée.
- Gérer l'accessibilité, le focus, les libellés français et les cibles tactiles.

## 6. Modèle de données

### 6.1 Types du domaine

```ts
type CapacityKey = "habilete" | "force" | "discretion";
type TalentKey =
  "savoir" | "equitation" | "tir" | "crochetage" | "melee" | "manipulation";

interface Capacite {
  initial: number;
  modificateur: number;
}

interface Vigueur {
  modificateur: number;
  actuelle: number;
}

interface Item {
  id: string;
  nom: string;
}

interface Note {
  id: string;
  titre: string;
  contenu: string;
}

interface ParchmentData {
  capacites: {
    habilete: Capacite;
    force: Capacite;
    discretion: Capacite;
    vigueur: Vigueur;
  };
  experience: number;
  destin: number;
  talents: Record<TalentKey, number>;
  equipement: {
    bourse: number;
    poignards: number;
    carreaux: number;
  };
  inventaire: {
    besace: Item[];
    poches: Item[];
  };
  alchimie: {
    herbes: Item[];
    fioles: Item[];
  };
  notes: Note[];
}
```

### 6.2 Constantes

| Constante                   | Valeur           |
| --------------------------- | ---------------- |
| `VIGUEUR_INITIALE`          | 15               |
| `XP_MAX`                    | 20               |
| `XP_COUT_AMELIORATION`      | 20               |
| `BOURSE_MIN` / `BOURSE_MAX` | 0 / 100          |
| `POIGNARDS_MAX`             | 6                |
| `CARREAUX_MAX`              | 12               |
| `BESACE_MAX`                | 10               |
| `HERBES_MAX`                | 10               |
| `FIOLES_MAX`                | 6                |
| `NOTES_MAX`                 | 10               |
| `TALENT_MAX`                | 10               |
| `NOTE_TITRE_MAX`            | 60               |
| `NOTE_CONTENU_MAX`          | 255              |
| `NOM_ELEMENT_MAX`           | 80               |
| `IMPORT_MAX_BYTES`          | 1 048 576 (1 Mo) |

La Vigueur initiale n'est pas stockée : elle est dérivée de la constante `VIGUEUR_INITIALE`. Cela évite qu'un import puisse fournir une valeur invalide.

### 6.3 Document stocké et enveloppe d'export

Le document conservé dans `localStorage` est :

```ts
interface StoredDocument {
  schemaVersion: 1;
  data: ParchmentData;
}
```

Le fichier exporté est :

```ts
interface ExportEnvelope {
  app: "serpentaire-parchemin";
  schemaVersion: 1;
  exportedAt: string; // date ISO 8601
  data: ParchmentData;
}
```

Exemple :

```json
{
  "app": "serpentaire-parchemin",
  "schemaVersion": 1,
  "exportedAt": "2026-12-13T10:30:00.000Z",
  "data": {
    "capacites": {
      "habilete": { "initial": 3, "modificateur": 0 },
      "force": { "initial": 1, "modificateur": 1 },
      "discretion": { "initial": 1, "modificateur": -1 },
      "vigueur": { "modificateur": 0, "actuelle": 15 }
    },
    "experience": 8,
    "destin": 2,
    "talents": {
      "savoir": 2,
      "equitation": 1,
      "tir": 3,
      "crochetage": 2,
      "melee": 2,
      "manipulation": 2
    },
    "equipement": {
      "bourse": 42,
      "poignards": 2,
      "carreaux": 6
    },
    "inventaire": {
      "besace": [{ "id": "6f1c…", "nom": "Corde" }],
      "poches": []
    },
    "alchimie": {
      "herbes": [{ "id": "a72e…", "nom": "tulipe noire" }],
      "fioles": []
    },
    "notes": [
      {
        "id": "c19b…",
        "titre": "Forêt des murmures",
        "contenu": "Ne pas suivre la lumière bleue."
      }
    ]
  }
}
```

### 6.4 Règles de validation

La validation des données est unique et partagée par les commandes, le chargement et l'import (`validateParchmentData`). Deux validateurs d'enveloppe la complètent : `validateStoredDocument` pour `localStorage` et `validateExportEnvelope` pour l'import. Ensemble, ils vérifient notamment :

- Tous les nombres sont des entiers sûrs (`Number.isSafeInteger`), jamais `NaN`, `Infinity` ou décimaux.
- `habilete.initial`, `force.initial`, `discretion.initial` ≥ 0.
- Pour Habileté, Force et Discrétion : `initial + modificateur` ≥ 0.
- `vigueur.modificateur` ≥ -15, donc Vigueur maximale = `15 + modificateur` ≥ 0.
- `0 ≤ vigueur.actuelle ≤ 15 + vigueur.modificateur`.
- `0 ≤ experience ≤ 20`.
- `destin` ≥ 0, sans plafond.
- Chaque talent ∈ [0, 10].
- `bourse` ∈ [0, 100], `poignards` ∈ [0, 6], `carreaux` ∈ [0, 12].
- `besace.length ≤ 10`, `herbes.length ≤ 10`, `fioles.length ≤ 6` ; `poches` sans plafond.
- `notes.length ≤ 10`.
- Chaque nom d'élément est stocké après `trim()`, non vide, et ≤ 80 caractères après ce `trim()`.
- Chaque titre de note est stocké après `trim()`, non vide, sur une seule ligne (aucun `\r` ni `\n`), et ≤ 60 caractères après ce `trim()`.
- Chaque contenu de note ≤ 255 caractères, retours à la ligne conservés.
- Les identifiants sont des UUID v4, uniques dans tout le document ; les doublons de noms sont autorisés, l'unicité ne porte que sur les identifiants.
- Aucune clé inconnue n'est acceptée (validation stricte).
- Le document stocké exige `schemaVersion === 1` ; l'enveloppe d'export exige `app === "serpentaire-parchemin"`, `schemaVersion === 1` et un `exportedAt` ISO 8601 valide (aller-retour `toISOString()`).
- La taille du fichier importé est vérifiée par l'UI avant lecture, puis re-contrôlée par `importParchment` : `IMPORT_MAX_BYTES` (1 Mo) maximum.

## 7. Commandes et gestion des erreurs

### 7.1 Résultat

Toutes les commandes retournent un résultat explicite :

```ts
type AppError = {
  code: string;
  message: string; // message français destiné à l'utilisateur
  details?: string[];
};

type Result<T> = { ok: true; value: T } | { ok: false; error: AppError };
```

Les règles métier ne lèvent pas d'exception. Les exceptions sont réservées aux erreurs de programmation. Les erreurs de stockage et de parsing sont converties en `AppError`.

### 7.2 Commandes principales

| Commande                                               | Effet                                                                                       |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| `createParchment(input)`                               | Valide les totaux 5 et 12 et les bornes, puis crée l'état initial.                          |
| `adjustExperience(state, ±1)`                          | Borne 0..20 ; refus aux bornes.                                                             |
| `improveCapacity(state, key)`                          | Exige 20 XP, remet XP à 0, ajoute 1 au point initial choisi.                                |
| `adjustDestin(state, ±1)`                              | Borne à 0 ; pas de plafond.                                                                 |
| `adjustTalent(state, key, ±1)`                         | Borne 0..10 ; refus aux bornes.                                                             |
| `adjustCapacityModifier(state, key, ±1)`               | Refuse si le point réel devient négatif.                                                    |
| `adjustVigueurModifier(state, ±1)`                     | Borne à -15 ; écrête `vigueur.actuelle` au nouveau maximum.                                 |
| `adjustVigueurActuelle(state, ±1)`                     | Borne 0..max ; refus aux bornes ; l'UI désactive − à 0 et + au maximum.                     |
| `adjustBourse(state, delta)`                           | `delta ∈ {-10, -1, +1, +10}` ; écrête dans 0..100.                                          |
| `adjustEquipment(state, key, ±1)`                      | Poignards 0..6, carreaux 0..12 ; refus aux bornes.                                          |
| `addItem(state, liste, nom, id)`                       | Valide le nom et le plafond ; reçoit l'UUID généré par le store.                            |
| `removeItem(state, liste, id)`                         | Retire l'élément ciblé.                                                                     |
| `addHerbe(state, nom, id)`, `addFiole(state, nom, id)` | Variantes pour l'alchimie ; reçoivent l'UUID généré par le store.                           |
| `addNote(state, titre, contenu, id)`                   | Valide les longueurs et le plafond de 10 notes ; reçoit l'UUID généré par le store.         |
| `updateNote(state, id, patch)`                         | Met à jour le titre et/ou le contenu ; valide les longueurs.                                |
| `removeNote(state, id)`                                | Retire la note.                                                                             |
| `moveNote(state, id, ±1)`                              | Réordonne la note dans le tableau.                                                          |
| `exportParchment(state, clock)`                        | Produit l'enveloppe d'export avec la date fournie.                                          |
| `importParchment(json)`                                | Vérifie `IMPORT_MAX_BYTES`, l'enveloppe et les données, puis retourne le nouveau parchemin. |
| `validateParchmentData(data)`                          | Vérifie tous les invariants des données.                                                    |
| `validateStoredDocument(doc)`                          | Vérifie `schemaVersion === 1` et les données du document stocké.                            |
| `validateExportEnvelope(envelope)`                     | Vérifie `app`, `schemaVersion`, `exportedAt` et les données.                                |

Les commandes qui créent un élément (`addItem`, `addHerbe`, `addFiole`, `addNote`) reçoivent l'identifiant en paramètre : le domaine reste sans effet de bord et le store génère l'UUID via `FakeIdGenerator` ou `crypto.randomUUID()` selon l'environnement.

Sélecteurs purs destinés à l'UI, qui ne remplacent jamais la validation des commandes :

| Sélecteur                   | Effet                                                                                             |
| --------------------------- | ------------------------------------------------------------------------------------------------- |
| `vigueurMax(state)`         | Retourne `15 + vigueur.modificateur`.                                                             |
| `isDead(state)`             | Retourne `vigueur.actuelle === 0` pour le badge « Mort ».                                         |
| `canCreateParchment(input)` | Vérifie les totaux 5/12 et les bornes pour activer « Valider ».                                   |
| `canAdjust(state, action)`  | Indique si un stepper, un ajout ou une suppression doit être actif (bornes, plafonds, XP, notes). |

### 7.3 Écrêtages explicitement autorisés

- **Bourse** : les boutons −10, −1, +1, +10 écrêtent dans 0..100, sans erreur.
- **Vigueur actuelle** : si une baisse de modificateur réduit la Vigueur maximale sous la valeur actuelle, la valeur actuelle est ramenée au nouveau maximum. Une transition vers 0 provoquée par cet écrêtage déclenche la chip de mort via le store, comme une baisse directe.
- **Vigueur — borne basse** : `adjustVigueurModifier` refuse une baisse qui passerait sous -15 (Vigueur maximale négative), avec un message français et sans modification de l'état.

Toutes les autres violations sont refusées : message français, état inchangé, aucun enregistrement.

### 7.4 Flux d'une commande

```mermaid
sequenceDiagram
  participant UI
  participant Store
  participant Domain
  participant Storage
  UI->>Store: action (ex. +1 bourse)
  Store->>Domain: adjustBourse(state, +1)
  Domain-->>Store: Result<ParchmentData>
  alt succès
    Store->>Storage: save(nextState)
    Storage-->>Store: ok
    Store-->>UI: état mis à jour
  else erreur métier
    Store-->>UI: message français, état inchangé
  else erreur de stockage
    Store-->>UI: message français, état non commité
  end
```

## 8. Persistance

- Clé unique : `serpentaire.parchemin`.
- Contenu : `StoredDocument` sérialisé en JSON.
- Écriture : après chaque commande réussie, **avant** de commiter l'état en mémoire. Si l'écriture échoue (quota, mode privé, etc.), l'état courant n'est pas modifié et un message français est affiché.
- L'écran 0 n'écrit rien avant la validation de la création ; aucun brouillon de création n'est persisté. L'import y est disponible : il ne remplace aucun parchemin existant et ouvre directement l'écran principal après validation.
- Chargement : au démarrage, lecture, `JSON.parse`, validation stricte par `validateStoredDocument`.
  - Aucun document : écran 0, avec l'action « Importer un parchemin ».
  - Document valide : écran principal.
  - Document invalide ou corrompu : écran d'erreur non silencieux (`ErrorScreen`), avec possibilité de télécharger le contenu brut et de démarrer une nouvelle partie. Aucune réinitialisation automatique.
- Remise à zéro : suppression de la clé, réinitialisation de l'état et de l'état d'interface, retour à l'écran 0, où l'import reste disponible.
- Multi-onglets : pas de synchronisation, dernière écriture gagnante. Risque accepté pour un usage personnel mono-onglet ; documenté dans le README.
- L'état d'interface (sections repliées, notes dépliées, brouillons d'édition de notes, résultat de la Table du destin, chip de mort fermée) n'est jamais persisté. La chip de mort n'est jamais restaurée au chargement ou à l'import.

## 9. PWA et stratégie hors ligne

Configuration cible :

```ts
const base = "/le-serpentaire-parchemin-de-quete/";

VitePWA({
  registerType: "prompt",
  injectRegister: false,
  manifest: {
    name: "Parchemin de quête du Serpentaire",
    short_name: "Parchemin",
    lang: "fr",
    display: "standalone",
    orientation: "portrait",
    start_url: base,
    scope: base,
  },
  workbox: {
    globPatterns: ["**/*.{js,css,html,svg,png,ico,webmanifest}"],
    navigateFallback: "index.html",
    cleanupOutdatedCaches: true,
  },
});
```

`base` est la même constante que celle passée à Vite, source unique pour le chemin GitHub Pages.

- Précache complet de l'app shell et des assets.
- Aucun runtime caching et aucun appel réseau applicatif : seuls les assets statiques servis par GitHub Pages peuvent être vérifiés ou récupérés par le service worker lors d'une mise à jour.
- Enregistrement : `injectRegister: false` impose un enregistrement manuel dans `src/main.ts` via `virtual:pwa-register` ; les types du module virtuel sont déclarés dans `src/vite-env.d.ts`. Aucun prompt de mise à jour n'est affiché.
- Mise à jour : le service worker est enregistré en mode `prompt`. Au démarrage, `registration.update()` est appelé ; si un worker est en attente, il est activé (`skipWaiting`) et la page est rechargée avant que l'application devienne interactive. Pendant une session, une mise à jour détectée reste en attente : elle ne recharge jamais l'application au milieu d'une saisie et sera activée au lancement suivant.
- `registerType: "autoUpdate"` est volontairement évité pour ne pas recharger l'application pendant l'édition.
- Icônes locales 192×192, 512×512, maskable, favicon et icône Apple 180×180.
- Meta iOS : `apple-mobile-web-app-capable`, `apple-mobile-web-app-status-bar-style`, `apple-mobile-web-app-title`.
- Aucune police ou ressource externe ; police système et assets embarqués.
- `viewport` sans `user-scalable=no` pour préserver le zoom accessibilité.

## 10. UI et ergonomie

### 10.1 Structure

- `App.svelte` choisit entre `CreationScreen`, `ParchmentScreen` et `ErrorScreen` selon l'état du store (aucun parchemin, parchemin valide, document stocké invalide).
- Aucun routeur : des écrans dans une seule page, pas d'URL par écran.
- `CreationScreen` propose aussi « Importer un parchemin » : l'import est disponible sur l'écran 0 comme sur l'écran principal, avec ou sans parchemin existant.
- Sections repliables avec un bouton accessible (`aria-expanded`, `aria-controls`) et une région associée.
- Par défaut, toutes les sections sont repliées. Chaque en-tête affiche un résumé compact : Vigueur actuelle/max, XP, bourse, nombre d'éléments, nombre de notes, badge « Mort ».
- L'état replié/déplié est conservé en mémoire pour la session, sans persistance.

### 10.2 Composants principaux

- `CollapsibleSection` : section repliable accessible.
- `NumberStepper` : valeur + boutons − et +, libellés français, désactivation aux bornes.
- `BourseStepper` : quatre boutons −10, −1, +1, +10.
- `ChipList` : ajout, chips avec ×, plafond et désactivation.
- `NoteCard` : titre éditable via un brouillon de session, contenu replié et éditable, flèches de réordonnancement, suppression.
- `NoteEditor` : éditeur de nouvelle note (titre et contenu), validation puis ajout replié en fin de liste ; une annulation ne consomme rien.
- `ConfirmDialog` : dialogue natif `<dialog>` pour l'import avec parchemin existant, la remise à zéro et l'amélioration de compétence.
- `DeathChip` : chip fermable en haut de l'écran.
- `ErrorBanner` : message français, `role="alert"`.
- `ErrorScreen` : écran de chargement en erreur, téléchargement du contenu brut et démarrage d'une nouvelle partie.
- `CapacityChoice` : choix Habileté / Force / Discrétion.

### 10.3 Règles d'interface

- Cibles tactiles ≥ 44 px, espacement suffisant, boutons principaux accessibles au pouce.
- Libellés et messages en français.
- Les boutons sont désactivés aux bornes plutôt que de produire une erreur, y compris pour la Vigueur actuelle (− à 0, + au maximum). L'UI consomme les sélecteurs du domaine (`vigueurMax`, `isDead`, `canCreateParchment`, `canAdjust`) et ne recalcule aucune borne.
- La chip de mort est non bloquante et fermable ; elle n'est affichée qu'après une transition en session d'une Vigueur actuelle > 0 vers 0, y compris lors d'un écrêtage de modificateur, disparaît dès que la Vigueur actuelle repasse > 0, et n'est jamais affichée au chargement ou à l'import, même si l'état précédent avait une Vigueur actuelle > 0. Le badge « Mort » reste dans l'en-tête de Capacités tant que la Vigueur actuelle est à 0.
- Les notes sont repliées par défaut ; le titre seul est visible.
- Édition d'une note existante : `NoteCard` conserve un brouillon de session (titre et contenu) non persisté ; `updateNote` n'est appelée qu'après validation (blur ou debounce), jamais à chaque frappe. Un titre vide, multiligne ou trop long est refusé sans perdre le brouillon et sans modifier l'état persisté.
- Les listes utilisent des chips avec × pour une suppression en un geste.
- Le contenu des notes et des éléments est rendu comme texte, jamais comme HTML.
- Respect de `prefers-reduced-motion`; pas d'animations indispensables.
- Safe areas iOS prises en compte (`env(safe-area-inset-bottom)`).

### 10.4 Thème

- Thème clair « parchemin », sobre, sans mode sombre en V1.
- Variables CSS pour les couleurs, espacements et tailles.
- Contrastes vérifiés, focus visible, pas de dépendance à la couleur seule.

## 11. Sécurité, vie privée et accessibilité

- Aucune donnée ne quitte le navigateur : aucun appel applicatif, pas d'analytics, pas de cookies, pas de compte. Seuls les assets statiques de l'application peuvent être vérifiés ou mis à jour par le service worker.
- Le fichier JSON importé est traité comme une entrée non fiable : parsing, validation stricte, aucune évaluation, aucun `innerHTML`.
- Les notes peuvent contenir des données personnelles : elles restent dans `localStorage` et dans les exports choisis par l'utilisateur. La sécurité physique de l'appareil reste la protection principale.
- Aucun secret, aucune clé, aucun token dans le dépôt.
- Accessibilité : libellés explicites, navigation clavier, focus géré dans les dialogues, `aria-live` pour les erreurs, zoom autorisé, contrastes suffisants.
- Le service worker ne met en cache que des assets publics de l'application.

## 12. Tests et TDD

### 12.1 Boucle TDD

Pour chaque règle ou commande :

1. Écrire un test qui échoue (rouge).
2. Implémenter le minimum pour le faire passer (vert).
3. Refactoriser sans changer le comportement.
4. Répéter.

Le domaine est développé en premier, entièrement testé, avant l'interface. Les tests de composants et les tests Playwright arrivent ensuite, sur des parcours critiques.

### 12.2 Doubles de test

Le store reçoit des dépendances injectées ; le domaine reste pur et reçoit les valeurs d'effet en paramètre :

- `FakeStorage` : lecture/écriture/erreur de quota.
- `FakeRandom` : tirages déterministes 0..9.
- `FakeClock` : date d'export fixe.
- `FakeIdGenerator` : UUID déterministes.

### 12.3 Tests unitaires du domaine

- Création : totaux 5 et 12, bornes, talents ≤ 10, refus des totaux incorrects.
- Capacités : calcul des points réels, refus des valeurs négatives, modificateurs positifs et négatifs.
- Vigueur : initiale fixe à 15, maximum calculé, actuelle bornée, écrêtage à la baisse du maximum, borne du modificateur à -15, transition de mort par baisse directe et par écrêtage.
- Expérience : bornes 0..20, amélioration à 20, remise à 0, refus de la Vigueur.
- Destin : pas de plafond, refus sous 0.
- Talents : bornes 0..10.
- Bourse : 92 +10 → 100, 8 −10 → 0, boutons aux bornes, aucune erreur d'écrêtage.
- Équipement : bornes poignards et carreaux.
- Inventaire et alchimie : plafonds, doublons, noms vides ou trop longs, suppression par identifiant.
- Notes : longueurs, retours à la ligne autorisés dans le contenu mais refusés dans le titre, ordre, suppression, ajout, plafond 10, édition du titre et du contenu.
- Import/export : aller-retour exact, versions invalides, clés inconnues, types incorrects, bornes violées, identifiants dupliqués, JSON invalide, dépassement de `IMPORT_MAX_BYTES`.
- Validation : données, document stocké et enveloppe d'export testés séparément, puis tous les invariants des données.

### 12.4 Tests du store et de la persistance

- Chargement d'un document valide.
- Absence de document → écran 0, avec import disponible.
- Écran 0 : aucune écriture avant validation ; rechargement avant validation → écran 0 vierge.
- Document corrompu → `ErrorScreen`, téléchargement du brut possible, pas de réinitialisation silencieuse.
- Écriture avant commit.
- Échec d'écriture → état inchangé, message affiché.
- Import valide depuis l'écran principal → remplacement et persistance.
- Import valide depuis l'écran 0 → écran principal et persistance.
- Import invalide → état inchangé.
- Remise à zéro → suppression et retour à l'écran 0 ; import toujours possible.
- Transition de Vigueur vers 0 → chip ; transition par écrêtage de modificateur → chip ; remontée au-dessus de 0 → chip masquée ; rechargement à 0 et import à 0 → badge seulement.

### 12.5 Tests de bout en bout (Playwright)

Projets Chromium et WebKit, viewport mobile.

1. Création : bouton « Valider » inactif, répartition, validation, arrivée sur l'écran principal ; rechargement avant validation → écran 0 vierge.
2. Persistance : modification, rechargement, valeur conservée.
3. Bourse : 92 +10 → 100 ; 8 −10 → 0.
4. Mort : chute à 0 → chip, fermeture, badge ; baisse de modificateur provoquant l'écrêtage à 0 → chip ; rechargement → badge seulement ; remontée → chip masquée ; nouvelle chute → chip à nouveau ; import d'un état à 0 → badge seulement.
5. Notes : ajout via « Nouvelle note », édition du titre (y compris remplacement complet avec passage par un champ vide) et du contenu, sauvegarde après validation, rechargement, réordonnancement, suppression, bouton « Nouvelle note » désactivé à 10.
6. Export → remise à zéro → import depuis l'écran 0 : parchemin identique.
7. Import invalide depuis l'écran 0 et depuis l'écran principal : message français, état inchangé.
8. Hors ligne : premier chargement, passage hors ligne, rechargement, application fonctionnelle.
9. Document stocké corrompu : écran d'erreur, téléchargement du contenu brut, démarrage d'une nouvelle partie.

### 12.6 Couverture

- Objectif : 100 % des commandes et invariants du domaine couverts.
- Seuil CI minimal : 90 % de branches sur `src/lib/domain`, vérifié par `npm run test:coverage`.
- Les tests de composants couvrent les interactions critiques : steppers (dont désactivation de la Vigueur actuelle à 0 et au maximum), chips, dialogues, notes (éditeur de nouvelle note, édition du titre via brouillon, bouton « Nouvelle note » désactivé à 10), écran d'erreur.
- Les tests E2E couvrent les parcours utilisateur et l'offline, pas chaque règle métier.

## 13. CI/CD

### 13.1 Intégration continue

Déclenchement sur pull request et push.

```text
npm ci
npm run format:check
npm run lint
npm run typecheck
npm run test:coverage
npm run build
npx playwright install --with-deps chromium webkit
npm run test:e2e
```

- Node.js 22 LTS, cache npm.
- La couverture de branches de `src/lib/domain` est vérifiée par le seuil de 90 % configuré dans `vitest.config.ts` : `npm run test:coverage` échoue en dessous.
- Cache des navigateurs Playwright.
- Rapports de tests et traces conservés en artefact en cas d'échec.

### 13.2 Déploiement

- Sur push `main`, après succès des vérifications : build puis publication GitHub Pages.
- Actions : `actions/configure-pages`, `actions/upload-pages-artifact`, `actions/deploy-pages`.
- Permissions : `contents: read`, `pages: write`, `id-token: write`.
- `base` Vite : `/le-serpentaire-parchemin-de-quete/`.
- Aucun `404.html` spécifique : l'application est mono-page sans routeur.
- HTTPS et domaine `github.io` fournis par Pages.

## 14. Qualité locale et hook precommit

Le hook precommit est un **confort de développement** : il empêche qu'un commit local parte avec un formatage ou un lint en échec, et il exécute les tests automatisés rapides. Il ne remplace pas la CI (§13), qui reste la référence et le seul garde-fou obligatoire avant merge et déploiement.

### 14.1 Outillage

| Outil             | Rôle                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `husky`           | Installe le hook à chaque `npm install` / `npm ci` via le script `prepare`.                                                                                                                |
| `lint-staged`     | Limite le formatage et le lint aux fichiers réellement indexés.                                                                                                                            |
| Vitest            | Exécute les tests du domaine, du store et des composants.                                                                                                                                  |
| ESLint + Prettier | Respectivement lint et formatage, sans règles de style conflictuelles (`eslint-config-prettier`) ; plugins `eslint-plugin-svelte` et `prettier-plugin-svelte` pour les fichiers `.svelte`. |

Configuration cible dans `package.json` :

```json
{
  "scripts": {
    "prepare": "husky",
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "lint": "eslint .",
    "typecheck": "svelte-check --tsconfig ./tsconfig.json",
    "test:run": "vitest run",
    "test:coverage": "vitest run --coverage",
    "test:e2e": "playwright test"
  },
  "lint-staged": {
    "*.{js,mjs,cjs,ts,svelte}": ["eslint --fix", "prettier --write"],
    "*.{css,json,md,html,yml,yaml}": ["prettier --write"]
  }
}
```

`.husky/pre-commit` :

```sh
npx lint-staged
npm run test:run
```

Le dossier `.husky/_/`, généré par husky, est ignoré par Git via `.gitignore` ; seul `.husky/pre-commit` est versionné.

### 14.2 Déroulement du hook

1. Prettier réécrit les fichiers indexés (formatage automatique, jamais bloquant).
2. ESLint `--fix` corrige ce qui est automatique ; toute erreur restante **bloque le commit** avec le message ESLint d'origine.
3. `lint-staged` réindexe les fichiers corrigés : le commit contient la version formatée, sans commit partiel incohérent.
4. `npm run test:run` exécute toute la suite Vitest : domaine, store, persistance et composants (jsdom).
5. Si un test échoue, le commit est refusé et l'état indexé est conservé pour correction.

Les tests sont volontairement exécutés en entier plutôt que filtrés par fichier modifié : la suite Vitest reste rapide et le comportement du hook est prévisible. Objectif de durée : hook complet < 10 s sur un changement courant.

### 14.3 Ce que le hook ne fait pas

- Pas de tests E2E Playwright : navigateurs, lenteur et artefacts sont réservés à la CI.
- Pas de `typecheck`, de build ni de mesure de couverture : trop lents pour un hook. La couverture est mesurée par `npm run test:coverage`, exécuté uniquement en CI.
- Pas de vérification réseau, de script spécifique à un OS ou de secret.

### 14.4 Contournement et cohérence avec la CI

- `git commit --no-verify` reste possible pour un commit de travail (WIP). Il ne dispense pas de faire passer la CI avant merge.
- La CI exécute au minimum les mêmes vérifications (`format:check`, `lint`, tests), plus le `typecheck`, la couverture (`test:coverage`), le build et les E2E ; le hook ne peut donc jamais être plus permissif que la CI.
- `husky` s'installe aussi lors du `npm ci` en CI, mais aucun hook n'y est déclenché.

### 14.5 Critères d'acceptation

- Un clone neuf suivi de `npm install` active le hook sans étape manuelle.
- Un fichier mal formaté est corrigé puis commité dans sa version formatée.
- Une erreur ESLint non auto-corrigeable refuse le commit et affiche le message.
- Un test unitaire ou de composant en échec refuse le commit.
- Les E2E ne sont jamais lancés par le hook.
- La CI échoue si `format:check`, `lint`, `typecheck`, `test:coverage` ou le build échoue.
- Le hook reste sous ~10 s sur un changement courant ; sinon, on réduit son périmètre plutôt que de le contourner.

## 15. Arborescence cible

```text
.
├── .gitignore
├── .husky/
│   └── pre-commit
├── docs/
│   ├── specifications-fonctionnelles.md
│   └── architecture-technique.md
├── public/
│   ├── icons/
│   └── favicon.svg
├── src/
│   ├── lib/
│   │   ├── domain/
│   │   │   ├── constants.ts
│   │   │   ├── types.ts
│   │   │   ├── result.ts
│   │   │   ├── creation.ts
│   │   │   ├── capacites.ts
│   │   │   ├── experience.ts
│   │   │   ├── destin.ts
│   │   │   ├── talents.ts
│   │   │   ├── equipement.ts
│   │   │   ├── inventaire.ts
│   │   │   ├── alchimie.ts
│   │   │   ├── notes.ts
│   │   │   ├── validation.ts
│   │   │   ├── selectors.ts
│   │   │   ├── importExport.ts
│   │   │   ├── random.ts
│   │   │   └── index.ts
│   │   ├── store/
│   │   │   ├── parchment.svelte.ts
│   │   │   ├── persistence.ts
│   │   │   └── uiState.svelte.ts
│   │   └── ui/
│   │       ├── components/
│   │       │   ├── CollapsibleSection.svelte
│   │       │   ├── NumberStepper.svelte
│   │       │   ├── BourseStepper.svelte
│   │       │   ├── ChipList.svelte
│   │       │   ├── NoteCard.svelte
│   │       │   ├── NoteEditor.svelte
│   │       │   ├── ConfirmDialog.svelte
│   │       │   ├── DeathChip.svelte
│   │       │   └── ErrorBanner.svelte
│   │       ├── sections/
│   │       │   ├── CapacitesSection.svelte
│   │       │   ├── ExperienceSection.svelte
│   │       │   ├── DestinSection.svelte
│   │       │   ├── TalentsSection.svelte
│   │       │   ├── EquipementSection.svelte
│   │       │   ├── InventaireSection.svelte
│   │       │   ├── AlchimieSection.svelte
│   │       │   ├── NotesSection.svelte
│   │       │   ├── TableDestinSection.svelte
│   │       │   └── SauvegardeSection.svelte
│   │       ├── screens/
│   │       │   ├── CreationScreen.svelte
│   │       │   ├── ParchmentScreen.svelte
│   │       │   └── ErrorScreen.svelte
│   │       └── layout/
│   │           └── AppShell.svelte
│   ├── App.svelte
│   ├── app.css
│   ├── main.ts
│   └── vite-env.d.ts
├── tests/
│   └── e2e/
│       ├── creation.spec.ts
│       ├── persistance.spec.ts
│       ├── mort.spec.ts
│       ├── notes.spec.ts
│       ├── import-export.spec.ts
│       ├── erreur.spec.ts
│       └── offline.spec.ts
├── index.html
├── package.json
├── package-lock.json
├── tsconfig.json
├── vite.config.ts
├── vitest.config.ts
├── playwright.config.ts
├── eslint.config.js
└── README.md
```

Les tests unitaires du domaine et du store sont colocalisés avec leur module (`*.test.ts`) pour faciliter la boucle TDD.

## 16. Feuille de route TDD

1. **Socle** : Vite + Svelte 5 + TypeScript, Vitest, Playwright, ESLint/Prettier, `.gitignore`, hook precommit, squelette PWA, CI.
2. **Domaine — fondations** : constantes, types, `Result`, validateurs, sélecteurs, tests.
3. **Création** : écran 0, répartitions, validation, tests.
4. **Capacités et Vigueur** : calculs, bornes, écrêtage, mort, tests.
5. **Expérience, destin, talents** : commandes et tests.
6. **Équipement et bourse** : boutons, écrêtage 0..100, tests.
7. **Inventaire et alchimie** : listes, plafonds, chips, tests.
8. **Notes** : édition avec brouillon, éditeur de nouvelle note, longueurs, ordre, tests.
9. **Import/export** : enveloppe, validation stricte, import depuis l'écran 0, aller-retour, tests.
10. **Store, persistance et écran d'erreur** : chargement, écriture avant commit, erreurs, `ErrorScreen`, tests.
11. **UI création** : composants, tests de composants.
12. **UI parchemin** : sections, dialogues, chips, éditeur de note, tests de composants.
13. **PWA** : manifest, icônes, service worker, enregistrement manuel, mises à jour, offline, tests E2E.
14. **Finitions** : accessibilité, une main, contrastes, README, déploiement.

## 17. Risques et compromis

| Risque                                   | Mitigation                                                                                          |
| ---------------------------------------- | --------------------------------------------------------------------------------------------------- |
| `localStorage` purgé par le navigateur   | Installation de la PWA, export JSON régulier, données non critiques.                                |
| Quota de stockage dépassé                | Écriture avant commit, message français, état inchangé.                                             |
| Perte de données multi-onglets           | Usage mono-onglet assumé, dernière écriture gagnante.                                               |
| Mise à jour PWA pendant une saisie       | `registerType: "prompt"`, activation au prochain lancement, sans prompt ni rechargement en session. |
| Import strict rejetant un fichier ancien | Version de schéma explicite ; migration future documentée.                                          |
| Suppression sans confirmation            | Choix de la suppression en un geste ; export comme filet de sécurité.                               |
| Contrôles personnalisés peu accessibles  | Boutons natifs, libellés, focus, tests clavier et WebKit.                                           |
| Tirage non uniforme                      | `crypto.getRandomValues` avec rejection sampling, tests déterministes.                              |
| iOS Safari et PWA                        | Tests WebKit, meta iOS, installation sur l'écran d'accueil.                                         |
| Hook precommit trop lent ou contourné    | Tests limités au périmètre Vitest hors E2E, budget < 10 s, CI bloquante.                            |

## 18. Décisions d'architecture

| ID      | Décision                                                                                                                                           |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ADR-001 | Svelte 5 + TypeScript + Vite pour une PWA légère et réactive.                                                                                      |
| ADR-002 | Architecture `domain` / `store` / `ui`, domaine pur et commandes validées.                                                                         |
| ADR-003 | `localStorage` avec document JSON unique versionné ; mono-onglet.                                                                                  |
| ADR-004 | Export/import avec enveloppe versionnée et validation stricte, remplacement complet.                                                               |
| ADR-005 | Vigueur initiale fixe à 15, maximum = 15 + modificateurs, Vigueur actuelle séparée et seule déclencheuse de mort.                                  |
| ADR-006 | Bourse par boutons −10, −1, +1, +10 avec écrêtage 0..100.                                                                                          |
| ADR-007 | Mort signalée par chip fermable non bloquante + badge persistant, sans modale.                                                                     |
| ADR-008 | Aucun brouillon ni état d'interface persisté ; les brouillons d'édition restent en mémoire de session.                                             |
| ADR-009 | Développement guidé par les tests (TDD), Vitest et Playwright.                                                                                     |
| ADR-010 | PWA précachée, aucun appel de données au runtime ; seuls les assets statiques sont vérifiés et mis à jour au prochain lancement.                   |
| ADR-011 | Hook precommit local (format, lint, tests hors E2E) ; la CI reste la référence (format, lint, typecheck, couverture, build, E2E).                  |
| ADR-012 | Validation séparée : données (`validateParchmentData`), document stocké (`validateStoredDocument`), enveloppe d'export (`validateExportEnvelope`). |
| ADR-013 | Import disponible depuis l'écran 0 comme depuis l'écran principal ; l'export reste réservé à un parchemin existant.                                |
| ADR-014 | Commandes pures recevant leurs identifiants et l'horloge ; sélecteurs purs exposés à l'UI pour les bornes et les désactivations.                   |
