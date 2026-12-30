# Validation — Design des personnages

- [x] Les quatre sprites respectent les traits confirmés; les autres choix restent des propositions.
- [x] Le pixel art de qualité SNES, l'apparence confirmée d'Anthony (cheveux dorés, bandeau, tenue ninja) et celle de Marc-Antoine sont consignés dans le plan.
- [x] Les ressources originales du prototype sont nettes et lisibles à l'échelle du jeu.
- [x] Le menu permet de choisir chaque personnage et affiche son pouvoir fixe.
- [x] Le personnage choisi apparaît dans le niveau d'essai et reste lisible pendant les déplacements.
- [ ] Les propositions visuelles ajoutées aux détails non précisés ont été validées.
- [x] Les quatre personnages alternent leurs poses de marche au sol dans les deux directions.
- [x] L'animation de marche s'arrête à l'immobilité, au saut et à la réapparition, sans modifier les collisions.

Les animations ont été vérifiées dans Phaser par un test navigateur : six images
de marche distinctes par personnage, changement de frame, orientation gauche/droite,
arrêt au repos et en l'air, réapparition et dimensions de collision conservées.
L'appréciation visuelle des nouvelles poses reste à valider manuellement.

- [x] Les avant-bras se balancent en opposition aux jambes pendant la marche,
  sans mains dupliquées ni mouvement au repos.

Les poses agrandies ont été comparées pour les quatre personnages. Les essais
en jeu ont confirmé la marche dans les deux sens, la montée, la frappe et le
maintien du corps de collision à 26 × 72 pixels.
