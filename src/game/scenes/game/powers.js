import { aimDirection, damageEnemy } from './combat';
import { showCombatText } from './ui';
import { saveProgression } from '../../progression';

const POWERS = {
    anthony: {
        cost: 25, cooldown: 8000, duration: 3000, start: createShield, update: updateShield,
        help: 'Un bouclier bloque les coups et lance des éclairs pendant 3 s.'
    },
    kevin: {
        cost: 25, cooldown: 8000, duration: 4000, start: startFlame, update: updateFlame,
        help: 'Vise puis reste à proximité : les flammes brûlent devant toi pendant 4 s.'
    },
    'marie-pierre': {
        cost: 35, cooldown: 12000, duration: 5000, start: createClones, update: updateClones,
        help: 'Trois clones poursuivent et frappent la cible pendant 5 s.'
    },
    'marc-antoine': {
        cost: 30, cooldown: 7000, duration: 0, start: blackFlash,
        help: 'Vise du côté de la cible pour infliger 40 dégâts instantanés.'
    }
};

export function initializeCharacterPower (scene)
{
    scene.power = POWERS[scene.character.id];
    scene.powerName = (scene.character.powerLabel ?? scene.character.power).toUpperCase();
    scene.powerPointsMax = scene.POWER_MAX_POINTS;
    scene.powerPoints = scene.progression.powerPoints;
    scene.powerCooldownUntil = 0;
    scene.powerActiveUntil = 0;
    scene.powerObjects = [];
    scene.lastPowerPointsAt = scene.playTime;
    scene.lastPowerSaveAt = scene.playTime;
}

export function updateCharacterPower (scene)
{
    const now = scene.playTime;
    const elapsed = now - scene.lastPowerPointsAt;
    scene.lastPowerPointsAt = now;
    scene.powerPoints = Math.min(scene.powerPointsMax, scene.powerPoints + elapsed * 4 / 1000);
    scene.progression.powerPoints = scene.powerPoints;
    if (now - scene.lastPowerSaveAt >= 1000)
    {
        scene.lastPowerSaveAt = now;
        saveProgression(scene.progression);
    }

    if (scene.playerAlive && now < scene.powerActiveUntil)
    {
        scene.power.update(scene, now, elapsed);
    }
    else if (scene.powerActiveUntil)
    {
        scene.powerObjects.forEach((object) => object.destroy());
        scene.powerObjects = [];
        scene.powerActiveUntil = 0;
    }

    const remaining = scene.powerCooldownUntil - now;
    const cooldown = remaining > 0 ? ` • recharge ${(Math.ceil(remaining / 100) / 10).toFixed(1)} s` : '';
    scene.powerText.setText(
        `E • ${scene.powerName}  ${Math.floor(scene.powerPoints)} / ${scene.powerPointsMax} PP${cooldown}`
    );
}

export function performCharacterPower (scene, pointer)
{
    if (!scene.playerAlive || !scene.enemyAlive)
    {
        return;
    }

    if (scene.boss?.phase === 'waiting' ||
        (scene.boss?.phase === 'warning' && !scene.power.duration))
    {
        showCombatText(scene, 'Attends l’ouverture du boss');
        return;
    }
    const now = scene.playTime;
    const { cost, cooldown, duration, start } = scene.power;
    if (now < scene.powerCooldownUntil)
    {
        showCombatText(scene, 'Pouvoir en recharge');
        return;
    }
    if (scene.powerPoints < cost)
    {
        showCombatText(scene, 'Points de pouvoir insuffisants');
        return;
    }

    const direction = aimDirection(scene, pointer);
    if (scene.character.id === 'marc-antoine' && (scene.enemy.x - scene.player.x) * direction < 0)
    {
        showCombatText(scene, 'Vise en direction de l’ennemi');
        return;
    }

    scene.powerPoints -= cost;
    scene.progression.powerPoints = scene.powerPoints;
    saveProgression(scene.progression);
    scene.powerCooldownUntil = now + cooldown;
    scene.powerActiveUntil = duration ? now + duration : 0;
    scene.powerDirection = direction;
    scene.player.setFlipX(direction < 0);
    start(scene);
}

function createShield (scene)
{
    for (const radius of [46, 54])
    {
        const ring = scene.add.circle(scene.player.x, scene.player.y, radius, scene.character.color, 0.1)
            .setStrokeStyle(radius === 46 ? 3 : 1, radius === 46 ? 0xffffff : scene.character.color)
            .setDepth(85);
        scene.powerObjects.push(ring);
    }
    scene.nextLightningAt = scene.playTime;
    strikeLightning(scene);
    if (scene.enemyAlive)
    {
        showCombatText(scene, 'INFINITE • 3 secondes');
    }
}

function updateShield (scene, now)
{
    const remaining = scene.powerActiveUntil - now;
    scene.powerObjects.forEach((ring, index) => {
        ring.setPosition(scene.player.x, scene.player.y);
        ring.setScale(1 + 0.045 * Math.sin(remaining / 110 + index * Math.PI));
        ring.setAlpha(Math.min(1, remaining / 250));
    });

    if (scene.enemyAlive && now >= scene.nextLightningAt)
    {
        strikeLightning(scene);
    }
}

