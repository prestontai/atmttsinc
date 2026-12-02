// CHAPTER 8 (Parallel): Ars Nouveau, Occultism & EvilCraft (Zero-FE Magic)
ATM.registerChapter({
  id: 'ch8',
  name: 'Arcane & Dark Magic',
  primaryMod: 'Ars Nouveau',
  reqUpgrade: 'sandbox_unlock',
  resources: [
    { id: 'source', name: 'Arcane Source', icon: '💜', key: true, mod: 'Ars Nouveau' },
    { id: 'source_gem', name: 'Source Gems', icon: '💎', mod: 'Ars Nouveau' },
    { id: 'spirit_attuned_gem', name: 'Spirit Attuned Gems', icon: '🕯️', mod: 'Occultism' },
    { id: 'iesnium', name: 'Iesnium Ingots', icon: '🩵', key: true, mod: 'Occultism' },
    { id: 'evil_blood', name: 'EvilCraft Blood (mB)', icon: '🩸', type: 'fluid', mod: 'EvilCraft' }
  ],
  machines: [
    { id: 'ars_sourcelink', icon: '💜', name: 'Ars Agronomic Source Link', mod: 'Ars Nouveau', desc: 'Zero-FE magic! Converts Saplings & Water into Arcane Source.', baseCost: { gold: 45, lapis: 80, wood: 160, energized_steel: 16 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, consumes: { sapling: 1.5, water: 120 }, produces: { source: 1.6 } },
    { id: 'ars_imbuement', icon: '💎', name: 'Ars Imbuement Chamber', mod: 'Ars Nouveau', desc: 'Imbues Lapis, Quartz & Arcane Source into Source Gems (0 FE).', baseCost: { source: 140, gold: 50, diamond: 16 }, costScale: 1.34, req: { discovered: ['source'] }, consumes: { lapis: 0.8, quartz: 0.4, source: 2.2 }, produces: { source_gem: 0.22 } },
    { id: 'evil_extractor', icon: '🩸', name: 'EvilCraft Blood Infuser', mod: 'EvilCraft', desc: 'Extracts Blood from Rotten Flesh, Mob Essence & Source for dark rituals (0 FE).', baseCost: { source_gem: 35, rotten_flesh: 160, obsidian: 40 }, costScale: 1.34, req: { discovered: ['source_gem'] }, consumes: { rotten_flesh: 2.0, mob_essence: 1.2, source: 1.0 }, produces: { evil_blood: 90 } },
    { id: 'occult_miner', icon: '🕯️', name: 'Occultism Dimensional Mineshaft', mod: 'Occultism', isOccultMiner: true, desc: 'Zero-FE Demon Miner sustained by Arcane Source & Blood. Watch durability in 🎛️ Systems.', baseCost: { source_gem: 60, obsidian: 80, gold: 80, evil_blood: 15000 }, costScale: 1.42, req: { upgrades: ['occult_ritual_tech'] }, consumes: { source: 2.5, evil_blood: 120 }, produces: { iesnium: 0.03, spirit_attuned_gem: 0.08, diamond: 0.2 } }
  ],
  upgrades: [
    { id: 'occult_ritual_tech', icon: '🕯️', name: 'Occultism Spirit Summoning Ritual', mod: 'Occultism', desc: 'Draws a Golden Chalk pentacle to unlock Occultism Dimensional Mineshafts.', cost: { source_gem: 80, evil_blood: 25000, obsidian: 60, ender_pearl: 40 }, req: { discovered: ['source_gem', 'evil_blood'] } },
    { id: 'ars_source_qol', icon: '✨', name: 'Ars Spell Turret Acceleration (QoL)', mod: 'Ars Nouveau', desc: 'Generates Time-in-a-Bottle charge passively and boosts all machines by +12%!', cost: { source_gem: 120, source: 600, gold: 120 }, req: { discovered: ['source_gem'] }, multipliers: { all_machines: 1.12 } },
    { id: 'eternal_stella', icon: '🌟', name: 'Eternal Stella (Unbreakable Demon Miner)', mod: 'Occultism', desc: 'Makes Occultism Dimensional Miners permanently unbreakable (100% uptime offline).', cost: { iesnium: 110, spirit_attuned_gem: 160, ferricore: 55, evil_blood: 90000, nether_star: 10 }, req: { upgrades: ['occult_ritual_tech'] } }
  ],
  quests: [
    { id: 'q8_1', title: '8.1 Zero-FE Arcane Source', mod: 'Ars Nouveau', desc: 'Build 1 Agronomic Source Link and 1 Imbuement Chamber. Reward: +20 Source Gems.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ars_sourcelink: 1, ars_imbuement: 1 }, reward: { source_gem: 20 } },
    { id: 'q8_2', title: '8.2 Eternal Demon Mining', mod: 'Occultism', desc: 'Unlock Occultism Spirit Rituals and craft the Eternal Stella. Reward: +20 Iesnium Ingots.', req: { quests: ['q8_1'] }, checkUpgrades: ['eternal_stella'], reward: { iesnium: 20 } }
  ]
});