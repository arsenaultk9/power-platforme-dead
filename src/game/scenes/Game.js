import { Scene } from 'phaser';
import { CHARACTERS } from '../characters';

export class Game extends Scene
{
    SPAWN_X = 160;
    SPAWN_Y = 620;
    PLAYER_MAX_HEALTH = 100;
    ENEMY_MAX_HEALTH = 60;
    PLAYER_ATTACK_DAMAGE = 20;
    ENEMY_ATTACK_DAMAGE = 10;
    PLAYER_ATTACK_RANGE = 60;
    PLAYER_ATTACK_COOLDOWN = 450;
    ENEMY_ATTACK_RANGE = 55;
    ENEMY_ATTACK_COOLDOWN = 800;
    ENEMY_FOLLOW_RANGE = 520;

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
        this.playerHealth = this.PLAYER_MAX_HEALTH;
        this.playerAlive = true;
        this.lastPlayerAttackAt = -this.PLAYER_ATTACK_COOLDOWN;

        this.physics.add.collider(this.player, this.platforms);
        this.physics.add.collider(this.player, this.obstacles);

        this.createEnemy();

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

        this.add.text(512, 78, 'CLIC GAUCHE : ATTAQUE DE BASE  •  60 PX  •  450 MS', {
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
                this.performPlayerAttack(pointer);
            }
        });
        this.events.once('shutdown', () => this.input.setDefaultCursor('default'));

        this.playerHealthText = this.add.text(18, 18, '', {
            fontFamily: 'Arial',
            fontSize: 18,
            fontStyle: 'bold',
            color: '#e6edf7',
            backgroundColor: '#111827',
            padding: { x: 12, y: 8 }
        }).setOrigin(0, 0).setScrollFactor(0);
        this.updatePlayerHealthText();

        this.combatText = this.add.text(512, 184, '', {
            fontFamily: 'Arial',
            fontSize: 18,
            fontStyle: 'bold',
            color: '#ffe0a3',
            backgroundColor: '#111827',
            padding: { x: 12, y: 8 }
        }).setOrigin(0.5).setScrollFactor(0).setVisible(false);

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

    createEnemy ()
    {
        this.enemy = this.add.rectangle(820, 692, 44, 64, 0xb95e54);
        this.physics.add.existing(this.enemy);
        this.enemy.body.setSize(40, 64);
        this.enemy.body.setCollideWorldBounds(true);
        this.enemy.body.setMaxVelocity(130, 850);
        this.enemy.body.setDragX(600);
        this.enemy.setStrokeStyle(2, 0xffb09d);
        this.enemy.setName('enemy');
        this.enemyHealth = this.ENEMY_MAX_HEALTH;
        this.enemyAlive = true;
        this.lastEnemyAttackAt = -this.ENEMY_ATTACK_COOLDOWN;

        this.physics.add.collider(this.enemy, this.platforms);
        this.physics.add.collider(this.enemy, this.obstacles);
        this.physics.add.overlap(this.player, this.enemy);

        this.enemyHealthText = this.add.text(0, 0, '', {
            fontFamily: 'Arial',
            fontSize: 13,
            fontStyle: 'bold',
            color: '#ffe0d8',
            backgroundColor: '#4a2020',
            padding: { x: 7, y: 4 }
        }).setOrigin(0.5);
        this.updateEnemyHealthText();
    }

    performPlayerAttack (pointer)
    {
        if (!this.playerAlive || !this.enemyAlive)
        {
            return;
        }

        const now = this.time.now;

        if (now - this.lastPlayerAttackAt < this.PLAYER_ATTACK_COOLDOWN)
        {
            return;
        }

        this.lastPlayerAttackAt = now;
        const target = pointer.positionToCamera(this.cameras.main);
        const dx = target.x - this.player.x;
        const direction = dx >= 0 ? 1 : -1;
        this.player.setFlipX(direction < 0);

        const slashX = this.player.x + direction * 38;
        const slash = this.add.ellipse(slashX, this.player.y - 8, 140, 56, 0x69d7f0, 1);
        slash.setDepth(80);
        slash.setStrokeStyle(8, 0xffffff);
        slash.setAngle(direction > 0 ? -18 : 198);

        const innerSlash = this.add.ellipse(slashX + direction * 8,
            this.player.y - 8, 96, 34, 0xffffff, 0.95);
        innerSlash.setDepth(81);
        innerSlash.setStrokeStyle(5, 0x9ef2ff);
        innerSlash.setAngle(direction > 0 ? -18 : 198);

        const attackGlow = this.add.circle(slashX + direction * 20,
            this.player.y - 8, 28, 0x9ef2ff, 0.85);
        attackGlow.setDepth(82);
        attackGlow.setStrokeStyle(4, 0xffffff);

        this.tweens.add({
            targets: slash,
            alpha: 0,
            x: slashX + direction * 18,
            scaleX: direction > 0 ? 1.35 : -1.35,
            scaleY: 0.55,
            duration: 300,
            onComplete: () => slash.destroy()
        });
        this.tweens.add({
            targets: innerSlash,
            alpha: 0,
            x: slashX + direction * 26,
            scaleY: 0.45,
            duration: 260,
            onComplete: () => innerSlash.destroy()
        });
        this.tweens.add({
            targets: attackGlow,
            alpha: 0,
            scaleX: 1.8,
            scaleY: 1.8,
            duration: 260,
            onComplete: () => attackGlow.destroy()
        });

        const horizontalDistance = this.enemy.x - this.player.x;
        const verticalDistance = Math.abs(this.enemy.y - this.player.y);
        const inFacingRange = direction > 0
            ? horizontalDistance >= 0 && horizontalDistance <= this.PLAYER_ATTACK_RANGE
            : horizontalDistance <= 0 && horizontalDistance >= -this.PLAYER_ATTACK_RANGE;

        if (inFacingRange && verticalDistance <= 80)
        {
            this.damageEnemy(this.PLAYER_ATTACK_DAMAGE);
        }
    }

    damageEnemy (damage)
    {
        if (!this.enemyAlive)
        {
            return;
        }

        this.enemyHealth = Math.max(0, this.enemyHealth - damage);
        this.updateEnemyHealthText();
        this.flashTarget(this.enemy, 0xffd8c5);
        this.showCombatText(`ENNEMI -${damage} PV`);

        if (this.enemyHealth === 0)
        {
            this.defeatEnemy();
        }
    }

    damagePlayer (damage)
    {
        if (!this.playerAlive)
        {
            return;
        }

        this.playerHealth = Math.max(0, this.playerHealth - damage);
        this.updatePlayerHealthText();
        this.flashTarget(this.player, 0xff6b72);
        this.showCombatText(`JOUEUR -${damage} PV`);

        if (this.playerHealth === 0)
        {
            this.defeatPlayer();
        }
    }

    defeatEnemy ()
    {
        this.enemyAlive = false;
        this.enemy.body.setVelocity(0, 0);
        this.enemy.body.setAcceleration(0, 0);
        this.enemy.body.enable = false;
        if (typeof this.enemy.setTint === 'function')
        {
            this.enemy.setTint(0x555555);
        }
        else
        {
            this.enemy.setFillStyle(0x555555);
        }
        this.enemy.setAlpha(0.65);
        this.enemyHealthText.setText('ENNEMI vaincu');
        this.showCombatText('ENNEMI vaincu');
    }

    defeatPlayer ()
    {
        this.playerAlive = false;
        this.player.body.setVelocity(0, 0);
        this.player.body.setAcceleration(0, 0);
        this.player.body.enable = false;
        this.player.setTint(0x777777);
        this.showCombatText('Vous avez été vaincu');
        this.time.delayedCall(900, () => this.scene.start('GameOver'));
    }

    flashTarget (target, tint)
    {
        if (typeof target.setTint === 'function')
        {
            target.setTint(tint);
            this.time.delayedCall(120, () => {
                if (target.active)
                {
                    target.clearTint();
                }
            });
        }
        else
        {
            target.setStrokeStyle(3, tint);
            this.time.delayedCall(120, () => {
                if (target.active)
                {
                    target.setStrokeStyle(2, 0xffb09d);
                }
            });
        }
    }

    showCombatText (text)
    {
        this.combatText.setText(text);
        this.combatText.setVisible(true);
        this.time.delayedCall(650, () => this.combatText.setVisible(false));
    }

    updatePlayerHealthText ()
    {
        this.playerHealthText.setText(`JOUEUR  ${this.playerHealth} / ${this.PLAYER_MAX_HEALTH} PV`);
    }

    updateEnemyHealthText ()
    {
        this.enemyHealthText.setText(`ENNEMI  ${this.enemyHealth} / ${this.ENEMY_MAX_HEALTH} PV`);
    }

    update ()
    {
        this.updateEnemy();

        if (!this.playerAlive)
        {
            return;
        }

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

    updateEnemy ()
    {
        if (!this.enemyAlive)
        {
            if (this.enemyHealthText)
            {
                this.enemyHealthText.setPosition(this.enemy.x, this.enemy.y - 52);
            }
            return;
        }

        const horizontalDistance = this.player.x - this.enemy.x;
        const absoluteDistance = Math.abs(horizontalDistance);
        const verticalDistance = Math.abs(this.player.y - this.enemy.y);
        const enemyGrounded = this.enemy.body.blocked.down;

        if (absoluteDistance > this.ENEMY_ATTACK_RANGE &&
            absoluteDistance < this.ENEMY_FOLLOW_RANGE &&
            verticalDistance < 120)
        {
            this.enemy.body.setAccelerationX(horizontalDistance > 0 ? 850 : -850);
        }
        else
        {
            this.enemy.body.setAccelerationX(0);
        }

        if (absoluteDistance <= this.ENEMY_ATTACK_RANGE &&
            verticalDistance <= 80 &&
            enemyGrounded &&
            this.time.now - this.lastEnemyAttackAt >= this.ENEMY_ATTACK_COOLDOWN)
        {
            this.lastEnemyAttackAt = this.time.now;
            this.damagePlayer(this.ENEMY_ATTACK_DAMAGE);
        }

        this.enemyHealthText.setPosition(this.enemy.x, this.enemy.y - 52);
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
