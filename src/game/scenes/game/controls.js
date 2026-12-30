import { performPlayerAttack } from './combat';
import { performCharacterPower } from './powers';

export function setupControls (scene)
{
    scene.cursors = scene.input.keyboard.createCursorKeys();
    scene.keys = scene.input.keyboard.addKeys({
        left: 'A',
        right: 'D',
        jump: 'W',
        jumpAlt: 'SPACE'
    });
    scene.jumpHeld = false;
    scene.jumpBufferedUntil = 0;
    scene.canJumpUntil = 0;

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

    scene.input.keyboard.once('keyup-ESC', () => scene.scene.start('MainMenu'));
    scene.input.keyboard.on('keydown-E', (event) => {
        if (!event.repeat)
        {
            performCharacterPower(scene, scene.input.activePointer);
        }
    });
}
