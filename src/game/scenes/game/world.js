export function createWorld (scene)
{
    scene.cameras.main.setBackgroundColor(0x18244a);
    scene.physics.world.setBounds(0, 0, 2200, 768, true, true, true, false);
    scene.cameras.main.setBounds(0, 0, 2200, 768);

    scene.add.rectangle(1100, 384, 2200, 768, 0x18244a);
    scene.add.grid(1100, 384, 2200, 768, 64, 64, 0x18244a, 1, 0x26345f, 0.35);

    scene.platforms = scene.physics.add.staticGroup();
    [
        [500, 744, 1000, 48],
        [1660, 744, 1080, 48],
        [420, 620, 300, 32],
        [760, 520, 220, 32],
        [1080, 420, 280, 32],
        [1430, 540, 240, 32],
        [1780, 440, 260, 32]
    ].forEach(([x, y, width, height]) => createPlatform(scene, x, y, width, height));

    scene.obstacles = scene.physics.add.staticGroup();
    [
        [900, 696, 48, 48],
        [1280, 696, 64, 48],
        [1600, 492, 36, 96]
    ].forEach(([x, y, width, height]) => createObstacle(scene, x, y, width, height));
}

function createPlatform (scene, x, y, width, height)
{
    const platform = scene.add.rectangle(x, y, width, height, 0x6f829e);
    scene.physics.add.existing(platform, true);
    scene.platforms.add(platform);
    platform.setStrokeStyle(2, 0xa9bbd2);
}

function createObstacle (scene, x, y, width, height)
{
    const obstacle = scene.add.rectangle(x, y, width, height, 0xd86f55);
    scene.physics.add.existing(obstacle, true);
    scene.obstacles.add(obstacle);
    obstacle.setStrokeStyle(2, 0xffa58f);
}
