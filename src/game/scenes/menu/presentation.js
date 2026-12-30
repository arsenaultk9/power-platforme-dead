import { ZONES } from '../../worlds';
import { createShop } from './shop';

const labelStyle = {
    fontFamily: 'Arial, sans-serif',
    fontSize: 14,
    fontStyle: 'bold',
    color: '#c7d3df',
    letterSpacing: 3
};

export function createMenuHeader (scene)
{
    const title = {
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold',
        fontSize: 48,
        color: '#f5f7fb',
        stroke: '#11131f',
        strokeThickness: 6,
        letterSpacing: 1
    };
    scene.add.text(696, 42, 'POWER PLATFORME', title).setOrigin(1, 0.5);
    scene.add.text(710, 42, 'DEAD', { ...title, color: '#ff795c' }).setOrigin(0, 0.5);
    createShop(scene);

    scene.add.rectangle(362, 223, 70, 2, 0x7edbed);
    scene.add.rectangle(662, 223, 70, 2, 0xff9678);
    scene.add.text(512, 223, 'CHOISIS TON PERSONNAGE', {
        ...labelStyle,
        fontSize: 13,
        color: '#e5e9f1',
        letterSpacing: 2
    }).setOrigin(0.5);
}

export function createMenuFooter (scene)
{
    scene.add.text(512, 705, '1–4 POUR CHOISIR  •  ENTRÉE POUR JOUER  •  ÉCHAP EN JEU POUR LES COMMANDES', {
        ...labelStyle,
        fontSize: 11,
        color: '#c4cbd7',
        letterSpacing: 1
    }).setOrigin(0.5);

    scene.add.text(512, 742, `${ZONES[scene.progression.zone].title}   •   Niveau ${scene.progression.level}   •   ${scene.progression.experience} XP`, {
        ...labelStyle,
        fontSize: 14,
        color: '#7edbed',
        letterSpacing: 2
    }).setOrigin(0.5);
}
