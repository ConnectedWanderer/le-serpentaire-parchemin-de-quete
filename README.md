# Parchemin de quête du Serpentaire

Application web hors ligne (PWA) pour tenir le parchemin de quête du Serpentaire
sur smartphone, sans écrire dans le livre.

- Un seul parchemin, un seul utilisateur, sans compte.
- Données conservées uniquement dans le navigateur.
- Export et import JSON pour sauvegarder ou restaurer le parchemin.
- Utilisable à une main, en portrait, hors ligne et installable sur l'écran
  d'accueil.

## Documentation

- [Spécifications fonctionnelles](docs/specifications-fonctionnelles.md)
- [Architecture technique](docs/architecture-technique.md)
- [Demandes d'évolution](docs/demandes/README.md) (workflow dans [AGENTS.md](AGENTS.md))

## Développement

Prérequis : Node.js 22 ou plus récent et npm.

```bash
npm install
npm run dev
```

L'application est servie sous `/le-serpentaire-parchemin-de-quete/`.

### Commandes

| Commande                | Rôle                                          |
| ----------------------- | --------------------------------------------- |
| `npm run dev`           | Serveur de développement Vite                 |
| `npm run build`         | Build de production et service worker         |
| `npm run preview`       | Prévisualisation du build                     |
| `npm run format`        | Formatage Prettier                            |
| `npm run format:check`  | Vérification du formatage                     |
| `npm run lint`          | ESLint                                        |
| `npm run typecheck`     | Vérification TypeScript et Svelte             |
| `npm run test`          | Tests Vitest du domaine, du store et de l'UI  |
| `npm run test:coverage` | Tests avec seuil de couverture sur le domaine |
| `npm run test:e2e`      | Tests Playwright (Chromium et WebKit)         |

Les tests Playwright nécessitent l'installation des navigateurs :

```bash
npx playwright install --with-deps chromium webkit
```

Le hook Husky `pre-commit` exécute `lint-staged` puis l'ensemble des tests
Vitest. La CI reste la référence : formatage, lint, types, couverture, build et
tests de bout en bout.

## Organisation

- `src/lib/domain` : domaine TypeScript pur, indépendant de Svelte, du DOM et du
  stockage. Toutes les mutations passent par des commandes validées qui
  retournent un `Result`.
- `src/lib/store` : état applicatif Svelte, persistance `localStorage` et état
  d'interface de session. Les dépendances (stockage, horloge, identifiants,
  aléatoire) sont injectées pour les tests.
- `src/lib/ui` : écrans, sections, composants et styles. L'interface affiche
  l'état du store et lui envoie des commandes.
- `tests/e2e` : parcours utilisateur Playwright, hors ligne compris.

## Données et confidentialité

Le parchemin est enregistré dans `localStorage` sous la clé
`serpentaire.parchemin`. Aucune donnée n'est envoyée à un serveur, aucun compte
ni cookie n'est utilisé. L'export JSON est le moyen de sauvegarde et de
restauration.

Un document stocké illisible ou invalide n'est jamais réinitialisé
silencieusement : un écran d'erreur permet de télécharger le contenu brut ou de
démarrer une nouvelle partie.

## Déploiement

Le workflow `.github/workflows/ci.yml` vérifie chaque push et pull request. Le
workflow `.github/workflows/deploy.yml` publie `dist` sur GitHub Pages après un
`CI` réussi sur `main`. Le chemin de base Vite est
`/le-serpentaire-parchemin-de-quete/`.

## Limites connues

- Usage mono-onglet : les modifications simultanées dans plusieurs onglets ne
  sont pas fusionnées.
- Les données restent dans le navigateur ; l'export JSON est le moyen de
  sauvegarde.
- Le service worker est enregistré en mode « prompt » : une mise à jour détectée
  pendant une session est activée au lancement suivant.
