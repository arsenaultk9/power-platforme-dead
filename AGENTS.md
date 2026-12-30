# Instructions pour les agents

## Contexte du jeu

Avant de planifier, modifier ou valider le jeu, lire
[`plan-jeu/README.md`](plan-jeu/README.md). C'est la référence pour les choix
confirmés, les personnages, leurs pouvoirs et les questions encore ouvertes.
Ne pas se fier uniquement à un résumé d'une conversation précédente.

## Travail étape par étape

1. Repérer l'étape demandée dans le plan. Si elle n'est pas précisée, déterminer
   avec l'utilisateur la prochaine étape à réaliser ; ne pas supposer qu'une
   étape est terminée uniquement parce que ses fichiers existent.
2. Lire les fichiers `implementation.md` et `validation.md` du dossier de cette
   étape, ainsi que le code et les consignes applicables déjà présents.
3. Vérifier les prérequis. Si une décision non prise bloque l'implémentation,
   poser une question ciblée avant de choisir à la place de l'utilisateur.
4. Réaliser l'étape demandée sans implémenter les étapes suivantes, sauf demande
   explicite. Préserver le fonctionnement et les modifications existantes.
5. Exécuter les vérifications pertinentes et rapporter clairement les résultats
   et les vérifications manuelles ou bloquées.
6. Dans `validation.md`, ne cocher que les points effectivement vérifiés. Ne pas
   présenter l'étape comme terminée si des critères nécessaires restent à valider.
7. Résumer le travail et proposer la suite, sans commencer automatiquement une
   autre étape.

## Cohérence du plan

- Utiliser JavaScript et Phaser selon les choix confirmés dans le plan.
- Consulter le plan pour les personnages et leurs pouvoirs fixes ; ne pas rétablir
  une sélection séparée du pouvoir sans nouvelle demande.
- Mettre à jour le plan et les documents concernés lorsque l'utilisateur change
  une règle ou confirme un choix. Ne pas y inventer des détails non confirmés.
- Maintenir à jour les instructions de lancement et de validation lorsque le
  projet et ses outils sont créés ou modifiés.
- Utiliser des ressources originales ou dont l'utilisation est autorisée.
