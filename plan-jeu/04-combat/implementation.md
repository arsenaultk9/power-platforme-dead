# Étape 4 — Combat de base

## Objectif

Combattre un ennemi simple sans utiliser encore les pouvoirs spéciaux.

## À faire

1. Définir les points de vie, les dégâts et les états vivant et vaincu.
2. Ajouter une attaque de base et une zone permettant de détecter les coups.
3. Créer un ennemi d'essai qui peut recevoir des dégâts et attaquer.
4. Afficher la vie du joueur et donner un retour visible quand un coup touche.
5. Définir ce qui arrive lorsque le joueur ou l'ennemi est vaincu.

Les commandes, la portée, la cadence et le comportement de l'ennemi sont à confirmer.
Après chaque attaque réussie, l’adversaire touché est brièvement repoussé dans
la direction opposée à l’impact.

## Choix confirmés pour cette étape

- L'attaque de base est déclenchée au clic gauche dans la direction du viseur.
- Elle atteint jusqu'à 60 pixels devant le joueur et a une cadence de 450 ms.
- Le joueur commence avec 100 points de vie et l'ennemi avec 60.
- L'attaque de base inflige 20 dégâts ; l'attaque ennemie inflige 10 dégâts.
- L'ennemi poursuit le joueur jusqu'à une portée de 520 pixels, puis attaque à 55 pixels.
- L'ennemi attaque toutes les 800 ms.
- L'ennemi vaincu devient immobile et ne combat plus.
- La santé du joueur à zéro ouvre l'écran de fin après un bref retour visible.
