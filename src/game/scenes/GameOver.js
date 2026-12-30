import { Scene } from 'phaser';

export class GameOver extends Scene
{
    constructor ()
    {
        super('GameOver');
    }

    create ({ victory })
    {
        this.add.image(512, 384, 'menu-arena');
        this.add.rectangle(512, 384, 1024, 768, 0x090c14, 0.75);

        const title = this.add.text(512, 348, victory ? 'Victoire !' : 'Défaite', {
            fontFamily: 'Arial Black', fontSize: 64, color: '#ffffff',
            stroke: '#000000', strokeThickness: 8,
            align: 'center'
        }).setOrigin(0.5);

        this.tweens.add({ targets: title, y: 330, alpha: { from: 0, to: 1 }, duration: 350, ease: 'Cubic.Out' });
        this.add.text(512, 448, victory
            ? 'Les quatre boss sont vaincus ! Retour à la Mer avec tes acquis.\nClic ou Entrée • Menu'
            : 'Clic ou Entrée • Réessayer avec tous tes PV\nÉchap • Menu', {
            fontFamily: 'Arial', fontSize: 20, color: '#c7d3df', align: 'center', lineSpacing: 14
        }).setOrigin(0.5);

        const proceed = () => this.scene.start(victory ? 'MainMenu' : 'Game');
        this.input.once('pointerdown', proceed);
        this.input.keyboard.once('keydown-ENTER', proceed);
        this.input.keyboard.once('keyup-ESC', () => this.scene.start('MainMenu'));
    }
}
