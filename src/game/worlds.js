export const WORLDS = [
    {
        name: 'Mer', enemy: 'Crabe corail', sprite: 'crab', ledgeWidth: 190,
        terrain: [[660, 700, 40], [690, 610, 56], [640, 560, 64]]
    },
    {
        name: 'Volcan', enemy: 'Salamandre de braise', sprite: 'ember', ledgeWidth: 160,
        terrain: [[640, 670, 64], [660, 580, 72], [620, 690, 80]]
    },
    {
        name: 'Espace', enemy: 'Drone orbital', sprite: 'drone', ledgeWidth: 136,
        terrain: [[690, 600, 48], [620, 540, 80], [650, 550, 88]]
    },
    {
        name: 'Multivers', enemy: 'Spectre de faille', sprite: 'rift', shiftsUniverse: true,
        terrain: [[630, 570, 72], [620, 680, 88], [620, 520, 96]]
    }
];

export const ZONES = WORLDS.flatMap((world, worldIndex) =>
    world.terrain.map(([first, second, obstacle], index) => ({
        world, first, second, obstacle,
        theme: world.shiftsUniverse ? WORLDS[index] : world,
        sprite: `${world.sprite}-${index}`,
        arena: index === world.terrain.length - 1,
        title: `${worldIndex + 1} • ${world.name} — Zone ${index + 1}`
    }))
);
