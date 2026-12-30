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

    scene.powerText = scene.add.text(512, 48, '', {
        fontFamily: 'Arial',
        fontSize: 14,
        fontStyle: 'bold',
        color: '#ffffff',
        backgroundColor: '#111827',
        padding: { x: 10, y: 6 }
    }).setOrigin(0.5, 0).setScrollFactor(0);
}

export function showCombatText (scene, text)
{
    scene.combatText.setText(text);
    scene.combatText.setVisible(true);
    scene.time.delayedCall(650, () => scene.combatText.setVisible(false));
}

export function updatePlayerHealthText (scene)
{
    scene.playerHealthText.setText(`JOUEUR  ${scene.playerHealth} / ${scene.PLAYER_MAX_HEALTH} PV`);
}