function strikeLightning (scene)
{
    scene.nextLightningAt += 1000;
    const { player, enemy } = scene;
    const dx = enemy.x - player.x;
    const dy = enemy.y - player.y;
    const distance = Math.hypot(dx, dy);
    const bolt = scene.add.graphics().setDepth(86).setPosition(player.x, player.y);
    bolt.setRotation(Math.atan2(dy, dx));

    const start = Math.min(46, distance / 2);
    const segments = Math.max(3, Math.ceil((distance - start) / 24));
    const points = [{ x: start, y: 0 }];
    for (let i = 1; i < segments; i++)
    {
        const x = start + (distance - start) * i / segments;
        const y = (i % 2 ? 1 : -1) * (4 + Math.random() * 10);
        points.push({ x, y });
        if (i % 3 === 1)
        {
            bolt.lineStyle(2, 0x58dcff).lineBetween(x, y, x + 16, y * 2.5);
        }
    }
    points.push({ x: distance, y: 0 });
    bolt.lineStyle(14, 0x145bff, 0.35).strokePoints(points);
    bolt.lineStyle(6, 0x009dff).strokePoints(points);
    bolt.lineStyle(2, 0xe0ffff).strokePoints(points);
    bolt.fillStyle(0x38cfff, 0.5).fillCircle(distance, 0, 16);
    bolt.fillStyle(0xffffff).fillCircle(distance, 0, 6);
    scene.tweens.add({
        targets: bolt, alpha: 0, duration: 240, ease: 'Quad.In',
        onComplete: () => bolt.destroy()
    });
    damageEnemy(scene, 20, Math.sign(dx) || 1);
}

function startFlame (scene)
{
    scene.nextFlameHit = 0;
    scene.powerObjects.push(scene.add.graphics().setDepth(82));
    showCombatText(scene, 'FLAMME ÉTERNELLE • 4 secondes');
}

function updateFlame (scene, now)
{
    const [trail] = scene.powerObjects;
    const range = 170;
    trail.clear().setPosition(scene.player.x, scene.player.y).setScale(scene.powerDirection, 1);
    for (let index = 0; index < 14; index++)
    {
        const phase = (now / 550 + index / 14) % 1;
        const x = 18 + phase * (range - 18);
        const y = Math.sin(phase * 12 + now / 115) * 6 - phase * 12;
        const size = 4 + Math.sin(phase * Math.PI) * 10;
        trail.fillStyle(0xff572e, 1 - phase * 0.7).fillTriangle(x - size, y + size, x + size, y + size, x + 6, y - size * 1.8);
        trail.fillStyle(0xffdf70, 1 - phase).fillCircle(x, y + 3, size * 0.65);
    }

    const dx = (scene.enemy.x - scene.player.x) * scene.powerDirection;
    if (scene.enemyAlive && now >= scene.nextFlameHit && dx >= 0 && dx <= range &&
        Math.abs(scene.enemy.y - scene.player.y) <= 90)
    {
        scene.nextFlameHit = now + 400;
        damageEnemy(scene, 10, scene.powerDirection);
    }
}

function createClones (scene)
{
    for (let index = -1; index <= 1; index++)
    {
        const clone = scene.add.graphics().setDepth(79);
        clone.setPosition(scene.player.x + index * 24, scene.player.y - 8);
        clone.fillStyle(0x17465b, 0.8).fillEllipse(0, 0, 28, 42);
        clone.lineStyle(2, scene.character.color).strokeEllipse(0, 0, 28, 42);
        clone.fillStyle(0x102338).fillEllipse(0, 7, 16, 24).fillCircle(0, -9, 9);
        clone.fillTriangle(-7, -12, -10, -23, -2, -16);
        clone.fillTriangle(7, -12, 10, -23, 2, -16);
        clone.fillStyle(0xff4d6d).fillCircle(-3, -10, 2).fillCircle(3, -10, 2);
        clone.nextHit = 0;
        scene.powerObjects.push(clone);
    }
    showCombatText(scene, '3 CLONES D’EAU • 5 secondes');
}

function updateClones (scene, now, elapsed)
{
    scene.powerObjects.forEach((clone, index) => {
        clone.setAlpha(Math.min(1, (scene.powerActiveUntil - now) / 250));
        if (!scene.enemyAlive)
        {
            return;
        }

        const dx = scene.enemy.x - clone.x;
        const dy = scene.enemy.y - clone.y;
        const distance = Math.hypot(dx, dy);
        if (distance <= 36 && now >= clone.nextHit)
        {
            clone.nextHit = now + 700;
            damageEnemy(scene, 10, Math.sign(dx) || 1);
        }

        const side = scene.player.x <= scene.enemy.x ? -1 : 1;
        const offset = (index - 1) * 22;
        const lunging = clone.nextHit > 0 && now > clone.nextHit - 130;
        const targetX = dx + side * (lunging ? 6 : 23);
        const targetY = dy + offset + 3 * Math.sin(now / 140 + index);
        const step = Math.min(1, elapsed * 0.17 / Math.max(1, Math.hypot(targetX, targetY)));
        clone.x += targetX * step;
        clone.y += targetY * step;
    });
}

function blackFlash (scene)
{
    const flash = scene.add.graphics().setDepth(84).setPosition(scene.enemy.x, scene.enemy.y);
    flash.fillStyle(0x120c21).fillCircle(0, 0, 28);
    flash.lineStyle(3, scene.character.color).strokeCircle(0, 0, 30);
    for (let index = 0; index < 8; index++)
    {
        const angle = index * Math.PI / 4;
        const x = Math.cos(angle);
        const y = Math.sin(angle);
        flash.fillStyle(index % 2 ? 0xffffff : scene.character.color);
        flash.fillTriangle(-y * 6, x * 6, y * 6, -x * 6, x * 48, y * 48);
    }
    scene.tweens.add({
        targets: flash, alpha: 0, scale: 1.6, angle: 25, duration: 360,
        onComplete: () => flash.destroy()
    });
    damageEnemy(scene, 40, scene.powerDirection);
    if (scene.enemyAlive)
    {
        showCombatText(scene, 'BLACK FLASH • 40 dégâts');
    }
}
