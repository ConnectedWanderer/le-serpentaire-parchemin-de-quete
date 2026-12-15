# AGENTS.md — Parchemin de quête du Serpentaire

## Conventions projet (essentielles)

- Projet : PWA statique Svelte 5 + TypeScript strict, hors ligne, sans backend. Données navigateur uniquement (`localStorage`), export/import JSON.
- TDD : écrire/mettre à jour les tests avant l’implémentation. Les règles métier sont couvertes par des tests automatisés.
- Architecture : `ui -> store -> domain`. Le domaine (`src/lib/domain`) est pur : aucune dépendance à Svelte, DOM, `localStorage`, horloge, random ou identifiants (injectés par le store).
- Toute mutation passe par une commande/fonction de domaine validée retournant un `Result` ; l’UI n’implémente pas de règle métier.
- Messages et libellés en français. Accessibilité mobile (cibles tactiles, portrait, une main).
- Ne pas modifier `docs/specifications-fonctionnelles.md` ni `docs/architecture-technique.md` en dehors du workflow ci-dessous (étape 5), sauf correction explicitement demandée.

## Workflow des demandes fonctionnelles

Les demandes décrivent un **changement** ; les specs canoniques décrivent l’**état courant**.

1. **Demande** (`docs/demandes/NNNN-slug.md`, statut `proposée`)
   - Rédiger : contexte, objectif, changements demandés, règles/AC, hors périmètre, impacts à cadrer, questions ouvertes.
   - Aucun code. Ne pas modifier les specs canoniques.

2. **Cadrage technique** (`cadrée`)
   - Documenter l’impact : domaine, store, UI, persistance/`schemaVersion`, import/export/migration, tests, risques.
   - Trancher les questions ouvertes. Pas d’implémentation.

3. **Implémentation TDD** (`en cours`)
   - Tests d’abord (domaine puis store/UI/E2E selon impact), puis code minimal.
   - Vérifier selon portée : `npm run format:check && npm run lint && npm run typecheck && npm run test && npm run build` (+ `npm run test:e2e` si parcours/UI).

4. **Validation** (`validée`)
   - AC vérifiés manuellement/automatiquement.
   - Non-régression : création, persistance, export/import, offline, document invalide.

5. **Archivage + MAJ docs canoniques** (`archivée`)
   - Figer la demande comme historique (ne plus la modifier sauf lien/correction mineure).
   - Mettre à jour `docs/specifications-fonctionnelles.md` et `docs/architecture-technique.md` pour refléter l’état courant.
   - La demande n’est plus la source de vérité.

## Structure des demandes

- Dossier : `docs/demandes/`
- Index : `docs/demandes/README.md`
- Nommage : `NNNN-slug-court.md` (séquence sur 4 chiffres, slug kebab-case)
- Statuts : `proposée` | `cadrée` | `en cours` | `validée` | `archivée`
