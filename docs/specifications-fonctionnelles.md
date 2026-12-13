# Spécifications fonctionnelles : Parchemin de quête (Le Serpentaire)

## 0. Contexte

Le Serpentaire est un "roman dont vous êtes le héros". Le livre dispose d'une fiche décrivant l'état actuel de mon personnage appelé "Parchemin de quête". Afin de faciliter le maintien de ce parchemin et ne pas écrire sur le livre, je souhaite dématérialiser ce parchemin et utiliser mon smartphone comme support de mise à jour.

## 1. Périmètre

- **Support :** application web pour smartphone, en mode portrait, utilisable à une main, hors ligne et installable sur l'écran d'accueil.
- **Hébergement :** dépôt GitHub, publication sur GitHub Pages (site public, sans connexion).
- **Langue :** interface et libellés en français.
- **Utilisateur :** un seul utilisateur, un seul parchemin, sans compte.
- **Stockage :** uniquement dans le navigateur, aucun serveur.

## 2. Écran 0 : création du personnage

Affiché au premier lancement et après une remise à zéro.

- Vigueur : points initiaux fixés à 15.
- Répartition de 5 points entre Habileté, Force et Discrétion.
- Répartition de 12 points entre les 6 talents, avec 10 maximum par talent.
- Départ sans arme : poignards de jet 0, carreaux d'arbalète 0, bourse 0.
- Le bouton « Valider » reste inactif tant que les totaux ne sont pas exactement 5 et 12.
- Après validation, la répartition initiale n'est plus modifiable, sauf par la remise à zéro.

## 3. Écran principal : sections

Chaque section est repliable. Les libellés sont ceux du parchemin papier.

### Capacités

- Colonnes : Habileté, Force, Discrétion, Vigueur.
- Lignes : points initiaux, modificateurs d'équipement, points réels.
- Les modificateurs se modifient par + et −, avec des valeurs positives ou négatives.
- Les points réels sont calculés (initiaux + modificateurs) et en lecture seule.
- Cas particulier de la Vigueur : points initiaux à 15, modifiable par + et − directement alors que les 3 autres capacités ne peuvent voir leurs points initiauxs changés que par la dépense de 20 points d'expérience.

### Points d'expérience

- Compteur de 0 à 20, modifiable par + et −.
- À 20, un bouton « Améliorer une compétence » apparaît à côté du compteur.
- Le bouton consomme 20 points d'expérience, vous laisse choisir Habileté, Force ou Discrétion, et ajoute 1 aux points initiaux de la capacité choisie. La Vigueur n'est pas concernée.

### Points de destin

- Entier ≥ 0, modifiable par + et −, sans plafond.

### Talents

- Savoir, Équitation, Tir, Crochetage, Mêlée, Manipulation.
- Niveau de 0 à 10, par + et −.

### Équipements d'assassin

- Bourse : 0 à 100 (possibilité de soustraire ou ajouter un montant sous la forme d'un entier). Si la différence descend sous 0: erreur, Si l'ajout dépasse 100 alors on plafonne à 100.
- Poignards de jet : 0 à 6.
- Carreaux d'arbalète : 0 à 12.

### Inventaire

- Besace (objets communs) : liste libre, 10 éléments max.
- Poches (objets spéciaux) : liste libre, sans plafond.
- Retirer un élément doit se faire en un seul geste.

### Alchimie

- Poche à herbes : liste, 10 plantes max, doublons autorisés. Les 8 noms sont proposés (tulipe noire, trempeglace, bruma noctae, rose des prés, astorianne, bostélie, bruyère ardente, perle de noix) et la saisie libre reste possible.
- Fioles : liste libre, 6 max.
- Retirer un élément doit se faire en un seul geste.

### Notes

- Peut contenir une liste de notes courtes
- Une note = Un champ de texte libre limité à 255 caractères autourisant le retour à la ligne, sauvegardé automatiquement.
- Chaque note dispose d'un titre avec une taille limite cohérente à rentrer à sa création.
- Par défaut chaque note est repliée avec uniquement son titre de visible. Les notes peuvent être réordonnées simplement.

### Table du destin

- Un bouton qui tire un entier de 0 à 9, avec la même probabilité pour chaque chiffre.
- Seul le dernier résultat est affiché, en grand.
- Aucun effet sur le parchemin, aucun historique.

### Sauvegarde et remise à zéro

- Export du parchemin en fichier JSON et import depuis un fichier JSON.
- Un fichier invalide ou qui viole une règle est refusé.
- Bouton « Nouvelle partie » avec confirmation, qui ramène à l'écran 0.

## 4. Règles de gestion

Les règles sont appliquées par le code, sans exception. Toute action qui les viole est refusée avec un message en français, et l'état reste inchangé.

1. Points réels = points initiaux + modificateurs d'équipement (calcul automatique).
2. Points d'expérience compris entre 0 et 20.
3. « Améliorer une compétence » consomme 20 points d'expérience et ajoute 1 aux points initiaux d'Habileté, de Force ou de Discrétion, au choix. Jamais à la Vigueur.
4. Plafonds : bourse 100, poignards 6, carreaux 12, besace 10, poche à herbes 10, fioles 6, talent 10.
5. Les compteurs et les listes ne peuvent pas être négatifs.
6. Vigueur actuelle comprise entre 0 et les points réels de Vigueur. Quand elle atteint 0, une fenêtre fermable affiche un message de mort. Elle ne bloque pas l'édition, n'a qu'un bouton « Fermer », et réapparaît à chaque nouvelle chute à 0. Un indicateur « Mort » reste visible sur la section Capacités tant que la vigueur actuelle est à 0.
7. Chaque modification est enregistrée immédiatement dans le navigateur.

## 5. Critères d'acceptation

- Impossible de dépasser un plafond, quel que soit le chemin utilisé.
- Les points réels restent cohérents avec les points initiaux et les modificateurs.
- Retirer un élément d'une liste prend un seul geste.
- Le parchemin survit à la fermeture et à la réouverture de l'application.
- L'application est utilisable à une main sur un petit écran, hors ligne.
- Un export suivi d'un import redonne exactement le même parchemin.
