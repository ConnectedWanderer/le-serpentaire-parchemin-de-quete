# Parchemin de quête du Serpentaire

Application web hors ligne (PWA) pour tenir le parchemin de quête du Serpentaire sur smartphone, sans écrire dans le livre.

- Un seul parchemin, un seul utilisateur, sans compte.
- Données conservées uniquement dans le navigateur.
- Export et import JSON pour sauvegarder ou restaurer le parchemin.
- Utilisable à une main, en portrait, hors ligne et installable sur l'écran d'accueil.

## Documentation

- [Spécifications fonctionnelles](docs/specifications-fonctionnelles.md)
- [Architecture technique](docs/architecture-technique.md)

## Limites connues

- Usage mono-onglet : les modifications simultanées dans plusieurs onglets ne sont pas fusionnées.
- Les données restent dans le navigateur ; l'export JSON est le moyen de sauvegarde.

## Statut

Cadrage fonctionnel et technique terminé. L'implémentation reste à réaliser, en TDD, selon la feuille de route de l'architecture.
