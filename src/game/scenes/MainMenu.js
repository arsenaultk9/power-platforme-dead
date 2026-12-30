import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.add.image(512, 384, 'menu-arena');

        const labelStyle = {
            fontFamily: 'Arial, sans-serif', fontSize: 14, fontStyle: 'bold',
            color: '#c7d3df', letterSpacing: 3
        };

        this.add.text(44, 38, 'P P D  /  PROTOTYPE', labelStyle);
        this.add.text(980, 38, 'SOLO  •  PLATEFORME', labelStyle).setOrigin(1, 0);

        this.add.text(512, 84, 'POWER PLATFORME', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold',
            fontSize: 56, color: '#f5f7fb', stroke: '#11131f',
            strokeThickness: 6, letterSpacing: 1
        }).setOrigin(0.5);

        this.add.text(512, 155, 'DEAD', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold',
            fontSize: 100, color: '#ff795c', stroke: '#25151c',
            strokeThickness: 8, letterSpacing: 4
        }).setOrigin(0.5);

        this.add.rectangle(362, 223, 70, 2, 0x7edbed);
        this.add.rectangle(662, 223, 70, 2, 0xff9678);
        this.add.text(512, 223, 'CHOISIS TON PERSONNAGE', {
            ...labelStyle, fontSize: 13, color: '#e5e9f1', letterSpacing: 2
        }).setOrigin(0.5);

        const cards = [];
        const cardWidth = 200;
        const cardHeight = 330;
        const cardGap = 16;
        const startX = (1024 - (CHARACTERS.length * cardWidth + (CHARACTERS.length - 1) * cardGap)) / 2;
        const auraColors = {
            anthony: 0x82cfff,
            kevin: 0xff7b52,
            'marie-pierre': 0x69d7f0,
            'marc-antoine': 0xe9a8ff
        };

        CHARACTERS.forEach((character, index) => {
            const centerX = startX + index * (cardWidth + cardGap) + cardWidth / 2;
            const background = this.add.rectangle(centerX, 420, cardWidth, cardHeight, 0x111827, 0.94)
                .setStrokeStyle(2, 0x65738b)
                .setInteractive({ useHandCursor: true });

            const aura = this.add.graphics();
            aura.setPosition(centerX, 345);
            aura.setData('color', auraColors[character.id]);
            this.drawCharacterAura(aura, false);
            const characterImage = this.add.image(centerX, 345, `character-${character.id}`).setScale(2);
            const idleTween = this.tweens.add({
                targets: characterImage,
                y: 349,
                duration: 700 + index * 130,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.InOut',
                paused: !this.isCharacterUnlocked(character)
            });
            const auraTween = this.tweens.add({
                targets: aura,
                scaleX: { from: 0.96, to: 1.04 },
                scaleY: { from: 0.96, to: 1.04 },
                duration: 900 + index * 100,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.InOut',
                paused: !this.isCharacterUnlocked(character)
            });

            const lock = this.add.graphics();
            lock.setPosition(centerX, 360);
            lock.fillStyle(0x090c14, 0.92);
            lock.fillRoundedRect(-30, -28, 60, 58, 8);
            lock.lineStyle(2, 0xd4dde8);
            lock.beginPath();
            lock.arc(0, -10, 14, Math.PI, 0, false);
            lock.strokePath();
            lock.lineStyle(2, 0xd4dde8);
            lock.strokeRoundedRect(-21, 4, 42, 34, 6);
            lock.fillStyle(0xd4dde8);
            lock.fillCircle(0, 17, 3);
            lock.fillRect(-2, 17, 4, 9);

            const lockLevel = this.add.text(centerX, 406,
                `NIVEAU ${character.unlockLevel}`, {
                    fontFamily: 'Arial, sans-serif', fontSize: 9,
                    fontStyle: 'bold', color: '#d4dde8',
                    align: 'center', letterSpacing: 1
                }).setOrigin(0.5);
            this.add.text(centerX, 450, character.name.toUpperCase(), {
                fontFamily: 'Arial Black, Arial', fontSize: 16, fontStyle: 'bold',
                color: '#f3f5fa', align: 'center', letterSpacing: 1
            }).setOrigin(0.5);
            this.add.text(centerX, 474, character.trait.toUpperCase(), {
                fontFamily: 'Arial, sans-serif', fontSize: 10, fontStyle: 'bold',
                color: '#b7c8d8', align: 'center', letterSpacing: 1
            }).setOrigin(0.5);
            this.add.rectangle(centerX, 494, 142, 1, 0x46516a);
            this.add.text(centerX, 528,  character.power, {
                fontFamily: 'Arial, sans-serif', fontSize: 12, fontStyle: 'bold',
                color: '#edf3fa', align: 'center',
                wordWrap: { width: 174 },
                lineSpacing: 2
            }).setOrigin(0.5);

            background.on('pointerover', () => {
                if (this.isCharacterUnlocked(character) && this.selectedCharacterId !== character.id)
                {
                    background.setStrokeStyle(2, 0x9aa9c3);
                    this.tweens.add({
                        targets: characterImage,
                        scaleX: 2.16,
                        scaleY: 2.16,
                        duration: 120,
                        ease: 'Back.Out'
                    });
                }
            });
            background.on('pointerout', () => {
                this.tweens.add({
                    targets: characterImage,
                    scaleX: 2,
                    scaleY: 2,
                    duration: 100,
                    ease: 'Cubic.Out'
                });
                this.updateCharacterCards(cards);
            });
            background.on('pointerdown', () => {
                if (this.isCharacterUnlocked(character))
                {
                    this.selectCharacter(character.id, cards);
                    this.tweens.add({
                        targets: characterImage,
                        scaleX: 2.28,
                        scaleY: 2.28,
                        duration: 90,
                        yoyo: true,
                        ease: 'Quad.Out'
                    });
                }
            });

            cards.push({
                background, aura, auraTween, characterImage, idleTween,
                lock, lockLevel, character
            });
        });

        const highestCompletedLevel = this.getHighestCompletedLevel();
        const unlockedCharacters = CHARACTERS.filter((character) =>
            character.unlockLevel <= highestCompletedLevel);
        const savedCharacterId = this.registry.get('selectedCharacter');
        const savedCharacter = unlockedCharacters.find(({ id }) => id === savedCharacterId);
        this.selectedCharacterId = savedCharacter?.id ?? unlockedCharacters[0]?.id ?? null;
        if (this.selectedCharacterId)
        {
            this.registry.set('selectedCharacter', this.selectedCharacterId);
        }
        else
        {
            this.registry.remove('selectedCharacter');
        }
        this.updateCharacterCards(cards);

        const play = this.add.container(512, 652);
        const buttonGlow = this.add.graphics();
        const button = this.add.graphics();
        const drawButton = (hovered, pressed = false) => {
            buttonGlow.clear();
            button.clear();

            if (hovered)
            {
                buttonGlow.lineStyle(pressed ? 5 : 8, 0x7edbed, pressed ? 0.42 : 0.22);
                buttonGlow.strokePoints([
                        { x: -206, y: -36 }, { x: 206, y: -36 },
                        { x: 194, y: 36 }, { x: -206, y: 36 }
                ], true);
            }

            button.fillStyle(0x090c14, 0.98);
            button.fillPoints([
                    { x: -198, y: -30 }, { x: 198, y: -30 },
                    { x: 210, y: -24 }, { x: 198, y: 30 },
                    { x: -210, y: 30 }, { x: -198, y: 24 }
            ], true);

            button.lineStyle(hovered ? 3 : 2, hovered ? 0x9ef2ff : 0xff9678);
            button.strokePoints([
                    { x: -198, y: -30 }, { x: 198, y: -30 },
                    { x: 210, y: -24 }, { x: 198, y: 30 },
                    { x: -210, y: 30 }, { x: -198, y: 24 }
            ], true);

            button.fillStyle(hovered ? 0xffa98a : 0xff795c);
                button.fillTriangle(-198, -30, -198, 30, -210, 30);
            button.fillStyle(hovered ? 0xb5f7ff : 0x7edbed);
                button.fillTriangle(198, -30, 210, -24, 198, 30);

            button.fillStyle(0xffffff, hovered ? 0.14 : 0.08);
                button.fillTriangle(-188, -24, 148, -24, -158, -18);

            button.lineStyle(1, 0x7edbed, 0.5);
            button.beginPath();
                button.moveTo(-185, 18);
                button.lineTo(-168, 18);
                button.lineTo(-160, 10);
            button.strokePath();
        };
        drawButton(false);

        const buttonText = this.add.text(8, 0, '', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold',
            fontSize: 22, color: '#f5f7fb', letterSpacing: 1
        }).setOrigin(0.5);
        play.add([buttonGlow, button, buttonText]);
        play.setSize(420, 60).setInteractive({ useHandCursor: true });

        play.on('pointerover', () => {
            drawButton(true);
            this.tweens.add({ targets: play, scaleX: 1.035, scaleY: 1.035, duration: 100, ease: 'Cubic.Out' });
        });
        play.on('pointerout', () => {
            drawButton(false);
            this.tweens.add({ targets: play, scaleX: 1, scaleY: 1, duration: 120, ease: 'Cubic.Out' });
        });
        play.on('pointerdown', () => {
            drawButton(true, true);
            this.tweens.add({ targets: play, scaleX: 0.96, scaleY: 0.96, duration: 70, yoyo: true });
            this.time.delayedCall(70, () => this.startGame());
        });
        this.updatePlayButton(buttonText);

        this.add.text(512, 705, '1–4 POUR CHOISIR  •  ENTRÉE POUR JOUER', {
            ...labelStyle, fontSize: 11, color: '#c4cbd7', letterSpacing: 1
        }).setOrigin(0.5);
        this.add.text(512, 745, 'UN JOUEUR    /    JEU EN PRÉPARATION', {
            ...labelStyle, fontSize: 9, color: '#8090a3', letterSpacing: 2
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown', (event) => {
            const characterIndex = Number.parseInt(event.key, 10) - 1;

            if (characterIndex >= 0 && characterIndex < CHARACTERS.length)
            {
                const character = CHARACTERS[characterIndex];

                if (this.isCharacterUnlocked(character))
                {
                    this.selectCharacter(character.id, cards);
                }
            }
            else if (event.key === 'Enter')
            {
                this.startGame();
            }
        });
    }

    selectCharacter (characterId, cards)
    {
        const character = CHARACTERS.find(({ id }) => id === characterId);

        if (!character || !this.isCharacterUnlocked(character))
        {
            return;
        }

        this.selectedCharacterId = characterId;
        this.registry.set('selectedCharacter', characterId);
        this.updateCharacterCards(cards);
        this.updatePlayButton(this.playButtonText);
    }

    updateCharacterCards (cards)
    {
        cards.forEach(({ background, aura, auraTween, characterImage, idleTween, lock, lockLevel, character }) => {
            const unlocked = this.isCharacterUnlocked(character);
            const selected = unlocked && character.id === this.selectedCharacterId;
            background.setFillStyle(selected ? 0x273b57 : 0x111827, 0.96);
            background.setStrokeStyle(selected ? 3 : 2,
                selected ? 0x7edbed : unlocked ? 0x65738b : 0x3d4658);
            this.drawCharacterAura(aura, selected);
            characterImage.setAlpha(unlocked ? 1 : 0.38);
            lock.setVisible(!unlocked);
            lockLevel.setVisible(!unlocked);

            if (unlocked)
            {
                idleTween.resume();
                auraTween.resume();
                idleTween.timeScale = selected ? 1.28 : 1;
                auraTween.timeScale = selected ? 1.35 : 1;
            }
            else
            {
                idleTween.pause();
                auraTween.pause();
            }
        });
    }

    getHighestCompletedLevel ()
    {
        try
        {
            return Number.parseInt(localStorage.getItem('highestCompletedLevel') ?? '0', 10) || 0;
        }
        catch
        {
            return 0;
        }
    }

    isCharacterUnlocked (character)
    {
        return this.getHighestCompletedLevel() >= character.unlockLevel;
    }

    drawCharacterAura (aura, selected)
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

    updatePlayButton (buttonText)
    {
        const character = CHARACTERS.find(({ id }) => id === this.selectedCharacterId);

        if (!character || !this.isCharacterUnlocked(character))
        {
            this.playButtonText = buttonText;
            buttonText.setText('AUCUN PERSONNAGE DÉVERROUILLÉ');
            return;
        }

        this.playButtonText = buttonText;
        buttonText.setText(`JOUER  •  ${character.name.toUpperCase()}`);
    }

    startGame ()
    {
        const character = CHARACTERS.find(({ id }) => id === this.selectedCharacterId);

        if (character && this.isCharacterUnlocked(character))
        {
            this.scene.start('Game');
        }
    }
}
