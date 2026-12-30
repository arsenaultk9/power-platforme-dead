# Power Platforme Dead

Prototype de jeu de plateforme 2D en JavaScript avec Phaser.

## Prérequis

- Node.js 22.16.0
- npm 11.6.4
- Vite 8.4.6
- Phaser 4.3.0

## Lancement sur PC

Le jeu est prévu pour être exécuté dans un navigateur.

```powershell
npm install
npm run dev
```

Vite ouvre ensuite le jeu sur `http://localhost:8080` par défaut.

Sur l'écran d'accueil, cliquez sur **Jouer** ou appuyez sur **Entrée**
pour ouvrir l'écran de jeu provisoire. Les flèches et les touches WASD
fonctionnent également. Utilisez `A/D` ou les flèches gauche/droite pour
avancer, puis `W`, `↑` ou `Espace` pour sauter. Une chute réapparait le
personnage au point de départ provisoire.

Pendant la marche au sol, chaque personnage utilise six poses alternant ses
jambes et balançant ses avant-bras en opposition, générées au chargement à partir
de son sprite original. L'animation suit
la vitesse de déplacement et s'arrête à l'immobilité et pendant les sauts.

Déplacez la souris pour viser et cliquez avec le bouton gauche pour utiliser
l'attaque de base au corps à corps. Elle a une portée de 60 pixels, une cadence
de 450 ms et inflige 20 dégâts. Un ennemi d'essai poursuit le joueur, attaque
automatiquement à portée et inflige 10 dégâts toutes les 800 ms. Les jauges
affichent la vie du joueur et de l'ennemi.

Pour créer les fichiers de production:

```powershell
npm run build
```

## Structure

- `src/main.js`: démarrage de l'application.
- `src/game/main.js`: configuration Phaser.
- `src/game/scenes/`: scènes du jeu.
- `public/`: ressources publiques et styles.
- `vite/`: configurations Vite de développement et de production.
