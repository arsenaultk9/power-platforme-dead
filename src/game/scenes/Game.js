import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';

export class Game extends Scene
{
    SPAWN_X = 160;
    SPAWN_Y = 620;

    constructor ()
    {
        super('Game');
    }

    create ()
    {
        this.cameras.main.setBackgroundColor(0x18244a);
        this.physics.world.setBounds(0, 0, 2200, 768);
        this.cameras.main.setBounds(0, 0, 2200, 768);

        this.add.rectangle(1100, 384, 2200, 768, 0x18244a);
        this.add.grid(1100, 384, 2200, 768, 64, 64, 0x18244a, 1, 0x26345f, 0.35);

        this.platforms = this.physics.add.staticGroup();
        this.createPlatform(500, 744, 1000, 48);
        this.createPlatform(1660, 744, 1080, 48);
        this.createPlatform(420, 620, 300, 32);
        this.createPlatform(760, 520, 220, 32);
        this.createPlatform(1080, 420, 280, 32);
        this.createPlatform(1430, 540, 240, 32);
        this.createPlatform(1780, 440, 260, 32);

        this.obstacles = this.physics.add.staticGroup();
        this.createObstacle(900, 696, 48, 48);
        this.createObstacle(1280, 696, 64, 48);
        this.createObstacle(1600, 492, 36, 96);

        const selectedCharacterId = this.registry.get('selectedCharacter') ?? CHARACTERS[0].id;
        const selectedCharacter = CHARACTERS.find(({ id }) => id === selectedCharacterId);

        if (!selectedCharacter)
        {
            throw new Error(`Personnage sélectionné inconnu : ${selectedCharacterId}.`);
        }

        this.walkAnimationKey = `character-${selectedCharacter.id}-walk`;
        this.player = this.physics.add.sprite(
            this.SPAWN_X,
            this.SPAWN_Y,
            this.walkAnimationKey,
            0
        );
        // Même zone de collision pour tous, alignée sur les pieds du sprite 48×80
        this.player.body.setSize(26, 72).setOffset(11, 8);
        this.player.body.setCollideWorldBounds(true);
        this.player.body.setMaxVelocity(330, 850);
        this.player.body.setDragX(900);
        this.player.setName('player');

        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.obstacles);

        this.shots = this.physics.add.group({ allowGravity: false });
        this.physics.add.overlap(this.shots, this.platforms, (shot) => shot.destroy());
        this.physics.add.overlap(this.shots, this.obstacles, (shot) => shot.destroy());

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setDeadzone(260, 180);

        this.cursors = this.input.keyboard.createCursorKeys();
        this.keys = this.input.keyboard.addKeys({
            left: 'A',
            right: 'D',
            jump: 'W',
            jumpAlt: 'SPACE'
        });
        this.jumpHeld = false;

