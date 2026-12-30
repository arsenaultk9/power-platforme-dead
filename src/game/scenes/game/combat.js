import { showCombatText, updatePlayerHealthText, updateProgressionText } from './ui';
import {
    addExperience, EXPERIENCE_PER_BOSS, EXPERIENCE_PER_DEFEAT,
    getMaxHealth, getMaxPowerPoints, saveProgression, ZONE_COINS
} from '../../progression';
import { prepareBoss, updateBoss } from './boss';
import { celebrateVictory, playTone } from './effects';
import { portalOpen, updatePortal } from './world';

export function createEnemy (scene)
{
    const boss = scene.zone.arena && scene.progression.cleared;
    scene.enemy = scene.physics.add.sprite(boss ? 2100 : 1490, boss ? 650 : 680,
        boss ? `${scene.zone.world.sprite}-0` : scene.zone.sprite);
    if (boss)
    {
        prepareBoss(scene);
    }
    scene.enemy.body.setSize(48, 64);
    scene.enemy.body.setCollideWorldBounds(true);
    scene.enemy.body.setMaxVelocity(130, 850);
    scene.enemy.body.setDragX(600);
    scene.enemy.setName('enemy');
    scene.enemyHealth = scene.boss?.config.health ?? scene.ENEMY_MAX_HEALTH;
    scene.lastEnemyAttackAt = -scene.ENEMY_ATTACK_COOLDOWN;

    scene.physics.add.collider(scene.enemy, scene.platforms);
    scene.physics.add.collider(scene.enemy, scene.obstacles);

    scene.enemyHealthText = scene.add.text(0, 0, '', {
        fontFamily: 'Arial',
        fontSize: 13,
        fontStyle: 'bold',
        color: '#ffe0d8',
        backgroundColor: '#4a2020',
        padding: { x: 7, y: 4 }
    }).setOrigin(0.5).setDepth(5);
    updateEnemyHealthText(scene);
}

export function aimDirection (scene, pointer)
{
    const target = pointer.positionToCamera(scene.cameras.main);
    return target.x >= scene.player.x ? 1 : -1;
}

export function performPlayerAttack (scene, pointer)
{
    if (!scene.playerAlive)
    {
        return;
    }

    const now = scene.playTime;

    if (now - scene.lastPlayerAttackAt < scene.PLAYER_ATTACK_COOLDOWN)
    {
        return;
    }

    scene.lastPlayerAttackAt = now;
    const direction = aimDirection(scene, pointer);
    scene.player.setFlipX(direction < 0);

    const slash = scene.add.graphics().setDepth(80);
    slash.setPosition(scene.player.x, scene.player.y).setScale(direction, 1);
    slash.setAngle(-38 * direction);
    slash.lineStyle(7, scene.character.color, 0.8);
    slash.beginPath().arc(0, 0, scene.PLAYER_ATTACK_RANGE - 4, -0.85, 0.85).strokePath();
    slash.lineStyle(2, 0xffffff);
    slash.beginPath().arc(0, 0, scene.PLAYER_ATTACK_RANGE, -0.6, 0.85).strokePath();
    scene.tweens.add({
        targets: slash,
        alpha: 0,
        angle: 45 * direction,
        duration: 210,
        ease: 'Quad.Out',
        onComplete: () => slash.destroy()
    });

    if (!scene.enemyAlive)
    {
        return;
    }
    const horizontalDistance = (scene.enemy.x - scene.player.x) * direction;
    const verticalDistance = Math.abs(scene.enemy.y - scene.player.y);
    if (horizontalDistance >= 0 && horizontalDistance <= scene.PLAYER_ATTACK_RANGE && verticalDistance <= 80)
    {
        damageEnemy(scene, scene.PLAYER_ATTACK_DAMAGE, direction);
    }
}

export function damageEnemy (scene, damage, attackDirection = 1)
{
    if (!scene.enemyAlive || !scene.playerAlive)
    {
        return;
    }

    if (scene.boss && scene.boss.phase !== 'opening')
    {
        showCombatText(scene, 'Boss protégé • attends l’ouverture');
        return;
    }
    scene.enemyHealth = Math.max(0, scene.enemyHealth - damage);
    updateEnemyHealthText(scene);
    flashTarget(scene, scene.enemy, 0xffd8c5);
    playTone(scene, 175, 65, 0.12);
    showCombatText(scene, `${scene.boss ? 'BOSS' : 'ENNEMI'} -${damage} PV`);

    if (scene.enemyHealth === 0)
    {
        defeatEnemy(scene);
    }
    else
    {
        scene.enemy.body.setMaxVelocity(scene.ENEMY_KNOCKBACK_VELOCITY, 850);
        repelTarget(scene.enemy, attackDirection, scene.ENEMY_KNOCKBACK_VELOCITY, scene.KNOCKBACK_LIFT_VELOCITY);
        scene.lastEnemyKnockbackUntil = scene.playTime + 220;
        scene.time.delayedCall(220, () => {
            if (scene.enemyAlive && scene.enemy?.body)
            {
                scene.enemy.body.setMaxVelocity(130, 850);
            }
        });
    }
}

