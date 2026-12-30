const palettes = {
    crab: { sky: 0x10385e, rock: 0x196078, rim: 0x69ffdb, block: 0xc55166 },
    ember: { sky: 0x39172e, rock: 0x502e46, rim: 0xffb346, block: 0xc74628 },
    drone: { sky: 0x0c1133, rock: 0x343875, rim: 0x91baff, block: 0x9761be }
};

export function drawLandscape (scene, zone)
{
    const theme = zone.theme.sprite;
    const palette = palettes[theme];
    scene.cameras.main.setBackgroundColor(palette.sky);
    const g = scene.add.graphics().setScrollFactor(0.18);
    if (theme === 'crab')
    {
        for (let x = 0; x < 1400; x += 175)
        {
            g.fillStyle(0x48ffe8, 0.08).fillTriangle(x, 0, x + 100, 0, x - 220, 680);
            g.fillStyle(0x092d4f).fillCircle(x, 725, 154);
            for (let i = 0; i < 5; i++)
            {
                const y = 530 - (x + i * 73) % 350;
                g.lineStyle(2, 0x8eedff, 0.4).strokeCircle(x + i * 24, y, 4 + i * 2);
                g.fillStyle(0x117078).fillTriangle(x + i * 16, 720, x + i * 16 + 32, 720,
                    x + i * 18 - 16, 470 + (x + i * 69) % 160);
            }
        }
    }
    else if (theme === 'ember')
    {
        g.fillStyle(0xff8352).fillCircle(830, 285, 108);
        for (let x = 0; x < 1600; x += 390)
        {
            const peak = 275 + x % 170;
            g.fillStyle(0x7d2839).fillTriangle(x - 345, 720, x, peak, x + 365, 720);
            g.fillStyle(0xff642c).fillTriangle(x - 38, peak + 55, x, peak, x + 42, peak + 55);
            g.lineStyle(9, 0xec4628).beginPath().moveTo(x, peak + 50)
                .lineTo(x - 44, peak + 122).lineTo(x, peak + 162).lineTo(x - 125, 720).strokePath();
            g.fillStyle(0x2c1930).fillTriangle(x - 230, 720, x + 160, 455, x + 460, 720);
        }
        g.fillStyle(0xff5624).fillRect(0, 744, 1400, 24);
        g.fillStyle(0xffce56).fillRect(0, 744, 1400, 6);
    }
    else
    {
        for (let i = 0; i < 175; i++)
        {
            const size = 1 + i % 4;
            g.fillStyle(0xbdefff, 0.75).fillRect(i * 83 % 1400, i * i * 17 % 760, size, size);
        }
        g.fillStyle(0x685ac4).fillCircle(825, 320, 137);
        g.fillStyle(0x383476).fillCircle(856, 304, 116);
        g.lineStyle(10, 0xf3a9dd).strokeEllipse(825, 350, 440, 74);
        g.fillStyle(0x98dfe8).fillCircle(230, 375, 46);
    }
    if (zone.theme !== zone.world)
    {
        for (let x = 110; x < 1400; x += 410)
        {
            g.lineStyle(12, 0xb74cff, 0.7).beginPath().moveTo(x, 0).lineTo(x + 95, 210)
                .lineTo(x + 45, 255).lineTo(x + 160, 525).strokePath();
        }
    }
    return palette;
}
