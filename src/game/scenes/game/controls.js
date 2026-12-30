import { performPlayerAttack } from './combat';
import { performCharacterPower } from './powers';
import { damageEnemy } from './combat';

export function setupControls (scene)
{
    scene.cursors = scene.input.keyboard.createCursorKeys();
    scene.keys = scene.input.keyboard.addKeys({
        left: 'A',
        right: 'D',
        jump: 'W',
        jumpAlt: 'SPACE',
        power: 'E'
    });
    scene.jumpHeld = false;

    const crosshair = scene.add.graphics().setScrollFactor(0).setDepth(100).setVisible(false);
    crosshair.lineStyle(2, 0xffffff);
    crosshair.strokeCircle(0, 0, 10);
    crosshair.lineBetween(-16, 0, -5, 0);
    crosshair.lineBetween(5, 0, 16, 0);
    crosshair.lineBetween(0, -16, 0, -5);
    crosshair.lineBetween(0, 5, 0, 16);

    scene.input.setDefaultCursor('none');
    scene.input.on('pointermove', (pointer) => {
        crosshair.setPosition(pointer.x, pointer.y).setVisible(true);
    });
    scene.input.on('gameout', () => crosshair.setVisible(false));
    scene.input.on('pointerdown', (pointer) => {
        if (pointer.leftButtonDown())
        {
            performPlayerAttack(scene, pointer);
        }
    });
    scene.events.once('shutdown', () => scene.input.setDefaultCursor('default'));

    scene.input.keyboard.on('keydown', (event) => {
        if (event.code === 'Escape')
        {
            scene.scene.start('MainMenu');
        }
        if (event.code === 'KeyE')
        {
            performCharacterPower(scene, scene.input.activePointer, damageEnemy);
        }
    });
}
