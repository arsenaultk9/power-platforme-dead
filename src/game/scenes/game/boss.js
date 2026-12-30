import { FLOOR } from './world';
import { playTone } from './effects';

const attacks = {
    wave: { hint: 'Onde • saute !', height: 52, radius: 900 },
    geyser: { hint: 'Geyser • déplace-toi !', height: 340, radius: 92 },
    laser: { hint: 'Laser • reste au sol !', height: 225, radius: 900, gap: 86 },
    rift: { hint: 'Faille • sors de la colonne et saute !', height: 320, radius: 70 }
};

export function prepareBoss (scene)
{
    const config = scene.zone.world.boss;
    scene.boss = {
        config, phase: 'waiting', index: 0,
        effect: scene.add.graphics().setDepth(3),
        banner: scene.add.text(512, 123, `${config.name} • Approche de l’arène`, {
            fontFamily: 'Arial', fontSize: 19, fontStyle: 'bold', color: '#ffffff',
            backgroundColor: '#251635', padding: { x: 14, y: 8 }
        }).setOrigin(0.5).setDepth(90).setScrollFactor(0)
    };
    scene.enemy.setScale(1.8);
    const crown = scene.add.graphics().setPosition(scene.enemy.x, FLOOR - 116);
    crown.fillStyle(0xffbe35).fillPoints([
        { x: -26, y: -22 }, { x: -12, y: -10 }, { x: 0, y: -28 },
        { x: 12, y: -10 }, { x: 26, y: -22 }, { x: 21, y: 0 }, { x: -21, y: 0 }
    ], true);
    crown.fillStyle(0xff5075).fillRect(-4, -13, 8, 8);
    scene.boss.crown = crown;
}

function telegraph (scene)
{
    const boss = scene.boss;
    const { attacks: pattern, warning } = boss.config;
    const key = pattern[boss.index++ % pattern.length];
    const attack = attacks[key];
    boss.phase = 'warning';
    playTone(scene, 240, 90, 0.3);
    boss.until = scene.playTime + warning;
    boss.banner.setText(attack.hint).setColor('#ffce85');
    boss.areas = [attack, ...(key === 'rift' ? [attacks.wave] : [])].map(({ radius, height, gap = 0 }) => ({
        x: scene.player.x - radius, y: FLOOR - gap - height, width: radius * 2, height
    }));
    boss.effect.clear().fillStyle(0xff483c, 0.28).lineStyle(3, 0xffb35a);
    for (const { x, y, width, height } of boss.areas)
    {
        boss.effect.fillRect(x, y, width, height).strokeRect(x, y, width, height);
    }
}

export function updateBoss (scene, damagePlayer)
{
    const boss = scene.boss;
    if (boss.phase === 'waiting')
    {
        if (scene.player.x >= 1750)
        {
            telegraph(scene);
        }
        return;
    }
    if (scene.playTime < boss.until)
    {
        return;
    }
    if (boss.phase === 'opening')
    {
        telegraph(scene);
        return;
    }
    boss.phase = 'opening';
    boss.until = scene.playTime + boss.config.opening;
    boss.banner.setText('Ouverture • attaque !').setColor('#79ffcb');
    boss.effect.clear().fillStyle(0xffeb96, 0.85);
    for (const { x, y, width, height } of boss.areas)
    {
        boss.effect.fillRect(x, y, width, height);
    }
    scene.time.delayedCall(150, () => boss.effect.clear());
    const body = scene.player.body;
    if (boss.areas.some(({ x, y, width, height }) =>
        body.right > x && body.left < x + width && body.bottom > y && body.top < y + height))
    {
        damagePlayer(scene, boss.config.damage);
    }
}
