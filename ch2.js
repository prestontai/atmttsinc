// CHAPTER 2: Create Kinetics, Mob Grinding Utils & Apothic Gateways
ATM.registerChapter({
  id: 'ch2',
  name: 'Kinetics & Mob Farms',
  primaryMod: 'Create',
  reqUpgrade: 'create_unlock',
  resources: [
    { id: 'andesite_alloy', name: 'Andesite Alloy', icon: '🔩', key: true, mod: 'Create' },
    { id: 'brass', name: 'Brass Ingot', icon: '🎺', mod: 'Create' },
    { id: 'rotten_flesh', name: 'Rotten Flesh', icon: '🥩', mod: 'Mob Grinding Utils' },
    { id: 'bone', name: 'Bones', icon: '🦴', mod: 'Mob Grinding Utils' },
    { id: 'gunpowder', name: 'Gunpowder', icon: '💣', mod: 'Mob Grinding Utils' },
    { id: 'ender_pearl', name: 'Ender Pearls', icon: '👁️', key: true, mod: 'Mob Grinding Utils' },
    { id: 'blaze_rod', name: 'Blaze Rods', icon: '🔥', key: true, mod: 'Gateways to Eternity' },
    { id: 'wither_skull', name: 'Wither Skulls', icon: '💀', mod: 'Mob Grinding Utils' },
    { id: 'mob_essence', name: 'Mob Essence', icon: '👻', mod: 'Mob Grinding Utils' },
    { id: 'liquid_xp', name: 'Liquid XP (mB)', icon: '🧪', type: 'fluid', mod: 'Mob Grinding Utils' },
    { id: 'nether_star', name: 'Nether Stars', icon: '⭐', key: true, mod: 'Gateways to Eternity' }
  ],

  actions: [
    { id: 'hand_andesite', icon: '🔩', name: 'Press Andesite Alloy', mod: 'Create', desc: 'Combine Cobblestone and Iron into Create Andesite Alloy.', btnText: 'Craft (2 Cobble + 1 Iron → 2 Alloy)', cost: { cobble: 2, iron: 1 }, req: { upgrades: ['create_unlock'] }, produces: { andesite_alloy: 2 } }
  ],

  machines: [
    { id: 'create_waterwheel', icon: '🎡', name: 'Large Waterwheel', mod: 'Create', desc: 'Generates +64 Stress Units (SU) with zero fuel.', baseCost: { wood: 35, andesite_alloy: 6 }, costScale: 1.16, req: { upgrades: ['create_unlock'] }, suGen: 64 },
    { id: 'create_windmill', icon: '🌬️', name: 'Windmill Bearing', mod: 'Create', desc: 'High-capacity kinetic generator (+256 SU).', baseCost: { wood: 80, string: 40, andesite_alloy: 18 }, costScale: 1.18, req: { upgrades: ['create_brass'] }, suGen: 256 },
    { id: 'create_mixer', icon: '🥣', name: 'Mechanical Mixer (Andesite & Brass)', mod: 'Create', desc: 'Blends Cobble, Iron, and Gold into Andesite Alloy & Brass (16 SU).', baseCost: { andesite_alloy: 12, iron: 16 }, costScale: 1.18, req: { upgrades: ['create_unlock'] }, suUse: 16, consumes: { cobble: 1.2, iron: 0.4, gold: 0.15 }, produces: { andesite_alloy: 1.0, brass: 0.25 } },
    { id: 'create_washer', icon: '🌊', name: 'Bulk Washing Fan (0-FE Ore Line)', mod: 'Create', desc: 'Washes Gravel with Water for pure Iron, Gold, and Flint—zero FE required (24 SU).', baseCost: { andesite_alloy: 16, iron: 20 }, costScale: 1.19, req: { upgrades: ['create_unlock'] }, suUse: 24, consumes: { gravel: 1.5, water: 120 }, produces: { iron: 0.75, gold: 0.25, flint: 0.4 } },
    { id: 'create_crusher', icon: '⚙️', name: 'Crushing Wheels (GeOre & Obsidian)', mod: 'Create', desc: 'Pulverizes GeOre Shards & Cobble into high-yield Diamonds, Redstone, and Obsidian dust (48 SU).', baseCost: { andesite_alloy: 30, brass: 16, diamond: 6 }, costScale: 1.20, req: { upgrades: ['create_brass'] }, suUse: 48, consumes: { geore_shard: 0.6, cobble: 2.0 }, produces: { diamond: 0.22, redstone: 0.9, quartz: 0.5, obsidian: 0.2 } },
    { id: 'drawer_iron_bank', icon: '🗄️', name: 'Storage Controller & Drawer Wall', mod: 'Functional Storage', desc: 'Major storage expansion (+1,024 Item Cap per bank).', baseCost: { wood: 80, iron: 24, brass: 8 }, costScale: 1.18, req: { upgrades: ['create_brass'] }, itemCapBonus: 1024 }
  ],

  upgrades: [
    { id: 'mob_farm_unlock', icon: '💀', name: 'Dark-Room Mob Spawner', mod: 'Mob Grinding Utils', desc: 'Unlocks the interactive Dark-Room Mob Farm & Apothic Gateways in 🎛️ Systems!', cost: { cobble: 90, wood: 60, iron: 20, redstone: 16 }, req: { upgrades: ['create_unlock'] } },
    { id: 'xp_hopper_tech', icon: '🧪', name: 'XP Absorption Hopper Tech', mod: 'Mob Grinding Utils', desc: 'Unlocks the XP Absorption Hopper in the Mob Farm (🎛️ Systems) to collect Liquid XP for Enchanting & Hephaestus Forge.', cost: { iron: 24, ender_pearl: 4, obsidian: 4 }, req: { upgrades: ['mob_farm_unlock'] } },
    { id: 'apoth_enchant', icon: '📖', name: 'Apotheosis Enchanting Table', mod: 'Mob Grinding Utils', desc: 'Spends Liquid XP & Lapis to enchant your tools & machines (+25% all machine speed).', cost: { liquid_xp: 2500, lapis: 60, diamond: 8, obsidian: 12 }, req: { upgrades: ['xp_hopper_tech'] }, multipliers: { all_machines: 1.25 } },
    { id: 'create_brass', icon: '🎺', name: 'Blaze Burner & Brass Age', mod: 'Create', desc: 'Unlocks Windmills, Crushing Wheels, and Storage Controller Walls.', cost: { andesite_alloy: 35, blaze_rod: 6, gold: 20 }, req: { upgrades: ['mob_farm_unlock'] } },
    { id: 'flux_age_unlock', icon: '⚡', name: 'Chapter 3 Unlock: Dielectric Paste & FE Grid', mod: 'Powah', desc: 'Opens Chapter 3 (Powah FE Power, Ex Machinis Flux Automation, & Thermal Scaling).', cost: { brass: 25, redstone: 80, ender_pearl: 10, blaze_rod: 12 }, req: { upgrades: ['create_brass'] } }
  ],

  quests: [
    { id: 'q2_1', title: '2.1 Rotational Power', mod: 'Create', desc: 'Build 2 Large Waterwheels and 1 Bulk Washing Fan. Reward: +24 Andesite Alloy.', req: { quests: ['q1_5'] }, checkMachines: { create_waterwheel: 2, create_washer: 1 }, reward: { andesite_alloy: 24 } },
    { id: 'q2_2', title: '2.2 Build a Mob Farm', mod: 'Mob Grinding Utils', desc: 'Unlock the Dark-Room Mob Spawner in ✨ Tech and visit 🎛️ Systems. Reward: +20 Bones, +20 Rotten Flesh.', req: { quests: ['q1_5'] }, checkUpgrades: ['mob_farm_unlock'], reward: { bone: 20, rotten_flesh: 20 } },
    { id: 'q2_3', title: '2.3 First Apothic Gateway', mod: 'Gateways to Eternity', desc: 'Clear 1 Blaze Trial Pearl in 🎛️ Systems to earn Blaze Rods. Reward: +10 Blaze Rods, +8 Gold.', req: { quests: ['q2_2'] }, checkGateway: 'blaze', reward: { blaze_rod: 10, gold: 8 } },
    { id: 'q2_4', title: '2.4 Enter the Flux Age', mod: 'Powah', desc: 'Unlock Dielectric Paste & FE Grid to open Chapter 3. Reward: +50 Redstone, +12 Diamonds.', req: { quests: ['q2_3'] }, checkUpgrades: ['flux_age_unlock'], reward: { redstone: 50, diamond: 12 } }
  ]
});