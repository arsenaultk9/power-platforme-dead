import { showCombatText, updatePlayerHealthText } from './ui';

export function createEnemy (scene)
{
    scene.enemy = scene.add.rectangle(820, 692, 44, 64, 0xb95e54);
    scene.physics.add.existing(scene.enemy);
    scene.enemy.body.setSize(40, 64);
    scene.enemy.body.setCollideWorldBounds(true);
    scene.enemy.body.setMaxVelocity(130, 850);
    scene.enemy.body.setDragX(600);
    scene.enemy.setStrokeStyle(2, 0xffb09d);
    scene.enemy.setName('enemy');
    scene.enemyHealth = scene.ENEMY_MAX_HEALTH;
    scene.enemyAlive = true;
    scene.lastEnemyAttackAt = -scene.ENEMY_ATTACK_COOLDOWN;

    scene.physics.add.collider(scene.enemy, scene.platforms);
    scene.physics.add.collider(scene.enemy, scene.obstacles);
    scene.physics.add.overlap(scene.player, scene.enemy);

    scene.enemyHealthText = scene.add.text(0, 0, '', {
        fontFamily: 'Arial',
        fontSize: 13,
        fontStyle: 'bold',
        color: '#ffe0d8',
        backgroundColor: '#4a2020',
        padding: { x: 7, y: 4 }
    }).setOrigin(0.5);
    updateEnemyHealthText(scene);
}

export function performPlayerAttack (scene, pointer)
{
    if (!scene.playerAlive || !scene.enemyAlive)
    {
        return;
    }

    const now = scene.time.now;

    if (now - scene.lastPlayerAttackAt < scene.PLAYER_ATTACK_COOLDOWN)
    {
        return;
    }

    scene.lastPlayerAttackAt = now;
    const target = pointer.positionToCamera(scene.cameras.main);
    const dx = target.x - scene.player.x;
    const direction = dx >= 0 ? 1 : -1;
    scene.player.setFlipX(direction < 0);

    const slashX = scene.player.x + direction * 38;
    const slash = scene.add.ellipse(slashX, scene.player.y - 8, 140, 56, 0x69d7f0, 1);
    slash.setDepth(80);
    slash.setStrokeStyle(8, 0xffffff);
    slash.setAngle(direction > 0 ? -18 : 198);

    const innerSlash = scene.add.ellipse(slashX + direction * 8,
        scene.player.y - 8, 96, 34, 0xffffff, 0.95);
    innerSlash.setDepth(81);
    innerSlash.setStrokeStyle(5, 0x9ef2ff);
    innerSlash.setAngle(direction > 0 ? -18 : 198);

    const attackGlow = scene.add.circle(slashX + direction * 20,
        scene.player.y - 8, 28, 0x9ef2ff, 0.85);
    attackGlow.setDepth(82);
    attackGlow.setStrokeStyle(4, 0xffffff);

    scene.tweens.add({
        targets: slash,
        alpha: 0,
        x: slashX + direction * 18,
        scaleX: direction > 0 ? 1.35 : -1.35,
        scaleY: 0.55,
        duration: 300,
        onComplete: () => slash.destroy()
    });
    scene.tweens.add({
        targets: innerSlash,
        alpha: 0,
        x: slashX + direction * 26,
        scaleY: 0.45,
        duration: 260,
        onComplete: () => innerSlash.destroy()
    });
    scene.tweens.add({
        targets: attackGlow,
        alpha: 0,
        scaleX: 1.8,
        scaleY: 1.8,
        duration: 260,
        onComplete: () => attackGlow.destroy()
    });

    const horizontalDistance = scene.enemy.x - scene.player.x;
    const verticalDistance = Math.abs(scene.enemy.y - scene.player.y);
    const inFacingRange = direction > 0
        ? horizontalDistance >= 0 && horizontalDistance <= scene.PLAYER_ATTACK_RANGE
        : horizontalDistance <= 0 && horizontalDistance >= -scene.PLAYER_ATTACK_RANGE;

    if (inFacingRange && verticalDistance <= 80)
    {
        damageEnemy(scene, scene.PLAYER_ATTACK_DAMAGE);
    }
}