function damagePlayer (scene, damage)
{
    if (!scene.playerAlive)
    {
        return;
    }

    if (scene.character.id === 'anthony' && scene.playTime < scene.powerActiveUntil)
    {
        showCombatText(scene, 'INFINITE • attaque bloquée');
        return;
    }

    scene.playerHealth = Math.max(0, scene.playerHealth - damage);
    scene.progression.playerHealth = scene.playerHealth;
    saveProgression(scene.progression);
    updatePlayerHealthText(scene);
    flashTarget(scene, scene.player, 0xff6b72);
    showCombatText(scene, `JOUEUR -${damage} PV`);

    if (scene.playerHealth === 0)
    {
        defeatPlayer(scene);
    }
    else
    {
        const knockbackDirection = Math.sign(scene.player.x - scene.enemy.x) || (scene.player.flipX ? -1 : 1);
        repelTarget(scene.player, knockbackDirection, scene.PLAYER_KNOCKBACK_VELOCITY, scene.KNOCKBACK_LIFT_VELOCITY);
    }
}

function repelTarget (target, direction, horizontalVelocity, liftVelocity)
{
    target.body.setVelocityX(direction * horizontalVelocity);
    if (target.body.blocked.down)
    {
        target.body.setVelocityY(-liftVelocity);
    }
}

function defeatEnemy (scene)
{
    scene.enemyAlive = false;
    scene.enemy.body.setVelocity(0, 0);
    scene.enemy.body.setAcceleration(0, 0);
    scene.enemy.body.enable = false;
    scene.enemy.setTint(0x777777);
    scene.enemy.setAlpha(0.65);
    const name = scene.boss?.config.name ?? 'ENNEMI';
    scene.enemyHealthText.setText(`${name} vaincu`);
    if (scene.boss)
    {
        celebrateVictory(scene);
        scene.boss.crown.destroy();
        scene.boss.banner.destroy();
        scene.boss.effect.clear();
        scene.boss.summons?.forEach((summon) => summon.active && summon.destroy());
        scene.boss.projectiles?.forEach((projectile) => projectile.active && projectile.destroy());
        scene.boss.summons = [];
        scene.boss.projectiles = [];
        scene.progression.bossDefeated = true;
    }
    scene.progression.cleared = true;
    updatePortal(scene);
    const zoneComplete = portalOpen(scene);
    if (zoneComplete)
    {
        scene.progression.coins += ZONE_COINS;
    }
    const reward = scene.boss ? EXPERIENCE_PER_BOSS : EXPERIENCE_PER_DEFEAT;
    const levelsGained = addExperience(scene.progression, reward);
    const levelText = levelsGained.length ? ` • niveau ${levelsGained.at(-1)} atteint` : '';
    const coins = zoneComplete ? ` • +${ZONE_COINS} pièces` : '';
    showCombatText(scene, `${name} vaincu • +${reward} XP${coins}${levelText}`, 1800);

    if (levelsGained.length)
    {
        scene.PLAYER_MAX_HEALTH = getMaxHealth(scene.progression.level);
        scene.POWER_MAX_POINTS = getMaxPowerPoints(scene.progression.level);
        scene.playerHealth = scene.progression.playerHealth;
        scene.powerPointsMax = scene.POWER_MAX_POINTS;
        scene.powerPoints = scene.progression.powerPoints;
    }

    scene.progression.playerHealth = scene.playerHealth;
    scene.progression.powerPoints = scene.powerPoints;
    saveProgression(scene.progression);
    updatePlayerHealthText(scene);
    updateProgressionText(scene);
    if (scene.zone.arena && !scene.boss)
    {
        scene.enemy.destroy();
        scene.enemyHealthText.destroy();
        scene.enemyAlive = true;
        createEnemy(scene);
    }
}

function defeatPlayer (scene)
{
    scene.playerAlive = false;
    scene.player.body.setVelocity(0, 0);
    scene.player.body.setAcceleration(0, 0);
    scene.player.body.enable = false;
    scene.player.anims.stop();
    scene.player.setTint(0x777777);
    showCombatText(scene, 'Vous avez été vaincu');
    scene.time.delayedCall(900, () => scene.scene.start('GameOver', { victory: false }));
}

function flashTarget (scene, target, tint)
{
    target.setTint(tint);
    scene.time.delayedCall(120, () => {
        if (target.active && target.body.enable)
        {
            target.clearTint();
        }
    });
}

function updateEnemyHealthText (scene)
{
    const boss = scene.boss?.config;
    scene.enemyHealthText.setText(`${boss?.name ?? scene.zone.enemy}  ${scene.enemyHealth} / ${boss?.health ?? scene.ENEMY_MAX_HEALTH} PV`);
}

export function updateEnemy (scene)
{
    if (!scene.enemyAlive)
    {
        return;
    }

    scene.enemyHealthText.setPosition(scene.enemy.x, scene.enemy.y - (scene.boss ? 105 : 52));
    const horizontalDistance = scene.player.x - scene.enemy.x;
    scene.enemy.setFlipX(horizontalDistance > 0);
    if (scene.boss)
    {
        updateBoss(scene, damagePlayer);
        return;
    }
    const absoluteDistance = Math.abs(horizontalDistance);
    const verticalDistance = Math.abs(scene.player.y - scene.enemy.y);
    const enemyGrounded = scene.enemy.body.blocked.down;

    if (scene.playTime >= (scene.lastEnemyKnockbackUntil ?? 0) &&
        scene.player.x >= scene.combatStart && absoluteDistance > scene.ENEMY_ATTACK_RANGE &&
        absoluteDistance <= scene.ENEMY_FOLLOW_RANGE &&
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
        scene.playTime - scene.lastEnemyAttackAt >= scene.ENEMY_ATTACK_COOLDOWN)
    {
        scene.lastEnemyAttackAt = scene.playTime;
        damagePlayer(scene, scene.ENEMY_ATTACK_DAMAGE);
    }
}
