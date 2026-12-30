import {
    getNextExperienceThreshold,
    HEALTH_POTION_RESTORE,
    POWER_POTION_RESTORE
} from '../../progression';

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

    scene.progressionText = scene.add.text(18, 64, '', {
        fontFamily: 'Arial',
        fontSize: 14,
        fontStyle: 'bold',
        color: '#dceaf7',
        backgroundColor: '#111827',
        padding: { x: 12, y: 7 }
    }).setOrigin(0, 0).setScrollFactor(0);

    scene.potionText = scene.add.text(18, 108, '', {
        fontFamily: 'Arial',
        fontSize: 13,
        color: '#dceaf7',
        backgroundColor: '#111827',
        padding: { x: 12, y: 7 },
        align: 'left'
    }).setOrigin(0, 0).setScrollFactor(0);

    scene.add.text(1006, 18, 'Clic • Attaque\nÉchap • Pause et aide', {
        fontFamily: 'Arial', fontSize: 14, color: '#c7d3df', align: 'right'
    }).setOrigin(1, 0).setScrollFactor(0);
    updateProgressionText(scene);
}

export function showCombatText (scene, text, duration = 650)
{
    scene.combatText.setText(text);
    scene.combatText.setVisible(true);
    scene.combatMessageTimer?.remove();
    scene.combatMessageTimer = scene.time.delayedCall(duration, () => scene.combatText.setVisible(false));
}

export function updatePlayerHealthText (scene)
{
    scene.playerHealthText.setText(`JOUEUR  ${scene.playerHealth} / ${scene.PLAYER_MAX_HEALTH} PV`);
}

export function updateProgressionText (scene)
{
    const nextThreshold = getNextExperienceThreshold(scene.progression.level);
    const experience = nextThreshold === null
        ? `${scene.progression.experience} XP • maximum`
        : `${scene.progression.experience} / ${nextThreshold} XP`;

    scene.progressionText.setText(`NIVEAU ${scene.progression.level}  •  ${experience}  •  ${scene.progression.coins} pièces`);
    scene.potionText.setText(
        `S • Potion de vie (${scene.progression.healthPotions}) • +${HEALTH_POTION_RESTORE} PV\n` +
        `2 • Potion de pouvoir (${scene.progression.powerPotions}) • +${POWER_POTION_RESTORE} PP`
    );
}
