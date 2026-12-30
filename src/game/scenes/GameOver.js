import { Scene } from 'phaser';

export class GameOver extends Scene
{
    constructor ()
    {
        super('GameOver');
    }

    create ()
    {
        this.add.image(512, 384, 'menu-arena');
        this.add.rectangle(512, 384, 1024, 768, 0x090c14, 0.75);

        const title = this.add.text(512, 348, 'Game Over', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        this.tweens.add({ targets: title, y: 330, alpha: { from: 0, to: 1 }, duration: 350, ease: 'Cubic.Out' });
        this.add.text(512, 424, 'Clic ou Entrée pour revenir au menu', {
            fontFamily: 'Arial', fontSize: 20, color: '#c7d3df'
        }).setOrigin(0.5);

        const returnToMenu = () => this.scene.start('MainMenu');
        this.input.once('pointerdown', returnToMenu);
        this.input.keyboard.once('keydown-ENTER', returnToMenu);
    }
}
