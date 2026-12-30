import { CHARACTERS } from '../../characters';

const CARD_WIDTH = 200;
const CARD_HEIGHT = 330;
const CARD_GAP = 16;

export function createCharacterCards (scene)
{
    const cards = [];
    const startX = (1024 - (CHARACTERS.length * CARD_WIDTH +
        (CHARACTERS.length - 1) * CARD_GAP)) / 2;

    CHARACTERS.forEach((character, index) => {
        const centerX = startX + index * (CARD_WIDTH + CARD_GAP) + CARD_WIDTH / 2;
        const background = scene.add.rectangle(centerX, 420, CARD_WIDTH, CARD_HEIGHT, 0x111827, 0.94)
            .setStrokeStyle(2, 0x65738b)
            .setInteractive({ useHandCursor: true });

        const aura = scene.add.graphics();
        aura.setPosition(centerX, 345);
        aura.setData('color', character.color);
        drawCharacterAura(aura, false);

        const characterImage = scene.add.image(centerX, 345, `character-${character.id}`).setScale(2);
        const idleTween = scene.tweens.add({
            targets: characterImage,
            y: 349,
            duration: 700 + index * 130,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut'
        });
        const auraTween = scene.tweens.add({
            targets: aura,
            scaleX: { from: 0.96, to: 1.04 },
            scaleY: { from: 0.96, to: 1.04 },
            duration: 900 + index * 100,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.InOut'
        });

        scene.add.text(centerX, 450, character.name.toUpperCase(), {
            fontFamily: 'Arial Black, Arial',
            fontSize: 16,
            fontStyle: 'bold',
            color: '#f3f5fa',
            align: 'center',
            letterSpacing: 1
        }).setOrigin(0.5);
        scene.add.text(centerX, 474, character.trait.toUpperCase(), {
            fontFamily: 'Arial, sans-serif',
            fontSize: 10,
            fontStyle: 'bold',
            color: '#b7c8d8',
            align: 'center',
            letterSpacing: 1
        }).setOrigin(0.5);
        scene.add.rectangle(centerX, 494, 142, 1, 0x46516a);
        scene.add.text(centerX, 528, character.power, {
            fontFamily: 'Arial, sans-serif',
            fontSize: 12,
            fontStyle: 'bold',
            color: '#edf3fa',
            align: 'center',
            wordWrap: { width: 174 },
            lineSpacing: 2
        }).setOrigin(0.5);

        const locked = character.unlockLevel > scene.progression.level;
        if (locked)
        {
            scene.add.rectangle(centerX, 420, CARD_WIDTH - 4, CARD_HEIGHT - 4, 0x090c14, 0.62)
                .setStrokeStyle(2, 0x7d8798);
            scene.add.text(centerX, 420, `VERROUILLÉ\nNiveau ${character.unlockLevel}`, {
                fontFamily: 'Arial Black, Arial',
                fontSize: 18,
                fontStyle: 'bold',
                color: '#b8c1cf',
                align: 'center',
                lineSpacing: 8
            }).setOrigin(0.5);
        }

        background.on('pointerover', () => {
            if (scene.selectedCharacterId !== character.id)
            {
                background.setStrokeStyle(2, 0x9aa9c3);
                scene.tweens.add({
                    targets: characterImage,
                    scaleX: 2.16,
                    scaleY: 2.16,
                    duration: 120,
                    ease: 'Back.Out'
                });
            }
        });
        background.on('pointerout', () => {
            scene.tweens.add({
                targets: characterImage,
                scaleX: 2,
                scaleY: 2,
                duration: 100,
                ease: 'Cubic.Out'
            });
            scene.updateCharacterCards();
        });
        background.on('pointerdown', () => {
            if (character.unlockLevel <= scene.progression.level)
            {
                scene.selectCharacter(character);
            }
            scene.tweens.add({
                targets: characterImage,
                scaleX: 2.28,
                scaleY: 2.28,
                duration: 90,
                yoyo: true,
                ease: 'Quad.Out'
            });
        });

        cards.push({
            background,
            aura,
            auraTween,
            idleTween,
            character
        });
    });

    return cards;
}

export function updateCharacterCards (scene, cards)
{
    cards.forEach(({ background, aura, auraTween, idleTween, character }) => {
        const selected = character.id === scene.selectedCharacterId;
        background.setFillStyle(selected ? 0x273b57 : 0x111827, 0.96);
        background.setStrokeStyle(selected ? 3 : 2, selected ? character.color : 0x65738b);
        drawCharacterAura(aura, selected);
        idleTween.timeScale = selected ? 1.28 : 1;
        auraTween.timeScale = selected ? 1.35 : 1;
    });
}

function drawCharacterAura (aura, selected)
{
    const color = aura.getData('color');

    aura.clear();
    aura.fillStyle(color, selected ? 0.16 : 0.09);
    aura.fillEllipse(0, 5, selected ? 118 : 108, selected ? 154 : 146);

    aura.fillStyle(color, selected ? 0.22 : 0.11);
    aura.fillEllipse(0, 8, selected ? 76 : 68, selected ? 122 : 116);

    aura.lineStyle(selected ? 2 : 1, color, selected ? 0.48 : 0.28);
    aura.strokeEllipse(0, 6, selected ? 98 : 88, selected ? 138 : 130);

    aura.lineStyle(selected ? 2 : 1, color, selected ? 0.38 : 0.20);
    aura.beginPath();
    aura.moveTo(-28, -58);
    aura.lineTo(-38, -78);
    aura.moveTo(24, -55);
    aura.lineTo(34, -76);
    aura.moveTo(-38, 24);
    aura.lineTo(-54, 42);
    aura.moveTo(38, 18);
    aura.lineTo(54, 36);
    aura.strokePath();
}
