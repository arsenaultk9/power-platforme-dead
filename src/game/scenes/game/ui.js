export function createGameHud (scene)
{
    scene.playerHealthText = scene.add.text(18, 18, '', {
        fontFamily: 'Arial',
        fontSize: 18,
        fontStyle: 'bold',
        color: '#e6edf7',
        backgroundColor: '#111827',
        padding: { x: 12, y: 8 }
    }).setOrigin(0, 0).setScrollFactor(0);
    updatePlayerHealthText(scene);

    scene.combatText = scene.add.text(512, 184, '', {
        fontFamily: 'Arial',
        fontSize: 18,
        fontStyle: 'bold',
        color: '#ffe0a3',
        backgroundColor: '#111827',
        padding: { x: 12, y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setVisible(false);

    scene.respawnText = scene.add.text(512, 148, '', {
        fontFamily: 'Arial',
        fontSize: 18,
        color: '#ffb49f',
        backgroundColor: '#111827',
        padding: { x: 12, y: 8 }
    }).setOrigin(0.5).setScrollFactor(0).setVisible(false);

    scene.combatMessageTimer = null;
    scene.powerText = scene.add.text(512, 18, '', {
        fontFamily: 'Arial',
        fontSize: 14,
        fontStyle: 'bold',
        color: `#${scene.character.color.toString(16).padStart(6, '0')}`,
        backgroundColor: '#111827',
        padding: { x: 10, y: 6 }
    }).setOrigin(0.5, 0).setScrollFactor(0);

    scene.add.text(1006, 18, 'Clic • Attaque\nÉchap • Menu', {
        fontFamily: 'Arial', fontSize: 14, color: '#c7d3df', align: 'right'
    }).setOrigin(1, 0).setScrollFactor(0);
}

export function showCombatText (scene, text)
{
    scene.combatText.setText(text);
    scene.combatText.setVisible(true);
    scene.combatMessageTimer?.remove();
    scene.combatMessageTimer = scene.time.delayedCall(650, () => scene.combatText.setVisible(false));
}

export function updatePlayerHealthText (scene)
{
    scene.playerHealthText.setText(`JOUEUR  ${scene.playerHealth} / ${scene.PLAYER_MAX_HEALTH} PV`);
}
