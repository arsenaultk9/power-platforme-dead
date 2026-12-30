# Plan de réalisation du jeu

Ce plan accompagne le jeu par petites étapes jouables.

## Choix confirmés

- JavaScript avec le moteur Phaser, sur PC.
- Exécution du jeu dans un navigateur sur PC.
- Jeu solo de plateforme en 2D, vu de côté.
- Le joueur choisit un des quatre personnages ; chacun possède son propre pouvoir.
- Une attaque réussie repousse brièvement l’adversaire touché.
- Les personnages jouables commencent avec 200 points de vie.
- Marie-Pier est accessible au départ ; les autres personnages se débloquent avec la progression.
- À l’arrivée dans un monde, le personnage change automatiquement : Mer →
  Marie-Pier, Volcan → Marc-Antoine, Espace → Kevin, Multivers → Anthony. Le
  joueur peut ensuite en choisir un autre débloqué au menu.
- Chaque zone terminée rapporte 10 pièces une seule fois par passage, après le
  boss si présent. Au menu de départ, le chat gris et blanc vend des potions
  de vie et de pouvoir à 40 pièces l’unité.
- La souris sert à viser, le clic gauche à attaquer au corps à corps et `E`
  à activer le pouvoir fixe. Le tir provisoire a été remplacé par le combat.
- Ordre : Mer → Volcan → Espace → Multivers. Chaque monde compte trois zones.
  Il faut vaincre l'ennemi de la zone avant de passer au portail suivant.
- Après l’ennemi de la troisième zone, un boss apparaît dans la même arène.
  Ses attaques sont annoncées et ses ouvertures raccourcissent de monde en monde.
  Sa défaite rapporte 100 XP et ouvre le portail (`F`).
- Dans le Multivers, le joueur change d'univers avec une touche devant le portail (`F` dans le prototype).
- La progression est sauvegardée automatiquement, notamment entre l’ennemi
  et le boss. `Échap` ouvre la pause avec reprise ou retour au menu.
- Après une défaite, on peut réessayer avec tous les PV. Après le dernier
  portail, l’écran de victoire mène au menu pour repartir en Mer avec les acquis.

## Personnages

| Personnage | Description | Pouvoir | Déblocage |
| --- | --- | --- | --- |
| Marie-Pier | Femme blonde dans la trentaine. | Clones d'eau capables d'attaquer | Disponible dès le début |
| Marc-Antoine | Cheveux blonds courts et cache-cou. | Black Flash | À l’arrivée au Volcan (monde 2) |
| Kevin | Musicien dans la trentaine aux cheveux longs. | Flamme éternelle | À l’arrivée dans l’Espace (monde 3) |
| Anthony | Enfant de 12 ans aux cheveux dorés ; un oeil caché par un bandeau, l'autre bleu vif et perçant ; tenue de ninja originale inspirée du style de Gojo ; le plus puissant des quatre. | Infinite : bulle protectrice et éclairs bleus automatiques | À l’arrivée dans le Multivers (monde 4) |

La direction artistique confirmée pour les personnages est le pixel art de
qualité SNES, avec des couleurs de vêtements bien contrastées entre eux. Les
images du jeu sont dans `public/assets/characters/` (48×80 pixels, profil vers
la droite).
Les détails visuels ajoutés aux personnages dont l'apparence reste peu précisée
sont des propositions du prototype, à valider avant de les considérer définitifs.

## Étapes

1. [Choisir les outils et préparer le projet](01-preparation/implementation.md)
2. [Créer les déplacements de plateforme](02-deplacements/implementation.md)
3. [Concevoir les quatre personnages](03-personnages/implementation.md)
4. [Ajouter le combat de base](04-combat/implementation.md)
5. [Créer les quatre pouvoirs](05-pouvoirs/implementation.md)
6. [Ajouter progression et potions](06-progression/implementation.md)
7. [Construire les quatre mondes](07-mondes/implementation.md)
8. [Créer les quatre boss](08-boss/implementation.md)
9. [Assembler et finaliser le jeu](09-finalisation/implementation.md)

Chaque dossier contient un fichier `implementation.md` avec les tâches et un
fichier `validation.md` avec les essais à effectuer avant de passer à la suite.
Les étapes s'appuient sur les précédentes ; l'étape 3 remplace le personnage
provisoire par les designs validés avant d'ajouter le combat.

## Choix à préciser

- Règles de combat, d'expérience, de potions et de difficulté.
- Détails d'apparence supplémentaires de Kevin et Marie-Pierre non précisés.
- Comment représenter la supériorité d'Anthony dans les statistiques et les pouvoirs.
- Autres points de sauvegarde éventuels.
- Noms et ressources originales pour les pouvoirs inspirés d'œuvres existantes.

Les éléments non confirmés sont des propositions, pas des décisions définitives.
