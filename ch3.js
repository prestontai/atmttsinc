// CHAPTER 3: Powah FE Power Grid, Ex Machinis & High-Tech Basic Scaling
ATM.registerChapter({
  id: 'ch3',
  name: 'Flux & High-Tech Basics',
  primaryMod: 'Powah',
  reqUpgrade: 'flux_age_unlock',
  resources: [
    { id: 'dielectric_paste', name: 'Dielectric Paste', icon: '🖤', mod: 'Powah' },
    { id: 'energized_steel', name: 'Energized Steel', icon: '⚡', key: true, mod: 'Powah' },
    { id: 'blazing_crystal', name: 'Blazing Crystal', icon: '🔥', mod: 'Powah' },
    { id: 'niotic_crystal', name: 'Niotic Crystal', icon: '💠', key: true, mod: 'Powah' }
  ],

  actions: [
    { id: 'mix_dielectric', icon: '🖤', name: 'Mix Dielectric Paste', mod: 'Powah', desc: 'Combine Coal, Clay, and Lava into Powah Dielectric Paste.', btnText: 'Craft (4 Coal + 2 Clay + 250mB Lava → 4 Paste)', cost: { coal: 4, clay: 2, lava: 250 }, req: { upgrades: ['flux_age_unlock'] }, produces: { dielectric_paste: 4 } }
  ],

  machines: [
    // 3 Distinct Power Archetypes
    { id: 'powah_magmator', icon: '🌋', name: 'Powah Magmator (Hardened)', mod: 'Powah', desc: 'Burns Lava for high Forge Energy (+160 FE/s).', baseCost: { dielectric_paste: 16, iron: 30, redstone: 24 }, costScale: 1.18, req: { upgrades: ['flux_age_unlock'] }, consumes: { lava: 90 }, feGen: 160 },
    { id: 'powah_thermo', icon: '♨️', name: 'Powah Thermo Generator', mod: 'Powah', desc: 'Zero-fuel Lava-block + Water thermal power (+110 FE/s).', baseCost: { dielectric_paste: 20, energized_steel: 8, obsidian: 8 }, costScale: 1.19, req: { upgrades: ['powah_energizing'] }, consumes: { water: 40 }, feGen: 110 },
    { id: 'mek_wind_gen', icon: '💨', name: 'Mekanism Wind Generator', mod: 'Mekanism', desc: 'Clean skyblock wind power at Y=320 (+75 FE/s, zero inputs).', baseCost: { iron: 36, redstone: 30, brass: 12 }, costScale: 1.17, req: { upgrades: ['flux_age_unlock'] }, feGen: 75 },

    // High-Tech FE Upgrades for Early Basics (No redundant mid-tiers!)
    { id: 'elec_pump', icon: '🚿', name: 'Mekanism Electric Pump', mod: 'Mekanism', desc: 'FE-powered Water scaling (+2,500 mB/s). Replaces rows of Rain Barrels.', baseCost: { iron: 30, redstone: 25, energized_steel: 6 }, costScale: 1.19, req: { upgrades: ['powah_energizing'] }, feUse: 35, produces: { water: 2500 } },
    { id: 'igneous_extruder', icon: '🌋', name: 'Igneous Cobble Extruder', mod: 'Ex Machinis', desc: 'FE-powered Cobblestone & Obsidian fabricator (+12 Cobble/s, +0.6 Obsidian/s).', baseCost: { energized_steel: 10, obsidian: 8, lava: 2000 }, costScale: 1.20, req: { upgrades: ['powah_energizing'] }, feUse: 50, consumes: { water: 100 }, produces: { cobble: 12, obsidian: 0.6 } },
    { id: 'phyto_insolator', icon: '🌿', name: 'Phytogenic Bio-Insolator', mod: 'Industrial Foregoing', desc: 'FE-powered Wood, Saplings, and Dirt scaling (+8 Wood/s, +6 Saplings/s, +4 Dirt/s).', baseCost: { energized_steel: 12, bone: 40, water: 2000 }, costScale: 1.20, req: { upgrades: ['powah_energizing'] }, feUse: 60, consumes: { water: 150, bone: 0.4 }, produces: { wood: 8, sapling: 6, dirt: 4 } },

    // Ex Machinis & Powah Processing
    { id: 'dielectric_mixer', icon: '🖤', name: 'Dielectric Paste Mixer', mod: 'Powah', desc: 'Automates Powah Dielectric Paste from Coal, Clay, and Lava.', baseCost: { dielectric_paste: 16, iron: 24, clay: 20 }, costScale: 1.18, req: { upgrades: ['flux_age_unlock'] }, feUse: 25, consumes: { coal: 1.0, clay: 0.5, lava: 60 }, produces: { dielectric_paste: 1.0 } },
    { id: 'flux_sieve', icon: '⚡', name: 'Ex Machinis Flux Sieve', mod: 'Ex Machinis', isSieve: true, outputTag: 'sieve_gravel', desc: 'High-speed FE sieving of Gravel for all base metals & Diamonds.', baseCost: { dielectric_paste: 20, iron: 40, diamond: 6 }, costScale: 1.20, req: { upgrades: ['flux_age_unlock'] }, feUse: 65, consumes: { gravel: 4.0 }, produces: { iron: 2.2, gold: 0.8, coal: 1.2, diamond: 0.25, lapis: 0.7 } },
    { id: 'powah_orb', icon: '🔮', name: 'Powah Energizing Orb', mod: 'Powah', desc: 'Infuses Iron, Gold, Blaze Rods, and Diamonds into Energized Steel, Blazing & Niotic Crystals.', baseCost: { dielectric_paste: 24, quartz: 30, gold: 20 }, costScale: 1.21, req: { upgrades: ['powah_energizing'] }, feUse: 120, consumes: { iron: 0.8, gold: 0.4, blaze_rod: 0.15, diamond: 0.1 }, produces: { energized_steel: 0.3, blazing_crystal: 0.12, niotic_crystal: 0.05 } },
    { id: 'fluid_tank_niotic', icon: '🛢️', name: 'Black Hole Fluid Tank', mod: 'Industrial Foregoing', desc: 'Massive fluid capacity (+100,000 mB Fluid Cap).', baseCost: { niotic_crystal: 6, obsidian: 16, ender_pearl: 12 }, costScale: 1.20, req: { upgrades: ['powah_energizing'] }, fluidCapBonus: 100000 }
  ],

  upgrades: [
    { id: 'powah_energizing', icon: '⚡', name: 'Powah Energizing Rods', mod: 'Powah', desc: 'Unlocks the Energizing Orb, Thermo Generators, and FE-powered Basic Scaling machines.', cost: { dielectric_paste: 30, redstone: 60, gold: 24 }, req: { upgrades: ['flux_age_unlock'] } },
    { id: 'sandbox_unlock', icon: '🌌', name: 'Mid-Game Sandbox Core (Unlocks Ch. 4–7)', mod: 'Powah', desc: 'Unlocks all 5 parallel Act II chapters simultaneously: Ch. 4 (AE2/HNN), Ch. 5 (MA/Bees), Ch. 6 (IF/Pneumatic/JDT), Ch. 7 (Mekanism/Oritech), and Ch. 8 (Ars/Occultism/EvilCraft)!', cost: { energized_steel: 240, blazing_crystal: 90, niotic_crystal: 50, nether_star: 6 }, req: { upgrades: ['powah_energizing'] } }
  ],

  quests: [
    { id: 'q3_1', title: '3.1 First Forge Energy', mod: 'Powah', desc: 'Build a Magmator or Mekanism Wind Generator. Reward: +24 Dielectric Paste.', req: { quests: ['q2_4'] }, checkUpgrades: ['powah_energizing'], reward: { dielectric_paste: 24 } },
    { id: 'q3_2', title: '3.2 Scale Your Basics', mod: 'Ex Machinis', desc: 'Build an Igneous Cobble Extruder and Phytogenic Bio-Insolator so basics keep up with late game. Reward: +16 Energized Steel.', req: { quests: ['q3_1'] }, checkMachines: { igneous_extruder: 1, phyto_insolator: 1 }, reward: { energized_steel: 16 } },
    { id: 'q3_3', title: '3.3 Wither Gateway & Sandbox Core', mod: 'Gateways to Eternity', desc: 'Clear a Withered Ossuary Pearl in 🎛️ Systems and craft the Mid-Game Sandbox Core. Reward: +4 Nether Stars.', req: { quests: ['q3_2'] }, checkUpgrades: ['sandbox_unlock'], reward: { nether_star: 4 } }
  ]
});