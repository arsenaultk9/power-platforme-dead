import { Scene } from 'phaser';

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
        this.add.text(512, 223, 'LE COMBAT COMMENCE', {
            ...labelStyle, fontSize: 12, color: '#e5e9f1', letterSpacing: 2
        }).setOrigin(0.5);

        this.add.text(512, 390, 'VS', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold italic',
            fontSize: 94, color: '#f8eadc', stroke: '#101420',
            strokeThickness: 10
        }).setOrigin(0.5).setAlpha(0.9);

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
        const buttonText = this.add.text(0, 0, 'JOUER  ›', {
            fontFamily: 'Arial Black, Arial', fontStyle: 'bold',
            fontSize: 24, color: '#14131c', letterSpacing: 2
        }).setOrigin(0.5);
        play.add([button, buttonText]);
        play.setSize(340, 54).setInteractive({ useHandCursor: true });
        play.on('pointerover', () => drawButton(true));
        play.on('pointerout', () => drawButton(false));
        play.on('pointerdown', () => this.scene.start('Game'));

        this.add.text(512, 705, 'ENTRÉE POUR JOUER  •  OU CLIQUEZ SUR JOUER', {
            ...labelStyle, fontSize: 12, color: '#c4cbd7', letterSpacing: 1
        }).setOrigin(0.5);
        this.add.text(512, 745, 'UN JOUEUR    /    JEU EN PRÉPARATION', {
            ...labelStyle, fontSize: 10, color: '#8090a3', letterSpacing: 2
        }).setOrigin(0.5);

        ['ENTER', 'UP', 'DOWN', 'LEFT', 'RIGHT', 'W', 'A', 'S', 'D'].forEach((key) => {
            this.input.keyboard.on(`keydown-${key}`, () => this.scene.start('Game'));
        });
    }
}
