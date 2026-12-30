# Validation — Combat

- [x] Une attaque touche un ennemi à portée et réduit sa vie.
- [x] Une attaque hors de portée ne lui inflige aucun dégât.
- [x] Le joueur perd de la vie lorsqu'une attaque ennemie le touche.
- [x] Un combattant vaincu ne continue pas à combattre.
- [x] La vie affichée correspond à la vie restante.
- [x] Le bras du personnage se lève pendant une attaque de base.
- [ ] Une attaque au corps à corps repousse l’ennemi.
- [ ] Une attaque ennemie repousse le joueur.

Seuils vérifiés dans Phaser : frappe à 60 px mais pas à 61, cadence de 450 ms
mais pas 449 ; poursuite à 520 px mais pas à 521, attaque à 55 px mais pas à
56, cadence de 800 ms mais pas 799. Après une défaite, les clones disparaissent
et le retour au menu par Entrée fonctionne depuis l'écran de fin.
