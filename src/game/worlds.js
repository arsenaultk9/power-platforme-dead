export const WORLDS = [
    {
        name: 'Mer', character: 'marie-pierre', enemies: ['Crabe corail', 'Méduse lunaire', 'Poisson-globe'], sprite: 'crab', ledgeWidth: 190,
        boss: { id: 'sea', name: 'Roi des récifs', health: 120, damage: 14, warning: 1100, opening: 2200, attacks: ['crabs', 'jellyfish', 'wave'] },
        terrain: [[660, 700, 40], [690, 610, 56], [640, 560, 64]]
    },
    {
        name: 'Volcan', character: 'marc-antoine', enemies: ['Salamandre de braise', 'Chauve-souris de lave', 'Golem de basalte'], sprite: 'ember', ledgeWidth: 160,
        boss: { id: 'volcano', name: 'Reine du magma', health: 160, damage: 16, warning: 950, opening: 1900, attacks: ['fireballs', 'geyser', 'wave'] },
        terrain: [[640, 670, 64], [660, 580, 72], [620, 690, 80]]
    },
    {
        name: 'Espace', character: 'kevin', enemies: ['Drone orbital', 'Soucoupe furtive', 'Robot sentinelle'], sprite: 'drone', ledgeWidth: 136,
        boss: { id: 'space', name: 'Sentinelle orbitale', health: 200, damage: 18, warning: 850, opening: 1600, attacks: ['teleport', 'laser', 'geyser'] },
        terrain: [[690, 600, 48], [620, 540, 80], [650, 550, 88]]
    },
    {
        name: 'Multivers', character: 'anthony', enemies: ['Spectre de faille', 'Œil du chaos', 'Masque astral'], sprite: 'rift', shiftsUniverse: true,
        boss: { id: 'multiverse', name: 'Gardien des failles', health: 200, damage: 20, warning: 780, opening: 1300, attacks: ['rift', 'laser', 'wave', 'fireballs', 'teleport', 'crabs', 'jellyfish'] },
        terrain: [[630, 570, 72], [620, 680, 88], [620, 520, 96]]
    }
];

export const ZONES = WORLDS.flatMap((world, worldIndex) =>
    world.terrain.map(([first, second, obstacle], index) => ({
        world, first, second, obstacle,
        theme: world.shiftsUniverse ? WORLDS[index] : world,
        sprite: `${world.sprite}-${index}`,
        enemy: world.enemies[index],
        arena: index === world.terrain.length - 1,
        title: `${worldIndex + 1} • ${world.name} — Zone ${index + 1}`
    }))
);