        this.add.text(512, 40, 'DÉPLACEMENTS  •  A/D ou ←/→  •  W/ESPACE/↑ pour sauter', {
            fontFamily: 'Arial',
            fontSize: 16,
            color: '#e6edf7',
            backgroundColor: '#111827',
            padding: { x: 12, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(512, 78, 'SOURIS : VISER ET CLIQUER  •  TIR VISUEL PROVISOIRE', {
            fontFamily: 'Arial',
            fontSize: 14,
            color: '#e6edf7',
            backgroundColor: '#111827',
            padding: { x: 12, y: 6 }
        }).setOrigin(0.5).setScrollFactor(0);

        this.add.text(512, 112, `${selectedCharacter.name.toUpperCase()}  •  ${selectedCharacter.power.toUpperCase()}`, {
            fontFamily: 'Arial',
            fontSize: 13,
            fontStyle: 'bold',
            color: '#7edbed',
            backgroundColor: '#111827',
            padding: { x: 10, y: 5 }
        }).setOrigin(0.5).setScrollFactor(0);

        const crosshair = this.add.graphics().setScrollFactor(0).setDepth(100).setVisible(false);
        crosshair.lineStyle(2, 0xffffff);
        crosshair.strokeCircle(0, 0, 10);
        crosshair.lineBetween(-16, 0, -5, 0);
        crosshair.lineBetween(5, 0, 16, 0);
        crosshair.lineBetween(0, -16, 0, -5);
        crosshair.lineBetween(0, 5, 0, 16);

        this.input.setDefaultCursor('none');
        this.input.on('pointermove', (pointer) => {
            crosshair.setPosition(pointer.x, pointer.y).setVisible(true);
        });
        this.input.on('gameout', () => crosshair.setVisible(false));
        this.input.on('pointerdown', (pointer) => {
            if (pointer.leftButtonDown())
            {
                this.fireVisualShot(pointer);
            }
        });
        this.events.once('shutdown', () => this.input.setDefaultCursor('default'));

        this.respawnText = this.add.text(512, 148, '', {
            fontFamily: 'Arial',
            fontSize: 18,
            color: '#ffb49f',
            backgroundColor: '#111827',
            padding: { x: 12, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setVisible(false);

        this.input.keyboard.on('keydown', (event) => {
            if (event.code === 'Escape')
            {
                this.scene.start('MainMenu');
            }
        });
    }

    createPlatform (x, y, width, height)
    {
        const platform = this.add.rectangle(x, y, width, height, 0x6f829e);
        this.physics.add.existing(platform, true);
        this.platforms.add(platform);
        platform.setStrokeStyle(2, 0xa9bbd2);
    }

    createObstacle (x, y, width, height)
    {
        const obstacle = this.add.rectangle(x, y, width, height, 0xd86f55);
        this.physics.add.existing(obstacle, true);
        this.obstacles.add(obstacle);
        obstacle.setStrokeStyle(2, 0xffa58f);
    }

    fireVisualShot (pointer)
    {
        const target = pointer.positionToCamera(this.cameras.main);
        const dx = target.x - this.player.x;
        const dy = target.y - this.player.y;
        const duration = Math.max(100, Math.hypot(dx, dy) / 700 * 1000);
        const shot = this.add.circle(this.player.x, this.player.y, 8, 0x7edbed);
        shot.setStrokeStyle(2, 0xffffff);
        this.shots.add(shot);
        shot.body.setCircle(8);
        shot.body.setVelocity(dx * 1000 / duration, dy * 1000 / duration);

        const expiration = this.time.delayedCall(duration, () => shot.destroy());
        shot.once('destroy', () => expiration.remove());
    }

    update ()
    {
        const movingLeft = this.cursors.left.isDown || this.keys.left.isDown;
        const movingRight = this.cursors.right.isDown || this.keys.right.isDown;
        const grounded = this.player.body.blocked.down;
        const jumpPressed =
            this.cursors.up.isDown ||
            this.keys.jump.isDown ||
            this.keys.jumpAlt.isDown;
        const jumpRequested = jumpPressed && !this.jumpHeld;
        this.jumpHeld = jumpPressed;

        if (movingLeft)
        {
            this.player.body.setAccelerationX(-1300);
            this.player.setFlipX(true);
        }
        else if (movingRight)
        {
            this.player.body.setAccelerationX(1300);
            this.player.setFlipX(false);
        }
        else
        {
            this.player.body.setAccelerationX(0);
        }

        if (jumpRequested && grounded)
        {
            this.player.body.setVelocityY(-620);
        }

        if (grounded && this.player.body.velocity.y === 0 &&
            Math.abs(this.player.body.velocity.x) > 15)
        {
            this.player.play(this.walkAnimationKey, true);
            this.player.anims.timeScale = Math.max(0.5,
                Math.abs(this.player.body.velocity.x) / 220);
        }
        else
        {
            this.player.anims.stop();
            this.player.setFrame(0);
        }

        if (this.player.y > 820)
        {
            this.respawnPlayer();
        }
    }

    respawnPlayer ()
    {
        this.player.anims.stop();
        this.player.setFrame(0);
        this.player.setPosition(this.SPAWN_X, this.SPAWN_Y);
        this.player.body.setVelocity(0, 0);
        this.player.body.setAcceleration(0, 0);
        this.respawnText.setText('Réapparition au départ');
        this.respawnText.setVisible(true);
        this.time.delayedCall(900, () => this.respawnText.setVisible(false));
    }
}