function damageEnemy (scene, damage)
{
    if (!scene.enemyAlive)
    {
        return;
    }

    scene.enemyHealth = Math.max(0, scene.enemyHealth - damage);
    updateEnemyHealthText(scene);
    flashTarget(scene, scene.enemy, 0xffd8c5);
    showCombatText(scene, `ENNEMI -${damage} PV`);

    if (scene.enemyHealth === 0)
    {
        defeatEnemy(scene);
    }
}

function damagePlayer (scene, damage)
{
    if (!scene.playerAlive)
    {
        return;
    }

    scene.playerHealth = Math.max(0, scene.playerHealth - damage);
    updatePlayerHealthText(scene);
    flashTarget(scene, scene.player, 0xff6b72);
    showCombatText(scene, `JOUEUR -${damage} PV`);

    if (scene.playerHealth === 0)
    {
        defeatPlayer(scene);
    }
}

function defeatEnemy (scene)
{
    scene.enemyAlive = false;
    scene.enemy.body.setVelocity(0, 0);
    scene.enemy.body.setAcceleration(0, 0);
    scene.enemy.body.enable = false;
    if (typeof scene.enemy.setTint === 'function')
    {
        scene.enemy.setTint(0x555555);
    }
    else
    {
        scene.enemy.setFillStyle(0x555555);
    }
    scene.enemy.setAlpha(0.65);
    scene.enemyHealthText.setText('ENNEMI vaincu');
    showCombatText(scene, 'ENNEMI vaincu');
}

function defeatPlayer (scene)
{
    scene.playerAlive = false;
    scene.player.body.setVelocity(0, 0);
    scene.player.body.setAcceleration(0, 0);
    scene.player.body.enable = false;
    scene.player.setTint(0x777777);
    showCombatText(scene, 'Vous avez été vaincu');
    scene.time.delayedCall(900, () => scene.scene.start('GameOver'));
}

function flashTarget (scene, target, tint)
{
    if (typeof target.setTint === 'function')
    {
        target.setTint(tint);
        scene.time.delayedCall(120, () => {
            if (target.active)
            {
                target.clearTint();
            }
        });
    }
    else
    {
        target.setStrokeStyle(3, tint);
        scene.time.delayedCall(120, () => {
            if (target.active)
            {
                target.setStrokeStyle(2, 0xffb09d);
            }
        });
    }
}

function updateEnemyHealthText (scene)
{
    scene.enemyHealthText.setText(`ENNEMI  ${scene.enemyHealth} / ${scene.ENEMY_MAX_HEALTH} PV`);
}

export function updateEnemy (scene)
{
    if (!scene.enemyAlive)
    {
        if (scene.enemyHealthText)
        {
            scene.enemyHealthText.setPosition(scene.enemy.x, scene.enemy.y - 52);
        }
        return;
    }

    const horizontalDistance = scene.player.x - scene.enemy.x;
    const absoluteDistance = Math.abs(horizontalDistance);
    const verticalDistance = Math.abs(scene.player.y - scene.enemy.y);
    const enemyGrounded = scene.enemy.body.blocked.down;

    if (absoluteDistance > scene.ENEMY_ATTACK_RANGE &&
        absoluteDistance < scene.ENEMY_FOLLOW_RANGE &&
        verticalDistance < 120)
    {
        scene.enemy.body.setAccelerationX(horizontalDistance > 0 ? 850 : -850);
    }
    else
    {
        scene.enemy.body.setAccelerationX(0);
    }

    if (absoluteDistance <= scene.ENEMY_ATTACK_RANGE &&
        verticalDistance <= 80 &&
        enemyGrounded &&
        scene.time.now - scene.lastEnemyAttackAt >= scene.ENEMY_ATTACK_COOLDOWN)
    {
        scene.lastEnemyAttackAt = scene.time.now;
        damagePlayer(scene, scene.ENEMY_ATTACK_DAMAGE);
    }

    scene.enemyHealthText.setPosition(scene.enemy.x, scene.enemy.y - 52);
}
