# Spécifications fonctionnelles : Parchemin de quête (Le Serpentaire)

## 0. Contexte

Le Serpentaire est un « roman dont vous êtes le héros ». Le livre dispose d'une fiche décrivant l'état actuel du personnage, appelée « Parchemin de quête ». Afin de faciliter le maintien de ce parchemin sans écrire sur le livre, l'objectif est de le dématérialiser et d'utiliser le smartphone comme support de mise à jour.

## 1. Périmètre

- **Support :** application web pour smartphone, en mode portrait, utilisable à une main, hors ligne et installable sur l'écran d'accueil.
- **Hébergement :** dépôt GitHub, publication sur GitHub Pages (site public, sans connexion).
- **Langue :** interface et libellés en français.
- **Utilisateur :** un seul utilisateur, un seul parchemin, sans compte.
- **Stockage :** uniquement dans le navigateur, aucun serveur, aucune donnée envoyée à l'extérieur.
- **Approche :** les règles ci-dessous sont appliquées par le code et couvertes par des tests automatisés écrits avant l'implémentation (TDD).

## 2. Écran 0 : création du personnage

Affiché au premier lancement et après une remise à zéro. Aucun brouillon de création n'est conservé : un rechargement ou une fermeture avant validation ramène à un écran 0 vierge.

- **Vigueur initiale :** fixée à 15, non modifiable. La Vigueur actuelle initiale est également à 15.
- **Capacités :** répartition de 5 points entiers entre Habileté, Force et Discrétion (chaque valeur ≥ 0).
- **Talents :** répartition de 12 points entiers entre les 6 talents, avec 10 maximum par talent.
- **Équipement de départ :** aucun équipement, poignards de jet 0, carreaux d'arbalète 0, bourse 0.
- **Autres valeurs initiales :** points d'expérience 0, points de destin 0, listes vides.
- Le bouton « Valider » reste inactif tant que les conditions suivantes ne sont pas toutes réunies : totaux exactement 5 et 12, et toutes les valeurs dans leurs bornes.
- **Import :** un bouton « Importer un parchemin » est disponible sur l'écran 0. Il lit un fichier exporté, le valide puis ouvre directement l'écran principal ; aucun parchemin existant n'est écrasé. Un rechargement avant l'import laisse l'écran 0 vierge.
- Après validation, la répartition de création n'est plus modifiable directement. Seules les améliorations par points d'expérience peuvent augmenter les points initiaux d'Habileté, de Force ou de Discrétion. La Vigueur initiale reste définitivement à 15.
- La validation écrit immédiatement l'état complet du parchemin et ouvre l'écran principal.

## 3. Écran principal : sections

Chaque section est repliable. Les libellés sont ceux du parchemin papier. L'état replié/déplié des sections est conservé pour la session uniquement ; il n'est pas enregistré.

### Capacités

- Colonnes : Habileté, Force, Discrétion, Vigueur.
- Lignes : points initiaux, modificateurs d'équipement, points réels.
- **Points initiaux :** en lecture seule. Pour Habileté, Force et Discrétion, ils ne changent qu'à la création et par la dépense de points d'expérience. Pour la Vigueur, ils valent toujours 15.
- **Modificateurs d'équipement :** modifiables par + et −, avec des valeurs entières positives ou négatives.
- **Points réels :** calculés automatiquement (points initiaux + modificateurs) et en lecture seule.
  - Pour Habileté, Force et Discrétion : points réels = points initiaux + modificateurs.
  - Pour la Vigueur : points réels = 15 + modificateurs. Cette valeur constitue la **Vigueur maximale**.
- Aucun point réel ne peut être négatif. Une modification qui rendrait un point réel négatif est refusée avec un message en français, et l'état reste inchangé.
- **Vigueur actuelle :** compteur séparé, affiché dans la section Capacités, modifiable par + et −, compris entre 0 et la Vigueur maximale. Le bouton − est désactivé à 0 et le bouton + est désactivé à la Vigueur maximale. C'est la seule valeur qui déclenche la mort.
- Une augmentation de la Vigueur maximale ne modifie pas la Vigueur actuelle.
- Si une modification de modificateur fait baisser la Vigueur maximale sous la Vigueur actuelle, la Vigueur actuelle est automatiquement ramenée au nouveau maximum (écrêtage).
- **Mort :** quand la Vigueur actuelle passe, dans l'application, d'une valeur supérieure à 0 à 0, une chip fermable « Vigueur à 0 — Mort » apparaît en haut de l'écran principal. Elle est non bloquante et ne modifie pas le comportement de l'application. La chip disparaît dès que la Vigueur actuelle repasse au-dessus de 0 ; elle réapparaît à chaque nouvelle transition, dans l'application, d'une valeur supérieure à 0 vers 0. Elle ne s'affiche jamais au chargement ni à l'import, y compris lorsque l'état précédent avait une Vigueur actuelle supérieure à 0. Un badge « Mort » reste visible dans l'en-tête de la section Capacités tant que la Vigueur actuelle est à 0.

