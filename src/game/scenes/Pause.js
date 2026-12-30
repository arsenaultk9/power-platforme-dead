import { Scene } from 'phaser';
import { EXPERIENCE_PER_BOSS, EXPERIENCE_PER_DEFEAT, HEALTH_POTION_RESTORE, POWER_POTION_RESTORE } from '../progression';

export class Pause extends Scene
{
    constructor ()
    {
        super('Pause');
    }

    create ()
    {
        const game = this.scene.get('Game');
        const { character, power } = game;
        this.input.setDefaultCursor('default');
        this.add.rectangle(512, 384, 1024, 768, 0x060e20, 0.86);
        this.add.rectangle(512, 384, 824, 610, 0x111b30).setStrokeStyle(2, 0x7edbed);
        const text = (y, message, size, color) => this.add.text(512, y, message, {
            fontFamily: 'Arial', fontSize: size, color, align: 'center', lineSpacing: 10
        }).setOrigin(0.5);
        text(145, 'PAUSE', 46, '#ff9678');
        text(215, `${character.name}  •  ${game.powerName}  •  ${power.cost} PP / ${power.cooldown / 1000} s`, 22, '#7edbed');
        text(252, power.help, 18, '#ffffff');
        text(400, [
            'A / D ou ← / → : marcher     •     W, ↑ ou Espace : sauter',
            'Souris : viser     •     Clic gauche : frapper     •     E : pouvoir',
            `S : potion de vie (+${HEALTH_POTION_RESTORE} PV)     •     2 : potion de pouvoir (+${POWER_POTION_RESTORE} PP)`,
            `Ennemi : ${EXPERIENCE_PER_DEFEAT} XP     •     Boss : ${EXPERIENCE_PER_BOSS} XP     •     Niveau : +PV, +PP et potions`,
            'Évite les zones rouges puis frappe pendant l’ouverture.',
            'F devant le portail vert : zone suivante'
        ], 19, '#e6edf7');
        const resume = () => {
            this.input.setDefaultCursor('none');
            this.scene.resume('Game');
            this.scene.stop();
        };
        const menu = () => {
            this.scene.stop('Game');
            this.scene.start('MainMenu');
        };
        text(562, 'ÉCHAP  •  REPRENDRE', 24, '#79ffcb').setInteractive({ useHandCursor: true }).on('pointerdown', resume);
        text(622, 'M  •  SAUVEGARDER ET REVENIR AU MENU', 18, '#ffce85').setInteractive({ useHandCursor: true }).on('pointerdown', menu);
        this.input.keyboard.once('keyup-ESC', resume);
        this.input.keyboard.once('keydown-M', menu);
    }
}
