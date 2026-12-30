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
            fontFamily: 'Arial', fontSize: 14, fontStyle: 'bold',
            color: '#b7c8d8', letterSpacing: 3
        };

        this.add.text(44, 38, 'P P D  /  PROTOTYPE', labelStyle);
        this.add.text(980, 38, 'SOLO  •  PLATEFORME', labelStyle).setOrigin(1, 0);

        this.add.text(512, 84, 'POWER PLATFORME', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold italic',
            fontSize: 56, color: '#f5f7fb', stroke: '#11131f',
            strokeThickness: 6
        }).setOrigin(0.5);

        this.add.text(512, 155, 'DEAD', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold italic',
            fontSize: 100, color: '#ff795c', stroke: '#25151c',
            strokeThickness: 8
        }).setOrigin(0.5);

        this.add.rectangle(362, 223, 70, 2, 0x7edbed);
        this.add.rectangle(662, 223, 70, 2, 0xff9678);
        this.add.text(512, 223, 'CHOISIS TON PERSONNAGE', {
            ...labelStyle, fontSize: 12, color: '#e5e9f1', letterSpacing: 2
        }).setOrigin(0.5);

        const cards = [];
        const cardWidth = 200;
        const cardHeight = 330;
        const cardGap = 16;
        const startX = (1024 - (CHARACTERS.length * cardWidth + (CHARACTERS.length - 1) * cardGap)) / 2;

        CHARACTERS.forEach((character, index) => {
            const centerX = startX + index * (cardWidth + cardGap) + cardWidth / 2;
            const background = this.add.rectangle(centerX, 420, cardWidth, cardHeight, 0x111827, 0.94)
                .setStrokeStyle(2, 0x65738b)
                .setInteractive({ useHandCursor: true });

            this.add.image(centerX, 345, `character-${character.id}`).setScale(2);
            this.add.text(centerX, 450,  character.name.toUpperCase(), {
                fontFamily: 'Arial Black, Arial', fontSize: 16, fontStyle: 'bold',
                color: '#f3f5fa', align: 'center'
            }).setOrigin(0.5);
            this.add.text(centerX, 474, character.trait.toUpperCase(), {
                fontFamily: 'Arial', fontSize: 9, fontStyle: 'bold',
                color: '#b7c8d8', align: 'center'
            }).setOrigin(0.5);
            this.add.rectangle(centerX, 494, 142, 1, 0x46516a);
            this.add.text(centerX, 528,  character.power, {
                fontFamily: 'Arial', fontSize: 12,
                color: '#e6edf7', align: 'center',
                wordWrap: { width: 174 },
                lineSpacing: 2
            }).setOrigin(0.5);

            background.on('pointerover', () => {
                if (this.selectedCharacterId !== character.id)
                {
                    background.setStrokeStyle(2, 0x9aa9c3);
                }
            });
            background.on('pointerout', () => this.updateCharacterCards(cards));
            background.on('pointerdown', () => this.selectCharacter(character.id, cards));

            cards.push({ background, character });
        });

        this.selectedCharacterId = this.registry.get('selectedCharacter') ?? CHARACTERS[0].id;
        this.registry.set('selectedCharacter', this.selectedCharacterId);
        this.updateCharacterCards(cards);

        const play = this.add.container(512, 652);
        const button = this.add.graphics();
        const drawButton = (hovered) => {
            button.clear();
            button.fillStyle(hovered ? 0xffa07f : 0xf0765c);
            button.fillPoints([
                { x: -158, y: -27 }, { x: 170, y: -27 },
                { x: 158, y: 27 }, { x: -170, y: 27 }
            ], true);
        };
        drawButton(false);
        const buttonText = this.add.text(0, 0, '', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold',
            fontSize: 24, color: '#14131c', letterSpacing: 2
        }).setOrigin(0.5);
        play.add([button, buttonText]);
        play.setSize(340, 54).setInteractive({ useHandCursor: true });
        play.on('pointerover', () => drawButton(true));
        play.on('pointerout', () => drawButton(false));
        play.on('pointerdown', () => this.startGame());
        this.updatePlayButton(buttonText);

        this.add.text(512, 705, '1–4 POUR CHOISIR  •  ENTRÉE POUR JOUER', {
            ...labelStyle, fontSize: 12, color: '#c4cbd7', letterSpacing: 1
        }).setOrigin(0.5);
        this.add.text(512, 745, 'UN JOUEUR    /    JEU EN PRÉPARATION', {
            ...labelStyle, fontSize: 10, color: '#8090a3', letterSpacing: 2
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown', (event) => {
            const characterIndex = Number.parseInt(event.key, 10) - 1;

            if (characterIndex >= 0 && characterIndex < CHARACTERS.length)
            {
                this.selectCharacter(CHARACTERS[characterIndex].id, cards);
            }
            else if (event.key === 'Enter')
            {
                this.startGame();
            }
        });
    }

    selectCharacter (characterId, cards)
    {
        this.selectedCharacterId = characterId;
        this.registry.set('selectedCharacter', characterId);
        this.updateCharacterCards(cards);
        this.updatePlayButton(this.playButtonText);
    }

    updateCharacterCards (cards)
    {
        cards.forEach(({ background, character }) => {
            const selected = character.id === this.selectedCharacterId;
            background.setFillStyle(selected ? 0x273b57 : 0x111827, 0.96);
            background.setStrokeStyle(selected ? 3 : 2, selected ? 0x7edbed : 0x65738b);
        });
    }

    updatePlayButton (buttonText)
    {
        const character = CHARACTERS.find(({ id }) => id === this.selectedCharacterId);

        if (!character)
        {
            throw new Error(`Personnage sélectionné inconnu : ${this.selectedCharacterId}.`);
        }

        this.playButtonText = buttonText;
        buttonText.setText(`JOUER — ${character.name}  ›`);
    }

    startGame ()
    {
        this.scene.start('Game');
    }
}
