import {
    buyPotion, HEALTH_POTION_RESTORE, POWER_POTION_RESTORE, MAX_POTION_STOCK, POTION_PRICE, ZONE_COINS
} from '../../progression';

const cat = [
    '.00..........00.',
    '.010........010.',
    '.03100000000130.',
    '.03311211211330.',
    '.01111211211110.',
    '0111111221111110',
    '0110012222100110',
    '0114412222144110',
    '0120022332200210',
    '0222222002222220',
    '.02222022022220.',
    '..002222222200..',
    '..013333333310..',
    '.01222044022210.',
    '.02222044022220.',
    '.00000000000000.'
];

function pixelArt (scene, x, y, rows, colors)
{
    const art = scene.add.graphics().setPosition(x, y);
    rows.forEach((row, j) => [...row].forEach((pixel, i) => {
        if (pixel !== '.')
        {
            art.fillStyle(colors[pixel]).fillRect(i * 4, j * 4, 4, 4);
        }
    }));
    return art;
}

export function createShop (scene)
{
    const progress = scene.progression;
    const style = { fontFamily: 'Arial', fontStyle: 'bold', fontSize: 16, color: '#fff4d1' };
    scene.add.rectangle(512, 139, 848, 116, 0x11192e, 0.97).setStrokeStyle(2, 0xd49d59);
    const merchant = pixelArt(scene, 102, 106, cat, [0x070c1c, 0x929eb6, 0xffffff, 0xff8591, 0xffd259]);
    scene.tweens.add({ targets: merchant, y: 101, duration: 780, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    const wallet = scene.add.text(180, 96, '', { ...style, color: '#ffda73', fontSize: 19 });
    const greeting = 'Miaou ! Achète ici de la vie ou du pouvoir.';
    const speech = scene.add.text(180, 129, greeting, style);
    scene.add.text(180, 158, `+${ZONE_COINS} pièces par zone terminée`, { ...style, color: '#a2c3df' });
    let reset;
    const items = [
        { stock: 'healthPotions', key: 'V', label: `Vie +${HEALTH_POTION_RESTORE} PV`, color: 0xff6689 },
        { stock: 'powerPotions', key: 'P', label: `Pouvoir +${POWER_POTION_RESTORE} PP`, color: 0x51d6ff }
    ];
    const refresh = () => {
        wallet.setText(`BOUTIQUE   •   ${progress.coins} pièces`);
        for (const item of items)
        {
            item.count.setText(`Sac : ${progress[item.stock]}/${MAX_POTION_STOCK}`);
        }
    };
    items.forEach((item, index) => {
        const x = 610 + index * 210;
        const button = scene.add.rectangle(x, 139, 198, 88, 0x202c47)
            .setStrokeStyle(2, item.color).setInteractive({ useHandCursor: true });
        pixelArt(scene, x - 86, 113, [
            '...33...', '..2222..', '...22...', '...22...', '..2222..', '.222222.',
            '21111112', '21411112', '21411112', '21111112', '.211112.', '..2222..'
        ], [0, item.color, 0xbdd5ea, 0xd99953, 0xffffff]);
        scene.add.text(x - 44, 105, item.label, style);
        scene.add.text(x - 44, 130, `[${item.key}]  ${POTION_PRICE} pièces`, { ...style, color: '#ffda73' });
        item.count = scene.add.text(x - 44, 155, '', { ...style, color: '#b4cfe4', fontSize: 14 });
        const purchase = () => {
            speech.setText(buyPotion(progress, item.stock));
            refresh();
            reset?.remove();
            reset = scene.time.delayedCall(2400, () => speech.setText(greeting));
        };
        button.on('pointerover', () => button.setFillStyle(0x354767));
        button.on('pointerout', () => button.setFillStyle(0x202c47));
        button.on('pointerdown', purchase);
        scene.input.keyboard.on(`keydown-${item.key}`, (event) => {
            if (!event.repeat) purchase();
        });
    });
    refresh();
}
