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
**Jouer** ou **Reprendre**, ou appuyez sur **Entrée**. Utilisez `A/D` ou les flèches gauche/droite
pour avancer et `W`, `↑` ou `Espace` pour sauter. Après une chute, le personnage
réapparaît au départ. `Échap` met le jeu en pause et affiche l’aide.
Appuyez à nouveau sur `Échap` pour reprendre, ou sur `M` pour revenir au menu.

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
et une potion de points de pouvoir.

Un seul personnage se débloque à l’arrivée dans chaque nouveau monde :
Marc-Antoine au Volcan, Kevin dans l’Espace et Anthony dans le Multivers. Les
cadenas du menu indiquent le monde à atteindre.

### Boutique du chat

Chaque zone rapporte **10 pièces** dès que le portail s’ouvre, donc après le
boss en zone 3. Les pièces sont sauvegardées. Au menu de départ, cliquez sur
une potion ou appuyez sur `V` (vie) ou `P` (pouvoir). Chaque potion coûte
**40 pièces**. En jeu, `Échap` puis `M` permet de revenir à la boutique.

Appuyez sur `S` pour utiliser une potion de vie (+40 PV) ou sur `2` pour
utiliser une potion de pouvoir (+50 PP). Les potions ne dépassent pas leur
maximum et leur inventaire est limité à 9 unités par type. La progression,
la vie, les points de pouvoir et l'inventaire sont sauvegardés automatiquement
dans le navigateur avec `localStorage`.

## Parcours

Le personnage change automatiquement à l’arrivée dans chaque monde (Mer :
Marie-Pier, Volcan : Marc-Antoine, Espace : Kevin, Multivers : Anthony). Pour
jouer un autre personnage débloqué, passez par le menu (`Échap` puis `M`).

Chaque monde comporte trois zones. Sautez entre les plateformes, battez
l'ennemi puis placez-vous devant le portail vert et appuyez sur `F`.
Dans la troisième zone, battez aussi le boss. Approchez de l’arène, évitez
la zone rouge au moment de l’impact, puis attaquez pendant l’ouverture verte.
Le boss est protégé le reste du temps. Chaque victoire sur un boss rapporte
100 XP en plus des 50 XP de l’ennemi.

| Monde | Ennemis des zones 1, 2 et 3 | Boss et esquive |
| --- | --- | --- |
| 1. Mer | Crabe corail, méduse lunaire, poisson-globe | Roi des récifs : sautez au-dessus de l’onde |
| 2. Volcan | Salamandre de braise, chauve-souris de lave, golem de basalte | Reine du magma : sortez du geyser, puis sautez à l’onde |
| 3. Espace | Drone orbital, soucoupe furtive, robot sentinelle | Sentinelle orbitale : restez au sol sous le laser, esquivez les geysers |
| 4. Multivers | Spectre de faille, œil du chaos, masque astral | Gardien des failles : sautez hors de la colonne, puis surveillez les autres attaques |

Le jeu sauvegarde le personnage, la zone et les victoires, y compris entre
l’ennemi et le boss. Revenez dans le même navigateur à la même adresse pour
reprendre au début de la zone. Les combats inachevés recommencent, sans
répéter les combats déjà gagnés. Après une défaite, cliquez ou appuyez sur
`Entrée` pour réessayer avec tous vos PV, ou sur `Échap` pour changer de
personnage au menu. Le dernier portail affiche la victoire. Cliquez ou appuyez
sur `Entrée` pour revenir au menu et repartir en Mer avec vos acquis.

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
