import { WORLDS, ZONES } from './worlds.js';

export const PROGRESSION_STORAGE_KEY = 'power-platforme-dead-progress';
export const EXPERIENCE_PER_DEFEAT = 50;
export const EXPERIENCE_PER_BOSS = 100;
export const XP_THRESHOLDS = [100, 250, 450, 700];
export const HEALTH_POTION_RESTORE = 40;
export const POWER_POTION_RESTORE = 50;
export const MAX_POTION_STOCK = 9;
export const ZONE_COINS = 10;
export const POTION_PRICE = 40;

export function getDefaultProgression ()
{
    return {
        zone: 0,
        cleared: false,
        bossDefeated: false,
        character: null,
        level: 1,
        experience: 0,
        coins: 0,
        unlockedWorld: 0,
        playerHealth: 100,
        powerPoints: 100,
        healthPotions: 2,
        powerPotions: 1
    };
}

export function getMaxHealth (level)
{
    return 100 + Math.max(0, level - 1) * 20;
}

export function getMaxPowerPoints (level)
{
    return 100 + Math.max(0, level - 1) * 10;
}

export function loadProgression ()
{
    const fallback = getDefaultProgression();

    try
    {
        const parsed = JSON.parse(localStorage.getItem(PROGRESSION_STORAGE_KEY));
        if (!parsed || typeof parsed !== 'object')
        {
            return fallback;
        }

        return normalizeProgression({ ...fallback, ...parsed });
    }
    catch (error)
    {
        console.error('Lecture de la sauvegarde impossible.', error);
        return fallback;
    }
}

export function saveProgression (progression)
{
    try
    {
        localStorage.setItem(PROGRESSION_STORAGE_KEY, JSON.stringify(normalizeProgression(progression)));
    }
    catch (error)
    {
        console.error('Sauvegarde locale impossible.', error);
    }
}

export function addExperience (progression, amount)
{
    progression.experience += amount;
    const levelsGained = [];

    while (progression.level <= XP_THRESHOLDS.length &&
        progression.experience >= XP_THRESHOLDS[progression.level - 1])
    {
        progression.level += 1;
        levelsGained.push(progression.level);
        progression.healthPotions = Math.min(MAX_POTION_STOCK, progression.healthPotions + 1);
        progression.powerPotions = Math.min(MAX_POTION_STOCK, progression.powerPotions + 1);
    }

    const maxHealth = getMaxHealth(progression.level);
    const maxPower = getMaxPowerPoints(progression.level);
    progression.playerHealth = Math.min(maxHealth, progression.playerHealth + levelsGained.length * 20);
    progression.powerPoints = Math.min(maxPower, progression.powerPoints + levelsGained.length * 10);
    return levelsGained;
}

export function buyPotion (progression, stock)
{
    if (stock !== 'healthPotions' && stock !== 'powerPotions')
    {
        throw new Error(`Potion inconnue : ${stock}`);
    }
    if (progression[stock] >= MAX_POTION_STOCK)
    {
        return 'Ton sac est plein pour cette potion !';
    }
    if (progression.coins < POTION_PRICE)
    {
        return `Il te manque ${POTION_PRICE - progression.coins} pièces.`;
    }
    progression.coins -= POTION_PRICE;
    progression[stock]++;
    saveProgression(progression);
    return stock === 'healthPotions' ? 'Potion de vie ajoutée !' : 'Potion de pouvoir ajoutée !';
}

export function useHealthPotion (progression)
{
    if (progression.healthPotions <= 0)
    {
        return { used: false, reason: 'Aucune potion de vie' };
    }

    const maxHealth = getMaxHealth(progression.level);
    if (progression.playerHealth >= maxHealth)
    {
        return { used: false, reason: 'Vie déjà au maximum' };
    }

    progression.healthPotions -= 1;
    progression.playerHealth = Math.min(maxHealth, progression.playerHealth + HEALTH_POTION_RESTORE);
    return { used: true };
}

export function usePowerPotion (progression)
{
    if (progression.powerPotions <= 0)
    {
        return { used: false, reason: 'Aucune potion de pouvoir' };
    }

    const maxPower = getMaxPowerPoints(progression.level);
    if (progression.powerPoints >= maxPower)
    {
        return { used: false, reason: 'Pouvoir déjà au maximum' };
    }

    progression.powerPotions -= 1;
    progression.powerPoints = Math.min(maxPower, progression.powerPoints + POWER_POTION_RESTORE);
    return { used: true };
}

export function getNextExperienceThreshold (level)
{
    return XP_THRESHOLDS[level - 1] ?? null;
}

export function normalizeProgression (progression)
{
    const validZone = Number.isInteger(progression.zone) && !!ZONES[progression.zone];
    const level = clampInteger(progression.level, 1, XP_THRESHOLDS.length + 1);
    const maxHealth = getMaxHealth(level);
    const maxPower = getMaxPowerPoints(level);
    // Les anciennes sauvegardes n'ont pas unlockedWorld ; 1 000 XP signifie que le jeu a été terminé.
    const unlockedWorld = Math.max(
        clampInteger(progression.unlockedWorld, 0, WORLDS.length - 1),
        validZone ? WORLDS.indexOf(ZONES[progression.zone].world) : 0,
        progression.experience >= 1000 ? WORLDS.length - 1 : 0
    );
    return {
        unlockedWorld,
        zone: validZone ? progression.zone : 0,
        character: typeof progression.character === 'string' ? progression.character : null,
        cleared: validZone && progression.cleared === true,
        bossDefeated: validZone && ZONES[progression.zone].arena && progression.cleared === true &&
            progression.bossDefeated === true,
        level,
        experience: clampInteger(progression.experience, 0, Number.MAX_SAFE_INTEGER),
        coins: clampInteger(progression.coins, 0, Number.MAX_SAFE_INTEGER),
        playerHealth: clampInteger(progression.playerHealth, 0, maxHealth, maxHealth),
        powerPoints: Number.isFinite(progression.powerPoints)
            ? Math.min(maxPower, Math.max(0, progression.powerPoints)) : maxPower,
        healthPotions: clampInteger(progression.healthPotions, 0, MAX_POTION_STOCK),
        powerPotions: clampInteger(progression.powerPotions, 0, MAX_POTION_STOCK)
    };
}

function clampInteger (value, min, max, fallback = min)
{
    const number = Number(value);
    return Number.isFinite(number) ? Math.min(max, Math.max(min, Math.floor(number))) : fallback;
}
