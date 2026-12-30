# Étape 8 — Boss et difficulté

## Objectif

Ajouter un boss à la fin de chaque monde, avec une difficulté croissante.

## À faire

1. Définir pour chaque boss ses attaques, ses signes avant-coureurs et ses ouvertures.
2. Créer le boss de la mer, puis ceux du volcan et de l'espace.
3. Créer le boss final du monde situé entre plusieurs univers.
4. Définir la victoire, la défaite, les récompenses et le déblocage du monde suivant.
5. Tester et ajuster la difficulté dans l'ordre des mondes, sans se limiter aux points de vie.

Règle confirmée : après l’ennemi de la zone 3, sauvegarder puis affronter le
boss dans la même arène. Annoncer les attaques, réduire la durée des ouvertures
au fil des mondes et attribuer 100 XP avant de permettre le passage avec `F`.
Les réglages des boss dans `src/game/worlds.js` restent à équilibrer en jeu.

- Le boss de Mer invoque des crabes et des méduses.
- Le boss du Volcan vole et lance des boules de feu.
- Le boss de l’Espace se téléporte dans l’arène.
- Le boss du Multivers combine les attaques précédentes, les attaques spéciales
  des autres boss, possède 180 PV et dispose d’une ouverture plus longue.