### Points d'expérience

- Compteur de 0 à 20, modifiable par + et −. Les boutons sont désactivés aux bornes.
- À 20, un bouton « Améliorer une compétence » apparaît à côté du compteur.
- Le bouton ouvre un choix entre Habileté, Force et Discrétion. La Vigueur n'est jamais proposée.
- La confirmation du choix consomme 20 points d'expérience, remet le compteur à 0 et ajoute 1 aux points initiaux de la capacité choisie. Une annulation ne consomme rien.

### Points de destin

- Entier ≥ 0, modifiable par + et −, sans plafond.
- Le bouton − est désactivé à 0.

### Talents

- Savoir, Équitation, Tir, Crochetage, Mêlée, Manipulation.
- Niveau entier de 0 à 10, modifiable par + et −. Les boutons sont désactivés aux bornes.

### Équipements d'assassin

- **Bourse :** entier de 0 à 100, modifiable par quatre boutons : −10, −1, +1, +10.
  - Les valeurs sont écrêtées aux bornes : à 92, +10 donne 100 ; à 8, −10 donne 0.
  - Aucune erreur n'est affichée pour un dépassement : l'écrêtage est silencieux.
  - Les boutons sont désactivés lorsque la borne correspondante est atteinte.
  - Aucune saisie libre de montant n'est proposée.
- **Poignards de jet :** entier de 0 à 6, modifiable par + et −, boutons désactivés aux bornes.
- **Carreaux d'arbalète :** entier de 0 à 12, modifiable par + et −, boutons désactivés aux bornes.

### Inventaire

- **Besace (objets communs) :** liste libre, 10 éléments maximum.
- **Poches (objets spéciaux) :** liste libre, sans plafond.
- Chaque élément est un texte non vide, limité à 80 caractères. Les doublons sont autorisés.
- Un élément est ajouté via un champ de saisie et un bouton « Ajouter », désactivé lorsque le plafond est atteint.
- Chaque élément est affiché sous forme de chip avec un bouton ×. Retirer un élément se fait en un seul geste, sans confirmation.

### Alchimie

- **Poche à herbes :** liste, 10 plantes maximum, doublons autorisés.
  - Les 8 noms sont proposés : tulipe noire, trempeglace, bruma noctae, rose des prés, astorianne, bostélie, bruyère ardente, perle de noix.
  - La saisie libre reste possible.
  - Chaque nom est un texte non vide, limité à 80 caractères.
- **Fioles :** liste libre, 6 éléments maximum, doublons autorisés. Chaque nom est un texte non vide, limité à 80 caractères.
- Chaque élément est affiché sous forme de chip avec un bouton ×. Retirer un élément se fait en un seul geste, sans confirmation.
- Le bouton « Ajouter » est désactivé lorsque le plafond est atteint.

### Notes

- Liste de notes courtes, limitées à 10.
- Une note possède un titre et un contenu :
  - **Titre :** texte non vide, sur une ligne, limité à 60 caractères. Il est modifiable après création.
  - **Contenu :** texte libre limité à 255 caractères, retours à la ligne autorisés. Il est modifiable après création.
- Pour une note existante, le titre et le contenu sont sauvegardés automatiquement après une modification valide, à la sortie du champ ou après une courte pause de saisie (debounce), jamais à chaque frappe. Un titre vide, sur plusieurs lignes ou de plus de 60 caractères est refusé avec un message en français, sans perdre la saisie en cours.
- Par défaut, chaque note est repliée et seul son titre est visible. Un appui sur la note la déplie ou la replie. L'état replié/déplié des notes n'est pas persisté.
- Les notes peuvent être réordonnées avec des boutons flèche haut et flèche bas. L'ordre est persisté avec les notes.
- Une note peut être supprimée en un seul geste, sans confirmation.
- Le bouton « Nouvelle note » ouvre un éditeur. Après validation, la note est ajoutée repliée à la fin de la liste. Le bouton est désactivé lorsque la limite de 10 notes est atteinte.

### Table du destin

- Un bouton tire un entier de 0 à 9, avec la même probabilité pour chaque chiffre.
- Seul le dernier résultat est affiché, en grand.
- Aucun effet sur le parchemin, aucun historique.
- Le dernier résultat n'est pas persisté : il disparaît au rechargement.

### Sauvegarde et remise à zéro

- **Export :** télécharge le parchemin dans un fichier JSON versionné. Le nom proposé est `parchemin-serpentaire-AAAA-MM-JJ.json`.
- **Import :** lit un fichier JSON exporté, valide l'enveloppe, la structure et toutes les règles, puis remplace le parchemin après confirmation s'il en existe déjà un. Sur l'écran 0, l'import ne remplace rien et ouvre directement l'écran principal.
  - Un fichier invalide ou qui viole une règle est refusé avec un message en français.
  - Aucun état partiel n'est appliqué : en cas d'échec, le parchemin courant reste inchangé.
  - Seule la version de schéma 1 est acceptée.
