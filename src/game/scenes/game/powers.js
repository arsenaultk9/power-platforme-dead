import { showCombatText } from './ui';

const POWER_COLORS = {
    'marie-pierre': 0x69d7f0,
    'marc-antoine': 0xe9a8ff,
    kevin: 0xff7b52,
    anthony: 0x82cfff
};

export function initializeCharacterPower (scene)
{
    scene.powerPoints = 100;
    scene.powerPointsMax = 100;
    scene.powerCooldownUntil = 0;
    scene.powerActiveUntil = 0;
    scene.kevinFlameUntil = 0;
    scene.kevinFlameLastHitAt = 0;
    scene.marieClones = [];
    scene.marieClonesUntil = 0;
    scene.marcFlashCharge = 0;
    scene.marcLastStrikeAt = 0;
    scene.playerShieldUntil = 0;
    scene.infiniteShieldObjects = [];
    scene.kevinFlameVisualAt = 0;
    scene.lastPowerPointsAt = scene.time.now;
}

export function updateCharacterPower (scene, damageEnemy)
{
    const now = scene.time.now;

    scene.powerPoints = Math.min(scene.powerPointsMax,
        scene.powerPoints + (now - scene.lastPowerPointsAt) / 1000 * 4);
    scene.lastPowerPointsAt = now;

    updateKevinFlame(scene, damageEnemy);
    updateMarieClones(scene, damageEnemy);
    updateMarcCharge(scene);
    updateInfiniteShield(scene);
    updatePowerHud(scene);
}

export function performCharacterPower (scene, pointer, damageEnemy)
{
    if (!scene.playerAlive || !scene.enemyAlive)
    {
        return;
    }

    const now = scene.time.now;
    if (now < scene.powerCooldownUntil)
    {
        showCombatText(scene, 'Pouvoir en recharge');
        return;
    }

    const characterId = scene.registry.get('selectedCharacter');

    if (characterId === 'anthony')
    {
        activateInfinite(scene, now);
    }
    else if (characterId === 'kevin')
    {
        activateKevinFlame(scene, pointer, now);
    }
    else if (characterId === 'marie-pierre')
    {
        activateMarieClones(scene, now);
    }
    else if (characterId === 'marc-antoine')
    {
        activateMarcFlash(scene, now, damageEnemy);
    }
}

function spendPower (scene, cost)
{
    if (scene.powerPoints < cost)
    {
        showCombatText(scene, 'Points de pouvoir insuffisants');
        return false;
    }

    scene.powerPoints -= cost;
    return true;
}

function activateInfinite (scene, now)
{
    if (!spendPower(scene, 25))
    {
        return;
    }

    scene.playerShieldUntil = now + 3000;
    scene.powerActiveUntil = scene.playerShieldUntil;
    scene.powerCooldownUntil = now + 8000;

    for (let index = 0; index < 2; index++)
    {
        const shield = scene.add.circle(scene.player.x, scene.player.y,
            46 + index * 18, 0x82cfff, index === 0 ? 0.12 : 0.06);
        shield.setDepth(85);
        shield.setStrokeStyle(index === 0 ? 4 : 2, 0xffffff, index === 0 ? 0.9 : 0.7);
        scene.infiniteShieldObjects.push(shield);
        scene.tweens.add({
            targets: shield,
            alpha: 0,
            scaleX: 1.25,
            scaleY: 1.25,
            duration: 3000,
            onComplete: () => shield.destroy()
        });
    }

    showCombatText(scene, 'INFINITE • 3 secondes');
}

function updateInfiniteShield (scene)
{
    scene.infiniteShieldObjects.forEach((shield) => {
        if (shield.active)
        {
            shield.setPosition(scene.player.x, scene.player.y);
        }
    });

    if (scene.playerShieldUntil > 0 && scene.time.now > scene.playerShieldUntil)
    {
        scene.playerShieldUntil = 0;
        scene.infiniteShieldObjects.forEach((shield) => {
            if (shield.active)
            {
                shield.destroy();
            }
        });
        scene.infiniteShieldObjects = [];
    }
}

function activateKevinFlame (scene, pointer, now)
{
    if (!spendPower(scene, 25))
    {
        return;
    }

    const target = pointer.positionToCamera(scene.cameras.main);
    const dx = target.x - scene.player.x;
    scene.kevinFlameDirection = dx >= 0 ? 1 : -1;
    scene.player.setFlipX(scene.kevinFlameDirection < 0);
    scene.kevinFlameUntil = now + 4000;
    scene.kevinFlameLastHitAt = 0;
    scene.powerActiveUntil = scene.kevinFlameUntil;
    scene.powerCooldownUntil = now + 8000;
    showCombatText(scene, 'FLAMME ÉTERNELLE • 4 secondes');
}

