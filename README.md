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

Marie-Pier est disponible au départ. Cliquez sur une carte débloquée ou
utilisez `1` à `4`, puis cliquez sur
**Jouer** ou appuyez sur **Entrée**. Utilisez `A/D` ou les flèches gauche/droite
pour avancer et `W`, `↑` ou `Espace` pour sauter. Après une chute, le personnage
réapparaît au départ. `Échap` revient au menu en jeu ; après une défaite,
cliquez ou appuyez sur **Entrée**.

Pendant la marche au sol, chaque personnage utilise six poses alternant ses
jambes et balançant ses avant-bras en opposition, générées au chargement à partir
de son sprite original. La marche suit la vitesse de déplacement. La montée,
la chute, la frappe et le retour du bras ont leurs propres poses.

Déplacez la souris pour viser et cliquez avec le bouton gauche pour utiliser
l'attaque de base au corps à corps. Elle a une portée de 60 pixels, une cadence
de 450 ms et inflige 20 dégâts. L'ennemi de chaque zone poursuit le joueur, attaque
automatiquement à portée et inflige 10 dégâts toutes les 800 ms. Les jauges
affichent la vie du joueur et de l'ennemi.

Appuyez sur **E** pour activer le pouvoir du personnage face à un ennemi vivant.
La réserve de 100 PP se régénère de 4 PP par seconde.

| Personnage | Pouvoir | Coût | Recharge |
| --- | --- | --- | --- |
| Marie-Pier | Trois clones d'eau poursuivent l'ennemi pendant 5 s | 35 PP | 12 s |
| Marc-Antoine | Black Flash inflige 40 dégâts si vous visez du côté de l'ennemi | 30 PP | 7 s |
| Kevin | Flamme éternelle inflige des dégâts périodiques du côté visé pendant 4 s | 25 PP | 8 s |
| Anthony | Infinite protège pendant 3 s et lance automatiquement un éclair bleu de 20 dégâts par seconde sur l’ennemi | 25 PP | 8 s |

Chaque ennemi vaincu rapporte 50 XP, une seule fois. Les seuils sont 100,
250, 450 puis 700 XP. Chaque niveau augmente la vie maximale de 20 PV et la
réserve maximale de pouvoir de 10 PP. Un niveau donne aussi une potion de vie
et une potion de points de pouvoir. Marc-Antoine se débloque au niveau 2,
Kevin au niveau 3 et Anthony au niveau 4.

Appuyez sur `S` pour utiliser une potion de vie (+40 PV) ou sur `2` pour
utiliser une potion de pouvoir (+50 PP). Les potions ne dépassent pas leur
maximum et leur inventaire est limité à 9 unités par type. La progression,
la vie, les points de pouvoir et l'inventaire sont sauvegardés automatiquement
dans le navigateur avec `localStorage`.

## Parcours

Chaque monde comporte trois zones. Sautez entre les plateformes, battez
l'ennemi puis placez-vous devant le portail vert et appuyez sur `F`.
La troisième zone se termine par l'arène du futur boss.

| Monde | Ennemi | Décor |
| --- | --- | --- |
| 1. Mer | Crabe corail | Fonds marins et récifs |
| 2. Volcan | Salamandre de braise | Coulées de lave et roche |
| 3. Espace | Drone orbital | Plateformes étroites en orbite |
| 4. Multivers | Spectre de faille | Mer, volcan puis espace, reliés par des portails |

Le jeu sauvegarde la zone et la victoire sur son ennemi. Après une défaite,
relancez la zone depuis le menu avec toute votre vie. Le dernier portail
ramène au menu pour refaire le parcours depuis la Mer avec vos acquis.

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