- **Nouvelle partie :** bouton avec confirmation. Il efface le parchemin stocké, réinitialise l'interface et ramène à l'écran 0.
- L'export n'est proposé que lorsqu'un parchemin existe. L'import est proposé sur l'écran 0 et sur l'écran principal.

## 4. Règles de gestion

Les règles sont appliquées par le code. Sauf les deux exceptions d'écrêtage explicitement prévues (bourse et Vigueur actuelle), toute action qui viole une règle est refusée avec un message en français, et l'état reste inchangé.

1. Points réels = points initiaux + modificateurs d'équipement (calcul automatique).
2. Points d'expérience compris entre 0 et 20.
3. « Améliorer une compétence » consomme 20 points d'expérience et ajoute 1 aux points initiaux d'Habileté, de Force ou de Discrétion, au choix. Jamais à la Vigueur.
4. Plafonds : bourse 100, poignards 6, carreaux 12, besace 10, poche à herbes 10, fioles 6, talent 10, notes 10, titre de note 60 caractères, contenu de note 255 caractères, nom d'élément 80 caractères.
5. Les compteurs, les points réels et les listes ne peuvent pas être négatifs.
6. Vigueur : points initiaux fixés à 15 et non modifiables ; Vigueur maximale = 15 + modificateurs ; Vigueur actuelle comprise entre 0 et la Vigueur maximale. La Vigueur actuelle est la seule valeur dont l'atteinte de 0 déclenche la mort.
7. Toute modification appliquée au parchemin existant est enregistrée immédiatement dans le navigateur. Les saisies de l'écran 0 ne sont jamais persistées avant validation.
8. Une modification qui rendrait un point réel négatif est refusée avec un message en français, et l'état reste inchangé.
9. Bourse : les boutons −10, −1, +1 et +10 écrêtent le résultat dans l'intervalle 0 à 100. Aucune erreur n'est affichée pour un dépassement ; les boutons sont désactivés aux bornes.
10. Si une baisse de modificateur fait passer la Vigueur maximale sous la Vigueur actuelle, la Vigueur actuelle est écrêtée au nouveau maximum. Si cet écrêtage amène la Vigueur actuelle à 0, la chip de mort s'affiche conformément à la règle 11.
11. Quand la Vigueur actuelle passe, dans l'application, d'une valeur supérieure à 0 à 0, une chip fermable « Vigueur à 0 — Mort » apparaît. Elle est non bloquante, disparaît dès que la Vigueur actuelle repasse au-dessus de 0, et réapparaît à chaque nouvelle transition de ce type. Elle ne s'affiche jamais au chargement ni à l'import, y compris lorsque l'état précédent avait une Vigueur actuelle supérieure à 0. Un badge « Mort » reste visible dans l'en-tête de la section Capacités tant que la Vigueur actuelle est à 0.
12. L'import est strict : enveloppe, version de schéma, types, bornes, identifiants techniques des éléments et des notes (UUID v4 uniques dans tout le document) et règles sont validés avant tout remplacement. Les doublons autorisés portent sur les noms, jamais sur les identifiants.
13. Aucun brouillon de création ni état d'interface (sections repliées, notes dépliées, brouillons d'édition de notes, résultat de la Table du destin) n'est persisté.

## 5. Critères d'acceptation

- La Vigueur initiale reste à 15 et n'est jamais éditable.
- La Vigueur actuelle ne dépasse jamais la Vigueur maximale et ne descend jamais sous 0. Le bouton − est désactivé à 0 et le bouton + à la Vigueur maximale.
- Aucun point réel n'est négatif, quel que soit le chemin utilisé.
- Impossible de dépasser un plafond, quel que soit le chemin utilisé.
- La bourse ne sort jamais de l'intervalle 0 à 100 via les boutons, et les écrêtages 92 +10 → 100 et 8 −10 → 0 sont respectés.
- Les points réels restent cohérents avec les points initiaux et les modificateurs.
- La chip de mort est fermable, non bloquante, disparaît dès que la Vigueur actuelle repasse au-dessus de 0, et n'est jamais affichée au chargement ou à l'import. Le badge « Mort » reste visible tant que la Vigueur actuelle est à 0.
- Retirer un élément d'une liste prend un seul geste.
- Le titre et le contenu d'une note existante sont éditables.
- Le bouton « Nouvelle note » est désactivé lorsque 10 notes existent.
- Le parchemin survit à la fermeture et à la réouverture de l'application.
- L'application est utilisable à une main sur un petit écran, hors ligne.
- Un export suivi d'un import redonne exactement le même parchemin.
- Un import invalide est refusé sans modifier le parchemin courant.
- Un rechargement avant validation de la création repart d'un écran 0 vierge.
- Les règles ci-dessus sont couvertes par des tests automatisés écrits avant l'implémentation.