function updateKevinFlame (scene, damageEnemy)
{
    if (!scene.kevinFlameUntil || scene.time.now >= scene.kevinFlameUntil)
    {
        scene.kevinFlameUntil = 0;
        return;
    }

    const direction = scene.kevinFlameDirection ?? 1;

    if (scene.time.now - scene.kevinFlameVisualAt >= 140)
    {
        scene.kevinFlameVisualAt = scene.time.now;
        const flame = scene.add.circle(
            scene.player.x + direction * 24,
            scene.player.y - 8,
            14,
            0xff7b52,
            0.85
        ).setDepth(82);
        flame.setStrokeStyle(3, 0xffd27a);

        scene.tweens.add({
            targets: flame,
            x: scene.player.x + direction * 92,
            y: scene.player.y - 18,
            alpha: 0,
            scaleX: 2,
            scaleY: 2,
            duration: 650,
            onComplete: () => flame.destroy()
        });
    }

    if (scene.time.now - scene.kevinFlameLastHitAt >= 400 &&
        scene.enemyAlive)
    {
        const dx = (scene.enemy.x - scene.player.x) * direction;
        const verticalDistance = Math.abs(scene.enemy.y - scene.player.y);
        if (dx >= 0 && dx <= 170 && verticalDistance <= 90)
        {
            scene.kevinFlameLastHitAt = scene.time.now;
            damageEnemy(scene, 10);
        }
    }
}

function activateMarieClones (scene, now)
{
    if (!spendPower(scene, 35))
    {
        return;
    }

    scene.marieClones.forEach((clone) => {
        if (clone.active)
        {
            clone.destroy();
        }
    });
    scene.marieClones = [];

    for (let index = 0; index < 3; index++)
    {
        const clone = scene.add.ellipse(
            scene.player.x - 22 + index * 22,
            scene.player.y - 8,
            18,
            32,
            0x69d7f0,
            0.85
        ).setDepth(79);
        clone.setStrokeStyle(2, 0xd8fbff);
        clone.lastAttackAt = -700;
        scene.physics.add.existing(clone);
        clone.body.setAllowGravity(false);
        clone.body.setMaxVelocity(180, 180);
        scene.marieClones.push(clone);
    }

    scene.marieClonesUntil = now + 5000;
    scene.powerActiveUntil = scene.marieClonesUntil;
    scene.powerCooldownUntil = now + 12000;
    showCombatText(scene, '3 CLONES D’EAU • 5 secondes');
}

function updateMarieClones (scene, damageEnemy)
{
    if (scene.marieClonesUntil && scene.time.now >= scene.marieClonesUntil)
    {
        scene.marieClones.forEach((clone) => {
            if (clone.active)
            {
                clone.destroy();
            }
        });
        scene.marieClones = [];
        scene.marieClonesUntil = 0;
        return;
    }

    scene.marieClones.forEach((clone) => {
        if (!clone.active || !scene.enemyAlive)
        {
            return;
        }

        const dx = scene.enemy.x - clone.x;
        const dy = scene.enemy.y - clone.y;
        const distance = Math.hypot(dx, dy);

        if (distance > 36)
        {
            clone.body.setVelocity(dx / Math.max(distance, 1) * 170,
                dy / Math.max(distance, 1) * 170);
        }
        else
        {
            clone.body.setVelocity(0, 0);
            if (scene.time.now - clone.lastAttackAt >= 700)
            {
                clone.lastAttackAt = scene.time.now;
                damageEnemy(scene, 10);
            }
        }
    });
}

function activateMarcFlash (scene, now, damageEnemy)
{
    if (!spendPower(scene, 30))
    {
        return;
    }

    scene.marcFlashCharge = 0;
    scene.marcLastStrikeAt = now;
    scene.powerCooldownUntil = now + 7000;
    const flash = scene.add.circle(scene.enemy.x, scene.enemy.y, 42,
        0xe9a8ff, 0.7);
    flash.setDepth(84);
    flash.setStrokeStyle(8, 0xffffff);
    scene.tweens.add({
        targets: flash,
        alpha: 0,
        scaleX: 2,
        scaleY: 2,
        duration: 360,
        onComplete: () => flash.destroy()
    });
    damageEnemy(scene, 40);
    showCombatText(scene, 'BLACK FLASH • 40 dégâts');
}

function updateMarcCharge (scene)
{
    if (scene.marcFlashCharge > 0 &&
        scene.time.now - scene.marcLastStrikeAt > 1800)
    {
        scene.marcFlashCharge = 0;
    }
}

function updatePowerHud (scene)
{
    if (!scene.powerText)
    {
        return;
    }

    const characterId = scene.registry.get('selectedCharacter');
    const names = {
        'marie-pierre': 'CLONES D’EAU',
        'marc-antoine': 'BLACK FLASH',
        kevin: 'FLAMME ÉTERNELLE',
        anthony: 'INFINITE'
    };

    const remaining = Math.max(0, scene.powerCooldownUntil - scene.time.now);
    const cooldownText = remaining > 0
        ? ` • recharge ${(remaining / 1000).toFixed(1)} s`
        : '';
    scene.powerText.setText(
        `E • ${names[characterId] ?? 'POUVOIR'}  ${Math.floor(scene.powerPoints)} / ${scene.powerPointsMax} PP${cooldownText}`
    );
    scene.powerText.setColor(characterId && POWER_COLORS[characterId]
        ? `#${POWER_COLORS[characterId].toString(16).padStart(6, '0')}`
        : '#ffffff');
}
