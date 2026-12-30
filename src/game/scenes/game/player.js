import { CHARACTERS } from '../../characters';
import { initializeCharacterPower } from './powers';

export function createPlayer (scene)
{
    const selectedCharacterId = scene.registry.get('selectedCharacter') ?? CHARACTERS[0].id;
    const selectedCharacter = CHARACTERS.find(({ id }) => id === selectedCharacterId);

    if (!selectedCharacter)
    {
        throw new Error(`Personnage sélectionné inconnu : ${selectedCharacterId}.`);
    }

    scene.walkAnimationKey = `character-${selectedCharacter.id}-walk`;
    scene.player = scene.physics.add.sprite(scene.SPAWN_X, scene.SPAWN_Y, scene.walkAnimationKey, 0);
    scene.player.body.setSize(26, 72).setOffset(11, 8);
    scene.player.body.setCollideWorldBounds(true);
    scene.player.body.setMaxVelocity(330, 850);
    scene.player.body.setDragX(900);
    scene.player.setName('player');
    scene.playerHealth = scene.PLAYER_MAX_HEALTH;
    scene.playerAlive = true;
    scene.lastPlayerAttackAt = -scene.PLAYER_ATTACK_COOLDOWN;
    initializeCharacterPower(scene);

    scene.physics.add.collider(scene.player, scene.platforms);
    scene.physics.add.collider(scene.player, scene.obstacles);
}

export function updatePlayer (scene)
{
    const movingLeft = scene.cursors.left.isDown || scene.keys.left.isDown;
    const movingRight = scene.cursors.right.isDown || scene.keys.right.isDown;
    const grounded = scene.player.body.blocked.down;
    const jumpPressed =
        scene.cursors.up.isDown ||
        scene.keys.jump.isDown ||
        scene.keys.jumpAlt.isDown;
    const jumpRequested = jumpPressed && !scene.jumpHeld;
    scene.jumpHeld = jumpPressed;

    if (movingLeft)
    {
        scene.player.body.setAccelerationX(-1300);
        scene.player.setFlipX(true);
    }
    else if (movingRight)
    {
        scene.player.body.setAccelerationX(1300);
        scene.player.setFlipX(false);
    }
    else
    {
        scene.player.body.setAccelerationX(0);
    }

    if (jumpRequested && grounded)
    {
        scene.player.body.setVelocityY(-620);
    }

    if (grounded && scene.player.body.velocity.y === 0 &&
        Math.abs(scene.player.body.velocity.x) > 15)
    {
        scene.player.play(scene.walkAnimationKey, true);
        scene.player.anims.timeScale = Math.max(0.5,
            Math.abs(scene.player.body.velocity.x) / 220);
    }
    else
    {
        scene.player.anims.stop();
        scene.player.setFrame(0);
    }

    if (scene.player.y > 820)
    {
        respawnPlayer(scene);
    }
}

function respawnPlayer (scene)
{
    scene.player.anims.stop();
    scene.player.setFrame(0);
    scene.player.setPosition(scene.SPAWN_X, scene.SPAWN_Y);
    scene.player.body.setVelocity(0, 0);
    scene.player.body.setAcceleration(0, 0);
    scene.respawnText.setText('Réapparition au départ');
    scene.respawnText.setVisible(true);
    scene.time.delayedCall(900, () => scene.respawnText.setVisible(false));
}
