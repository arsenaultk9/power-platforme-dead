import { FLOOR } from './world';
import { playTone } from './effects';

const attacks = {
    wave: { hint: 'Onde • saute !', height: 52, radius: 900 },
    geyser: { hint: 'Geyser • déplace-toi !', height: 340, radius: 92 },
    laser: { hint: 'Laser • reste au sol !', height: 225, radius: 900, gap: 86 },
    rift: { hint: 'Faille • sors de la colonne et saute !', height: 320, radius: 70 },
    crabs: { hint: 'Crabes • esquive les serviteurs !', summon: 'crab' },
    jellyfish: { hint: 'Méduses • esquive les serviteurs !', summon: 'jellyfish' },
    fireballs: { hint: 'Boule de feu • déplace-toi !', projectile: 'fireball' },
    teleport: { hint: 'Téléportation • reste mobile !', teleport: true }
};

export function prepareBoss (scene)
{
    const config = scene.zone.world.boss;
    scene.boss = {
        config, phase: 'waiting', index: 0,
        summons: [],
        projectiles: [],
        effect: scene.add.graphics().setDepth(3),
        banner: scene.add.text(512, 123, `${config.name} • Approche de l’arène`, {
            fontFamily: 'Arial', fontSize: 19, fontStyle: 'bold', color: '#ffffff',
            backgroundColor: '#251635', padding: { x: 14, y: 8 }
        }).setOrigin(0.5).setDepth(90).setScrollFactor(0)
    };
    scene.enemy.setScale(1.8);
    if (config.id === 'volcano' || config.id === 'multiverse')
    {
        scene.enemy.body.setAllowGravity(false);
    }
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
    boss.areas = attack.radius
        ? [attack, ...(key === 'rift' ? [attacks.wave] : [])].map(({ radius, height, gap = 0 }) => ({
            x: scene.player.x - radius, y: FLOOR - gap - height, width: radius * 2, height
        }))
        : [];
    boss.effect.clear().fillStyle(0xff483c, 0.28).lineStyle(3, 0xffb35a);
    for (const { x, y, width, height } of boss.areas)
    {
        boss.effect.fillRect(x, y, width, height).strokeRect(x, y, width, height);
    }
}

export function updateBoss (scene, damagePlayer)
{
    const boss = scene.boss;
    updateBossHazards(scene, damagePlayer);
    if (boss.config.id === 'volcano' || boss.config.id === 'multiverse')
    {
        scene.enemy.body.setVelocityY(Math.sin(scene.playTime / 280) * 90);
        if (scene.enemy.y < 430)
        {
            scene.enemy.body.setVelocityY(180);
        }
        else if (scene.enemy.y > 610)
        {
            scene.enemy.body.setVelocityY(-180);
        }
    }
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
    executeBossAttack(scene, boss.config.attacks[(boss.index - 1) % boss.config.attacks.length], damagePlayer);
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

function executeBossAttack (scene, key, damagePlayer)
{
    const attack = attacks[key];
    if (!attack)
    {
        return;
    }
    if (attack.summon)
    {
        const count = attack.summon === 'crab' ? 2 : 3;
        for (let index = 0; index < count; index++)
        {
            summonBossMinion(scene, attack.summon, index);
        }
    }
    if (attack.projectile)
    {
        const count = scene.boss.config.id === 'multiverse' ? 4 : 3;
        for (let index = 0; index < count; index++)
        {
            launchFireball(scene, index);
        }
    }
    if (attack.teleport)
    {
        teleportBoss(scene);
    }
}

function summonBossMinion (scene, kind, index)
{
    const isCrab = kind === 'crab';
    const texture = isCrab ? 'crab-0' : 'jellyfish-0';
    const x = 1700 + index * 180;
    const y = isCrab ? 645 : 520 - index * 45;
    const minion = scene.physics.add.sprite(x, y, texture).setDepth(7);
    minion.setScale(isCrab ? 0.72 : 0.68);
    minion.body.setSize(isCrab ? 42 : 48, isCrab ? 48 : 52);
    minion.body.setCollideWorldBounds(true);
    minion.body.setDragX(300);
    minion.body.setMaxVelocity(180, 850);
    if (isCrab)
    {
        scene.physics.add.collider(minion, scene.platforms);
    }
    else
    {
        minion.body.setAllowGravity(false);
    }
    minion.kind = kind;
    minion.createdAt = scene.playTime;
    minion.nextHit = 0;
    scene.boss.summons.push(minion);
}

function launchFireball (scene, index)
{
    const angle = -0.8 + index * 0.55;
    const fireball = scene.add.circle(scene.enemy.x, scene.enemy.y - 20, 13, 0xff8a2a)
        .setStrokeStyle(4, 0xffe36b)
        .setDepth(8);
    scene.physics.add.existing(fireball);
    fireball.body.setCircle(13);
    fireball.body.setAllowGravity(false);
    fireball.body.setCollideWorldBounds(true);
    fireball.body.setBounce(1);
    fireball.body.setVelocity(
        (scene.player.x >= scene.enemy.x ? 1 : -1) * (220 + index * 35),
        Math.sin(angle) * 260
    );
    fireball.createdAt = scene.playTime;
    fireball.nextHit = 0;
    scene.boss.projectiles.push(fireball);
}

function teleportBoss (scene)
{
    const positions = [1780, 2100, 2300];
    const currentIndex = positions.findIndex((x) => Math.abs(scene.enemy.x - x) < 100);
    const nextIndex = (currentIndex + 1 + (scene.boss.index % 2)) % positions.length;
    scene.tweens.add({
        targets: scene.enemy,
        alpha: 0,
        duration: 180,
        yoyo: false,
        onComplete: () => {
            scene.enemy.setPosition(positions[nextIndex], scene.boss.config.id === 'space' ? 620 : 500);
            scene.enemy.body.reset(positions[nextIndex], scene.boss.config.id === 'space' ? 620 : 500);
            scene.tweens.add({ targets: scene.enemy, alpha: 1, duration: 180 });
        }
    });
}

function updateBossHazards (scene, damagePlayer)
{
    const boss = scene.boss;
    for (const minion of [...boss.summons])
    {
        if (!minion.active)
        {
            continue;
        }
        if (scene.playTime - minion.createdAt > 7000)
        {
            boss.summons = boss.summons.filter((item) => item !== minion);
            minion.destroy();
            continue;
        }
        const direction = Math.sign(scene.player.x - minion.x) || 1;
        if (minion.kind === 'crab')
        {
            minion.body.setVelocityX(direction * 150);
        }
        else
        {
            minion.body.setVelocity(
                direction * 110,
                Math.sin(scene.playTime / 260 + minion.createdAt) * 120
            );
        }
        if (scene.playTime >= minion.nextHit &&
            Math.hypot(scene.player.x - minion.x, scene.player.y - minion.y) < 52)
        {
            minion.nextHit = scene.playTime + 900;
            damagePlayer(scene, boss.config.damage);
        }
    }

    for (const fireball of [...boss.projectiles])
    {
        if (!fireball.active)
        {
            continue;
        }
        if (scene.playTime - fireball.createdAt > 5000)
        {
            boss.projectiles = boss.projectiles.filter((item) => item !== fireball);
            fireball.destroy();
            continue;
        }
        if (scene.playTime >= fireball.nextHit &&
            Math.hypot(scene.player.x - fireball.x, scene.player.y - fireball.y) < 44)
        {
            fireball.nextHit = scene.playTime + 1000;
            damagePlayer(scene, boss.config.damage);
            boss.projectiles = boss.projectiles.filter((item) => item !== fireball);
            fireball.destroy();
        }
    }
}
