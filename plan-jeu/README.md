# Plan de réalisation du jeu

Ce plan sert à construire le jeu par petites étapes jouables. Il ne contient pas
encore le code du jeu.

## Choix confirmés

- JavaScript avec le moteur Phaser, sur PC.
- Exécution du jeu dans un navigateur sur PC.
- Jeu solo de plateforme en 2D, vu de côté.
- Le joueur choisit un des quatre personnages ; chacun possède son propre pouvoir.
- La souris sert à viser et le clic gauche à activer le pouvoir du personnage.
  Le prototype utilise pour l'instant un tir purement visuel, sans dégâts.
  Ce tir disparaît au contact du sol, d'une plateforme ou d'un obstacle.
- Le dernier monde se déroule entre plusieurs univers.
- La progression est sauvegardée automatiquement.

## Personnages

| Personnage | Description | Pouvoir |
| --- | --- | --- |
| Anthony | Enfant de 12 ans aux cheveux châtains ; le plus puissant des quatre. | Infinite |
| Kevin | Musicien dans la trentaine aux cheveux longs. | Flamme éternelle |
| Marie-Pierre | Femme blonde dans la trentaine. | Clones d'eau capables d'attaquer |
| Marc-Antoine | Apparence à définir. | Black Flash |

## Étapes

1. [Choisir les outils et préparer le projet](01-preparation/implementation.md)
2. [Créer les déplacements de plateforme](02-deplacements/implementation.md)
3. [Ajouter le combat de base](03-combat/implementation.md)
4. [Créer les quatre pouvoirs](04-pouvoirs/implementation.md)
5. [Ajouter progression et potions](05-progression/implementation.md)
6. [Construire les quatre mondes](06-mondes/implementation.md)
7. [Créer les quatre boss](07-boss/implementation.md)
8. [Assembler et finaliser le jeu](08-finalisation/implementation.md)

Chaque dossier contient un fichier `implementation.md` avec les tâches et un
fichier `validation.md` avec les essais à effectuer avant de passer à la suite.
Les étapes s'appuient sur les précédentes ; garde des éléments visuels simples
jusqu'à ce que le jeu fonctionne.

## Choix à préciser

- Fonctionnement des passages entre les univers du dernier monde.
- Règles de combat, d'expérience, de potions et de difficulté.
- Apparence de Marc-Antoine et détails des personnages non précisés.
- Comment représenter la supériorité d'Anthony dans les statistiques et les pouvoirs.
- Moments où la sauvegarde automatique est effectuée.
- Direction artistique, noms et ressources originales pour les pouvoirs inspirés
  d'œuvres existantes.

Les éléments non confirmés sont des propositions, pas des décisions définitives.
