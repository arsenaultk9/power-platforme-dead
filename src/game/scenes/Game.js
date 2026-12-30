import { Scene } from 'phaser';

export class Game extends Scene
{
    constructor ()
    {
        super('Game');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0x18244a);

        this.add.text(512, 384, 'Écran de jeu prêt\nEntrée clavier détectée', {
            fontFamily: 'Arial', fontSize: 32, color: '#ffffff',
            align: 'center'
        }).setOrigin(0.5);

        this.input.keyboard.on('keydown', (event) => {
            if (event.code === 'Escape')
            {
                this.scene.start('MainMenu');
            }
        });
    }
}
