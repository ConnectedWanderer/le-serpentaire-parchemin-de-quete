# Demande 0001 — Progression des talents et XP de capacité

- Statut : `en cours` (implémentation réalisée, validation manuelle/E2E restante)
- Date : 2026-12-15
- Source : retours de premier usage

## Contexte

Après un premier usage du parchemin, plusieurs ajustements sont demandés sur l’initialisation et la mécanique de progression (destin, expérience, talents). La spec canonique actuelle (`docs/specifications-fonctionnelles.md`) ne doit pas être modifiée tant que la demande n’est pas validée et archivée (workflow : étape 5).

## Objectif

Rendre la progression des talents explicite (par points d’expérience de talent) et clarifier la distinction entre expérience de capacité et expérience de talent, tout en ajustant l’initialisation du destin.

## Changements demandés

1. **Destin initial** : à la création du personnage, initialiser les points de destin à **2** (au lieu de 0).
2. **Renommage XP capacité** : renommer « Points d’expérience » en « **Points d’expérience de capacité** » (libellé UI / règles / messages concernés).
3. **Talents — plafond** : retirer le plafond de **10** sur les talents (niveau de talent).
4. **Talents — XP de talent** : ajouter sous chaque talent un décompte « **Points d’expérience de talent** » de 0 à 10, avec boutons +/−.
   - Quand le décompte atteint **10**, gain de **+1** au talent concerné.
5. **Talents — évolution** : retirer le modificateur +/− direct sur le niveau de talent. L’évolution du talent passe par les points d’expérience de talent.

## Règles métier / critères d’acceptation

- [ ] Création : un nouveau parchemin démarre avec `destin = 2`.
- [ ] Création : les points d’expérience de capacité démarrent à 0.
- [ ] Création : chaque talent démarre avec `niveau` = points répartis (total 12, min 0, sans max par talent) et `xp` = 0.
- [ ] UI : le libellé « Points d’expérience de capacité » remplace « Points d’expérience » partout où il désigne le compteur de capacité.
- [ ] UI Talents : chaque talent affiche son niveau (lecture seule) et un compteur « Points d’expérience de talent » (0–10 visuellement, +/−).
- [ ] UI Talents : il n’existe plus de bouton +/− direct sur le niveau de talent.
- [ ] Progression talent : `+` ajoute 1 XP de talent. À 9 XP, `+` passe le compteur à 10 puis déclenche immédiatement le gain : niveau du talent +1, XP de talent remise à 0.
- [ ] Progression talent : `-` retire 1 XP de talent (min 0). Le bouton `-` est désactivé à 0.
- [ ] Le bouton `+` est désactivé quand l’XP de talent est à 10 (état transitoire non persisté normalement) ; en pratique le gain remet à 0 donc le + reste utilisable.
- [ ] Niveau de talent : entier >= 0, sans borne max.
- [ ] Non-régression : l’amélioration de capacité via 20 points d’expérience de capacité continue de fonctionner (Habileté/Force/Discrétion uniquement, jamais Vigueur).
- [ ] Persistance/export/import : un parchemin sauvegardé/exporté puis rechargé/importé conserve les nouvelles données.
- [ ] Import : un fichier invalide est refusé sans modifier l’état courant.
- [ ] Compatibilité : un document/export `schemaVersion: 1` valide est migré vers le schéma v2 au chargement/import (valeurs conservées ; `talents` nombre -> `{niveau, xp: 0}`).

## Hors périmètre

- Aucun autre changement de règle de création (vigueur, capacités, total talents de création à 12 points).
- Pas de migration cloud / multi-parchemins / historique.
- Pas de refonte visuelle hors éléments nécessaires aux nouveaux compteurs.

## Cadrage technique (décisions)

### Décisions tranchées

1. **Après gain** : quand l’XP de talent atteint 10, gain immédiat de +1 niveau et remise du compteur XP de talent à **0**.
2. **Déclenchement** : incrément atomique dans le domaine. Si `xp + 1 === 10` alors `{ niveau: niveau + 1, xp: 0 }`, sinon `{ niveau, xp: xp + 1 }`. Le compteur ne persiste jamais la valeur 10.
3. **Plafond talent** : le plafond 10 est retiré sur le **niveau** de talent, y compris à la création. La création conserve : total 12, entiers >= 0, pas de max par talent.
4. **Champ JSON XP capacité** : on conserve le champ `experience` (sémantique = XP de capacité) pour limiter le bruit ; le renommage est porté par l’UI/les messages.
5. **Schéma** : passage à `schemaVersion: 2`. `validateStoredDocument`/import acceptent v1 en le migrant vers v2 (migration pure, déterministe) ; l’écriture/export se fait en v2. Un export v1 est donc importable (migré).
6. **XP talent initiale** : 0 pour chaque talent.
7. **Répartition création talents** : total 12 conservé, min 0, pas de max par talent.

### Modèle de données (v2)

```ts
interface TalentState {
  niveau: number; // entier >= 0, sans max
  xp: number; // entier 0..9 (10 déclenche gain + reset)
}

// ParchmentData.talents
talents: Record<TalentKey, TalentState>;
```

Constantes :

- `TALENT_XP_MAX = 10` (seuil de gain)
- `TALENT_NIVEAU_MIN = 0`
- supprimer `TALENT_MAX` (ancien plafond niveau 10) ; conserver éventuellement nom explicite si utile, sinon retirer.

### Impacts fichiers

- **Domaine** : `types.ts`, `constants.ts`, `creation.ts`, `talents.ts` (devient `adjustTalentXp`), `validation.ts` (v2 + migration v1), `selectors.ts` (`canAdjust` talent xp), `importExport.ts` (export v2), `index.ts`, tests domaine.
- **Store** : `parchment.svelte.ts` (`adjustTalent` -> `adjustTalentXp`, sérialisation schemaVersion 2), tests store.
- **UI** : `TalentsSection.svelte` (affiche niveau + compteur XP), `CreationScreen.svelte` (retrait max 10 par talent, destin affiché non modifiable nulle part sauf règle existante), `ExperienceSection.svelte` (libellé), `labels.ts` si besoin.
- **Fixtures/tests** : `tests/fixtures/domain.ts`, tests domaine/store/UI/e2e impactés.

### Risques / points d’attention

- Migration v1->v2 doit préserver toutes les valeurs existantes (dont destin existant, pas forcé à 2).
- La validation doit rester stricte après migration (pas d’état partiel).
- Les IDs/notes/items ne changent pas.
- UI mobile : une ligne talent doit rester lisible à une main (niveau + compteur XP).

## Validation (étape 4)

- Tests unitaires domaine/store/UI verts.
- E2E création/progression/export-import verts.
- Vérification manuelle mobile portrait : ajout/retrait XP talent, gain de talent, libellé XP capacité, destin initial à 2.
