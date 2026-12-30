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
