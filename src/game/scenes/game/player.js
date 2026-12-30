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

    scene.character = selectedCharacter;
    scene.walkAnimationKey = `character-${selectedCharacter.id}-walk`;
    scene.player = scene.physics.add.sprite(scene.SPAWN_X, scene.SPAWN_Y, scene.walkAnimationKey, 0);
    scene.player.body.setSize(26, 72).setOffset(11, 8);
    scene.player.body.setCollideWorldBounds(true);
    scene.player.body.setMaxVelocity(330, 850);
    scene.player.body.setDragX(900);
    scene.player.setName('player').setDepth(4);
    scene.playerHealth = scene.progression.playerHealth;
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
    const { player } = scene;
    const { body } = player;
    const grounded = body.blocked.down && body.velocity.y === 0;
    const now = scene.playTime;
    const jumpPressed =
        scene.cursors.up.isDown ||
        scene.keys.jump.isDown ||
        scene.keys.jumpAlt.isDown;
    if (jumpPressed && !scene.jumpHeld)
    {
        scene.jumpBufferedUntil = now + 100;
    }
    scene.jumpHeld = jumpPressed;

    const direction = Number(movingRight) - Number(movingLeft);
    body.setAccelerationX(direction * 1300);
    if (grounded)
    {
        scene.canJumpUntil = now + 90;
    }
    if (now < scene.jumpBufferedUntil && now < scene.canJumpUntil)
    {
        body.setVelocityY(-620);
        scene.jumpBufferedUntil = 0;
        scene.canJumpUntil = 0;
    }

    if (player.y > 820)
    {
        respawnPlayer(scene);
        return;
    }

    const attackAge = now - scene.lastPlayerAttackAt;
    if (attackAge < 210)
    {
        player.anims.stop();
        player.setFrame(attackAge < 115 ? 'strike' : 'recover');
        return;
    }

    if (direction)
    {
        player.setFlipX(direction < 0);
    }
    const speed = Math.abs(body.velocity.x);
    if (grounded && body.velocity.y === 0 && speed > 15)
    {
        player.play(scene.walkAnimationKey, true);
        player.anims.timeScale = Math.max(0.5, speed / 220);
    }
    else
    {
        player.anims.stop();
        player.setFrame(body.velocity.y < 0 ? 'rise' : grounded ? 0 : 'fall');
    }
}

function respawnPlayer (scene)
{
    scene.player.anims.stop();
    scene.player.setFrame(0);
    scene.player.body.reset(scene.SPAWN_X, scene.SPAWN_Y);
    scene.canJumpUntil = 0;
    scene.jumpBufferedUntil = 0;
    scene.lastPlayerAttackAt = -scene.PLAYER_ATTACK_COOLDOWN;
    scene.respawnText.setText('Réapparition au départ');
    scene.respawnText.setVisible(true);
    scene.time.delayedCall(900, () => scene.respawnText.setVisible(false));
}
