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
    { id: 'ars_sourcelink', icon: '💜', name: 'Ars Agronomic Source Link', mod: 'Ars Nouveau', desc: 'Zero-FE magic! Converts Saplings & Water into Arcane Source.', baseCost: { gold: 24, lapis: 40, wood: 80 }, costScale: 1.18, req: { upgrades: ['sandbox_unlock'] }, consumes: { sapling: 1.0 }, produces: { source: 2.5 } },
    { id: 'ars_imbuement', icon: '💎', name: 'Ars Imbuement Chamber', mod: 'Ars Nouveau', desc: 'Imbues Lapis & Arcane Source into Source Gems (0 FE).', baseCost: { gold: 30, source: 60 }, costScale: 1.19, req: { upgrades: ['sandbox_unlock'] }, consumes: { lapis: 0.6, source: 1.5 }, produces: { source_gem: 0.5 } },
    { id: 'occult_miner', icon: '🕯️', name: 'Occultism Dimensional Mineshaft', mod: 'Occultism', isOccultMiner: true, desc: 'Zero-FE Demon Miner harvesting Iesnium, Diamonds & Spirit Gems. Watch durability in 🎛️ Systems.', baseCost: { obsidian: 35, gold: 40, source_gem: 20 }, costScale: 1.32, req: { upgrades: ['sandbox_unlock'] }, produces: { iesnium: 0.045, spirit_attuned_gem: 0.12, diamond: 0.3 } },
    { id: 'evil_extractor', icon: '🩸', name: 'EvilCraft Blood Infuser', mod: 'EvilCraft', desc: 'Extracts Blood from Rotten Flesh & Mob Essence for dark alchemy (0 FE).', baseCost: { rotten_flesh: 80, obsidian: 20, redstone: 40 }, costScale: 1.19, req: { upgrades: ['sandbox_unlock'] }, consumes: { rotten_flesh: 1.2, mob_essence: 0.8 }, produces: { evil_blood: 300 } }
  ],
  upgrades: [
    { id: 'ars_source_qol', icon: '✨', name: 'Ars Spell Turret Acceleration (QoL)', mod: 'Ars Nouveau', desc: 'Generates Time-in-a-Bottle charge passively and boosts all machines by +15%!', cost: { source_gem: 60, source: 300, gold: 80 }, req: { upgrades: ['sandbox_unlock'] }, multipliers: { all_machines: 1.15 } },
    { id: 'eternal_stella', icon: '🌟', name: 'Eternal Stella (Unbreakable Demon Miner)', mod: 'Occultism', desc: 'Makes Occultism Dimensional Miners permanently unbreakable (100% uptime offline).', cost: { iesnium: 90, spirit_attuned_gem: 120, ferricore: 40, evil_blood: 35000, nether_star: 8 }, req: { upgrades: ['sandbox_unlock'] } }
  ],
  quests: [
    { id: 'q8_1', title: '8.1 Zero-FE Arcane Source', mod: 'Ars Nouveau', desc: 'Build 1 Agronomic Source Link and 1 Imbuement Chamber. Reward: +20 Source Gems.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ars_sourcelink: 1, ars_imbuement: 1 }, reward: { source_gem: 20 } },
    { id: 'q8_2', title: '8.2 Eternal Demon Mining', mod: 'Occultism', desc: 'Craft the Eternal Stella so your Occultism Dimensional Miner never breaks. Reward: +20 Iesnium Ingots.', req: { quests: ['q8_1'] }, checkUpgrades: ['eternal_stella'], reward: { iesnium: 20 } }
  ]
});