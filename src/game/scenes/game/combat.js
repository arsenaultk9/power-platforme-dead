import { showCombatText, updatePlayerHealthText, updateProgressionText } from './ui';
import { addExperience, EXPERIENCE_PER_DEFEAT, saveProgression } from '../../progression';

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

    const now = scene.time.now;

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

    const horizontalDistance = (scene.enemy.x - scene.player.x) * direction;
    const verticalDistance = Math.abs(scene.enemy.y - scene.player.y);
    if (horizontalDistance >= 0 && horizontalDistance <= scene.PLAYER_ATTACK_RANGE && verticalDistance <= 80)
    {
        damageEnemy(scene, scene.PLAYER_ATTACK_DAMAGE);
    }
}

export function damageEnemy (scene, damage)
{
    if (!scene.enemyAlive || !scene.playerAlive)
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

    if (scene.character.id === 'anthony' && scene.time.now < scene.powerActiveUntil)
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
}

function defeatEnemy (scene)
{
    scene.enemyAlive = false;
    scene.enemy.body.setVelocity(0, 0);
    scene.enemy.body.setAcceleration(0, 0);
    scene.enemy.body.enable = false;
    scene.enemy.setFillStyle(0x555555);
    scene.enemy.setAlpha(0.65);
    scene.enemyHealthText.setText('ENNEMI vaincu');
    const levelsGained = addExperience(scene.progression, EXPERIENCE_PER_DEFEAT);
    const levelText = levelsGained.length ? ` • niveau ${levelsGained.at(-1)} atteint` : '';
    showCombatText(scene, `ENNEMI vaincu • +${EXPERIENCE_PER_DEFEAT} XP${levelText}`);

    if (levelsGained.length)
    {
        scene.PLAYER_MAX_HEALTH = 100 + (scene.progression.level - 1) * 20;
        scene.POWER_MAX_POINTS = 100 + (scene.progression.level - 1) * 10;
        scene.playerHealth = scene.progression.playerHealth;
        scene.powerPointsMax = scene.POWER_MAX_POINTS;
        scene.powerPoints = scene.progression.powerPoints;
    }

    scene.progression.playerHealth = scene.playerHealth;
    scene.progression.powerPoints = scene.powerPoints;
    saveProgression(scene.progression);
    updatePlayerHealthText(scene);
    updateProgressionText(scene);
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
    scene.time.delayedCall(900, () => scene.scene.start('GameOver'));
}

function flashTarget (scene, target, tint)
{
    if (typeof target.setTint === 'function')
    {
        target.setTint(tint);
        scene.time.delayedCall(120, () => {
            if (target.active && target.body.enable)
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
    scene.enemyHealthText.setPosition(scene.enemy.x, scene.enemy.y - 52);
    if (!scene.enemyAlive)
    {
        return;
    }

    const horizontalDistance = scene.player.x - scene.enemy.x;
    const absoluteDistance = Math.abs(horizontalDistance);
    const verticalDistance = Math.abs(scene.player.y - scene.enemy.y);
    const enemyGrounded = scene.enemy.body.blocked.down;

    if (absoluteDistance > scene.ENEMY_ATTACK_RANGE &&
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
        scene.time.now - scene.lastEnemyAttackAt >= scene.ENEMY_ATTACK_COOLDOWN)
    {
        scene.lastEnemyAttackAt = scene.time.now;
        damagePlayer(scene, scene.ENEMY_ATTACK_DAMAGE);
    }
}
