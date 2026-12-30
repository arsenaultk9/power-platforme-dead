import { WORLDS, ZONES } from '../../worlds';
import { saveProgression } from '../../progression';
import { showCombatText } from './ui';
import { drawLandscape } from './landscape';

export const FLOOR = 720;
const PORTAL_Y = FLOOR - 60;
const label = {
    fontFamily: 'Arial', fontSize: 16, fontStyle: 'bold',
    color: '#ffffff', backgroundColor: '#10152d', padding: { x: 10, y: 6 }
};

export function createWorld (scene)
{
    const zone = ZONES[scene.progression.zone];
    scene.zone = zone;
    scene.combatStart = 1050;
    const width = zone.arena ? 2540 : 1920;
    scene.physics.world.setBounds(0, 0, width, 768, true, true, true, false);
    scene.cameras.main.setBounds(0, 0, width, 768);
    const { rock, rim, block } = drawLandscape(scene, zone);

    scene.platforms = scene.physics.add.staticGroup();
    scene.obstacles = scene.physics.add.staticGroup();
    const { ledgeWidth } = zone.theme;
    const ledges = [
        [0, FLOOR, 400], [490, zone.first, ledgeWidth], [770, zone.second, ledgeWidth],
        [scene.combatStart, FLOOR, width - scene.combatStart]
    ];
    for (const [left, top, length] of ledges)
    {
        solid(scene, scene.platforms, left, top, length, 48, rock, rim);
    }
    solid(scene, scene.obstacles, 1170, FLOOR - zone.obstacle, 56, zone.obstacle, block, rim);

    if (zone.arena)
    {
        scene.add.text(2100, 425, 'ARÈNE DU BOSS', label).setOrigin(0.5);
        for (const x of [1800, 2380])
        {
            scene.add.rectangle(x, 600, 36, 240, rock).setStrokeStyle(3, rim);
            scene.add.rectangle(x, 480, 60, 16, rim);
        }
    }

    const universe = zone.world === zone.theme ? '' : ` • ${zone.theme.name}`;
    scene.add.text(512, 69, zone.title + universe, label).setOrigin(0.5).setScrollFactor(0).setDepth(90);
    scene.portal = scene.add.ellipse(width - 130, PORTAL_Y, 76, 120);
    scene.portalLabel = scene.add.text(scene.portal.x, 558, '', label).setOrigin(0.5);
    scene.tweens.add({ targets: scene.portal, scaleX: 1.12, duration: 850, yoyo: true, repeat: -1 });
    scene.transitioning = false;
    updatePortal(scene);
}

function solid (scene, group, left, top, width, height, color, rim)
{
    const tile = scene.add.rectangle(left + width / 2, top + height / 2, width, height, color);
    scene.physics.add.existing(tile, true);
    group.add(tile);
    scene.add.rectangle(left, top, width, 6, rim).setOrigin(0);
    for (let x = left + 8; x < left + width - 12; x += 32)
    {
        scene.add.rectangle(x, top + 12, 12, 4, rim, 0.45).setOrigin(0);
    }
}

export function portalOpen (scene)
{
    return scene.progression.cleared && (!scene.zone.arena || scene.progression.bossDefeated);
}

export function updatePortal (scene)
{
    const { zone } = scene.progression;
    const cleared = portalOpen(scene);
    const next = ZONES[zone + 1];
    const destination = next?.world === scene.zone.world && next.world.shiftsUniverse
        ? next.theme.name : next?.title ?? 'Fin du parcours';
    const color = cleared ? 0x50ffce : 0xff785c;
    scene.portal.setFillStyle(color, 0.25).setStrokeStyle(6, color);
    scene.portalLabel.setText(cleared ? `F • ${destination}` :
        scene.progression.cleared ? 'Vaincs le boss' : 'Vaincs l’ennemi');
}

export function enterPortal (scene)
{
    if (!scene.playerAlive || scene.transitioning)
    {
        return;
    }
    const progress = scene.progression;
    if (!portalOpen(scene) || Math.abs(scene.player.x - scene.portal.x) > 55 ||
        Math.abs(scene.player.y - PORTAL_Y) > 70)
    {
        showCombatText(scene, portalOpen(scene) ? 'Approche du portail' : scene.portalLabel.text);
        return;
    }

    scene.transitioning = true;
    const finished = progress.zone === ZONES.length - 1;
    progress.zone = finished ? 0 : progress.zone + 1;
    progress.cleared = false;
    progress.bossDefeated = false;
    const { world } = ZONES[progress.zone];
    if (world !== scene.zone.world)
    {
        progress.unlockedWorld = Math.max(progress.unlockedWorld, WORLDS.indexOf(world));
        progress.character = world.character;
        scene.registry.set('selectedCharacter', world.character);
    }
    saveProgression(progress);
    if (finished)
    {
        scene.scene.start('GameOver', { victory: true });
    }
    else
    {
        scene.scene.restart();
    }
}
