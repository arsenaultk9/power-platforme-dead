import { ZONES } from '../../worlds';

const labelStyle = {
    fontFamily: 'Arial, sans-serif',
    fontSize: 14,
    fontStyle: 'bold',
    color: '#c7d3df',
    letterSpacing: 3
};

export function createMenuHeader (scene)
{
    scene.add.text(44, 38, 'P P D  /  4 MONDES', labelStyle);
    scene.add.text(980, 38, 'SOLO  •  PLATEFORME', labelStyle).setOrigin(1, 0);

    scene.add.text(512, 84, 'POWER PLATFORME', {
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold',
        fontSize: 56,
        color: '#f5f7fb',
        stroke: '#11131f',
        strokeThickness: 6,
        letterSpacing: 1
    }).setOrigin(0.5);

    scene.add.text(512, 155, 'DEAD', {
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold',
        fontSize: 100,
        color: '#ff795c',
        stroke: '#25151c',
        strokeThickness: 8,
        letterSpacing: 4
    }).setOrigin(0.5);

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

    scene.add.text(512, 742, ZONES[scene.progression.zone].title, {
        ...labelStyle,
        fontSize: 14,
        color: '#7edbed',
        letterSpacing: 2
    }).setOrigin(0.5);
}
