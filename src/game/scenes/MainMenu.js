import { Scene } from 'phaser';

export class MainMenu extends Scene
{
    constructor ()
    {
        super('MainMenu');
    }

    create ()
    {
        this.add.image(512, 384, 'background');
        this.add.image(512, 300, 'logo').setScale(0.8);

        this.add.text(512, 430, 'Power Platforme Dead', {
            fontFamily: 'Arial Black', fontSize: 38, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(512, 500, 'Appuyez sur Entrée pour commencer', {
            fontFamily: 'Arial', fontSize: 24, color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        this.add.text(512, 550, 'Flèches ou WASD: entrée détectée', {
            fontFamily: 'Arial', fontSize: 18, color: '#dddddd',
            align: 'center'
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown-ENTER', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-UP', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-DOWN', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-LEFT', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-RIGHT', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-W', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-A', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-S', () => this.scene.start('Game'));
        this.input.keyboard.on('keydown-D', () => this.scene.start('Game'));
    }
}
