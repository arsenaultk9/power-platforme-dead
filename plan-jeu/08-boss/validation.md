# Validation — Boss

- [x] Chaque monde se termine par son propre boss.
- [x] Chaque boss peut attaquer, subir des dégâts et être vaincu.
- [x] La victoire déclenche les récompenses et la transition prévues une seule fois.
- [x] La défaite du joueur déclenche le comportement prévu.
- [ ] Des essais de jeu confirment une difficulté globalement croissante ; noter les ajustements nécessaires.

Essais Phaser : portail bloqué avant victoire, protection hors ouverture,
impacts des quatre boss, double appel de dégâts sans double récompense,
défaite puis reprise avec tous les PV au boss. Simulation au corps à corps
avec placements et délais accélérés : 2, 2, 4 et 6 ouvertures respectivement.
À tester manuellement : la différence Mer/Volcan, le laser évitable sans
bouger et le temps disponible pour sauter hors de la faille.
