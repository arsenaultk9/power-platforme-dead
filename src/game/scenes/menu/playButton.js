export function createPlayButton (scene)
{
    const play = scene.add.container(512, 652);
    const buttonGlow = scene.add.graphics();
    const button = scene.add.graphics();
    const drawButton = (hovered, pressed = false) => {
        buttonGlow.clear();
        button.clear();

        if (hovered)
        {
            buttonGlow.lineStyle(pressed ? 5 : 8, 0x7edbed, pressed ? 0.42 : 0.22);
            buttonGlow.strokePoints([
                { x: -206, y: -36 }, { x: 206, y: -36 },
                { x: 194, y: 36 }, { x: -206, y: 36 }
            ], true);
        }

        button.fillStyle(0x090c14, 0.98);
        button.fillPoints([
            { x: -198, y: -30 }, { x: 198, y: -30 },
            { x: 210, y: -24 }, { x: 198, y: 30 },
            { x: -210, y: 30 }, { x: -198, y: 24 }
        ], true);

        button.lineStyle(hovered ? 3 : 2, hovered ? 0x9ef2ff : 0xff9678);
        button.strokePoints([
            { x: -198, y: -30 }, { x: 198, y: -30 },
            { x: 210, y: -24 }, { x: 198, y: 30 },
            { x: -210, y: 30 }, { x: -198, y: 24 }
        ], true);

        button.fillStyle(hovered ? 0xffa98a : 0xff795c);
        button.fillTriangle(-198, -30, -198, 30, -210, 30);
        button.fillStyle(hovered ? 0xb5f7ff : 0x7edbed);
        button.fillTriangle(198, -30, 210, -24, 198, 30);

        button.fillStyle(0xffffff, hovered ? 0.14 : 0.08);
        button.fillTriangle(-188, -24, 148, -24, -158, -18);

        button.lineStyle(1, 0x7edbed, 0.5);
        button.beginPath();
        button.moveTo(-185, 18);
        button.lineTo(-168, 18);
        button.lineTo(-160, 10);
        button.strokePath();
    };
    drawButton(false);

    scene.playButtonText = scene.add.text(8, 0, '', {
        fontFamily: 'Arial Black, Arial',
        fontStyle: 'bold',
        fontSize: 22,
        color: '#f5f7fb',
        letterSpacing: 1
    }).setOrigin(0.5);
    play.add([buttonGlow, button, scene.playButtonText]);
    play.setSize(420, 60).setInteractive({ useHandCursor: true });

    play.on('pointerover', () => {
        drawButton(true);
        scene.tweens.add({
            targets: play,
            scaleX: 1.035,
            scaleY: 1.035,
            duration: 100,
            ease: 'Cubic.Out'
        });
    });
    play.on('pointerout', () => {
        drawButton(false);
        scene.tweens.add({
            targets: play,
            scaleX: 1,
            scaleY: 1,
            duration: 120,
            ease: 'Cubic.Out'
        });
    });
    play.on('pointerdown', () => {
        drawButton(true, true);
        scene.tweens.add({
            targets: play,
            scaleX: 0.96,
            scaleY: 0.96,
            duration: 70,
            yoyo: true
        });
        scene.time.delayedCall(70, () => scene.startGame());
    });

    return scene.playButtonText;
}
