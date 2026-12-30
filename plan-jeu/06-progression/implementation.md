# Étape 6 — Expérience, niveaux et potions

## Objectif

Récompenser les combats et permettre de récupérer des ressources.

## À faire

1. Attribuer de l'expérience quand un ennemi est vaincu.
2. Définir les seuils de niveau et les caractéristiques améliorées.
3. Afficher l'expérience, le niveau, la vie et les points de pouvoir.
4. Ajouter une potion de vie et une potion de points de pouvoir.
5. Définir comment obtenir, stocker et utiliser les potions.
6. Sauvegarder automatiquement la progression et les ressources persistantes.
7. Restaurer la partie sauvegardée au lancement, selon les règles à confirmer.

Les gains, les seuils, les améliorations, les quantités restaurées et les moments
de sauvegarde sont à préciser. Le stockage dépendra du mode de lancement sur PC.

## Réglages retenus pour le prototype

- Un ennemi vaincu rapporte 50 XP une seule fois.
- Les seuils cumulatifs sont 100, 250, 450 et 700 XP.
- Chaque niveau augmente la vie maximale de 20 PV et les PP maximaux de 10.
- Chaque niveau donne une potion de vie et une potion de pouvoir.
- La potion de vie restaure 40 PV ; la potion de pouvoir restaure 50 PP.
- L'inventaire est limité à 9 potions par type.
- L’ouverture d’un portail rapporte 10 pièces, sauvegardées avec l’inventaire.
  La boutique du menu vend chaque potion à 40 pièces (clic, V pour la vie ou P pour le pouvoir).
- La potion de vie est utilisée avec la touche S ; la potion de pouvoir avec la touche 2.
- La progression utilise `localStorage` dans le navigateur Vite.
