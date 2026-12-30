import { Scene } from 'phaser';
import { createEnemy, updateEnemy } from './game/combat';
import { setupControls } from './game/controls';
import { createPlayer, updatePlayer } from './game/player';
import { createGameHud } from './game/ui';
import { createWorld } from './game/world';
import { updateCharacterPower } from './game/powers';
import { loadProgression, getMaxHealth, getMaxPowerPoints } from '../progression';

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
        this.progression = loadProgression();
        this.PLAYER_MAX_HEALTH = getMaxHealth(this.progression.level);
        this.POWER_MAX_POINTS = getMaxPowerPoints(this.progression.level);

        createWorld(this);
        createPlayer(this);
        createEnemy(this);

        this.cameras.main.startFollow(this.player, true, 0.1, 0.1);
        this.cameras.main.setDeadzone(260, 180);

        createGameHud(this);
        setupControls(this);
    }

    update ()
    {
        if (!this.playerAlive)
        {
            return;
        }

        updatePlayer(this);
        updateEnemy(this);
        updateCharacterPower(this);
    }
}
