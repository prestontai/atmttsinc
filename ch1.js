// CHAPTER 1: Void & Ex Deorum + GeOres + Functional Storage
ATM.registerChapter({
  id: 'ch1',
  name: 'Void & Ex Deorum',
  primaryMod: 'Ex Deorum',
  resources: [
    { id: 'wood', name: 'Oak Logs', icon: '🪵', alwaysShow: true, key: true, mod: 'Ex Deorum' },
    { id: 'sapling', name: 'Saplings', icon: '🌱', mod: 'Ex Deorum' },
    { id: 'string', name: 'String', icon: '🧵', mod: 'Ex Deorum' },
    { id: 'dirt', name: 'Dirt', icon: '🟫', mod: 'Ex Deorum' },
    { id: 'pebble', name: 'Pebbles', icon: '🪨', mod: 'Ex Deorum' },
    { id: 'cobble', name: 'Cobblestone', icon: '🧱', key: true, mod: 'Ex Deorum' },
    { id: 'gravel', name: 'Gravel', icon: '⬜', mod: 'Ex Deorum' },
    { id: 'sand', name: 'Sand', icon: '🟨', mod: 'Ex Deorum' },
    { id: 'dust', name: 'Dust', icon: '💨', mod: 'Ex Deorum' },
    { id: 'flint', name: 'Flint', icon: '🔪', mod: 'Ex Deorum' },
    { id: 'coal', name: 'Coal', icon: '⚫', mod: 'Ex Deorum' },
    { id: 'iron_piece', name: 'Iron Pieces', icon: '⚙️', mod: 'Ex Deorum' },
    { id: 'iron', name: 'Iron Ingot', icon: '🪙', key: true, mod: 'Ex Deorum' },
    { id: 'gold', name: 'Gold Ingot', icon: '🥇', mod: 'Ex Deorum' },
    { id: 'redstone', name: 'Redstone', icon: '🔴', key: true, mod: 'Ex Deorum' },
    { id: 'lapis', name: 'Lapis Lazuli', icon: '🔵', mod: 'Ex Deorum' },
    { id: 'diamond', name: 'Diamond', icon: '💎', key: true, mod: 'Ex Deorum' },
    { id: 'quartz', name: 'Nether Quartz', icon: '🤍', mod: 'Ex Deorum' },
    { id: 'water', name: 'Water (mB)', icon: '💧', type: 'fluid', mod: 'Ex Deorum' },
    { id: 'clay', name: 'Clay', icon: '🏺', mod: 'Ex Deorum' },
    { id: 'lava', name: 'Lava (mB)', icon: '🌋', type: 'fluid', key: true, mod: 'Ex Deorum' },
    { id: 'obsidian', name: 'Obsidian', icon: '🟪', mod: 'Ex Deorum' },
    { id: 'geore_shard', name: 'GeOre Shards', icon: '🔮', mod: 'GeOres' }
  ],

  actions: [
    { id: 'chop_tree', icon: '🪵', name: 'Twerk & Chop Void Tree', mod: 'Ex Deorum', desc: 'Crouch-grow your island sapling for Oak Logs and Saplings.', btnText: 'Chop Tree (+2 Logs, +1 Sapling)', produces: { wood: 2, sapling: 1 } },
    { id: 'crook_leaves', icon: '🪝', name: 'Crook Leaves', mod: 'Ex Deorum', desc: 'Harvest String and extra Saplings with a Wooden Crook.', btnText: 'Crook (+2 String, +1 Sapling)', req: { upgrades: ['wood_crook'] }, produces: { string: 2, sapling: 1 } },
    { id: 'compost_dirt', icon: '🪣', name: 'Compost in Oak Barrel', mod: 'Ex Deorum', desc: 'Compost 4 Saplings into 1 Dirt.', btnText: 'Compost (4 Saplings → 1 Dirt)', cost: { sapling: 4 }, req: { discovered: ['sapling'] }, produces: { dirt: 1 } },
    { id: 'sieve_dirt', icon: '🪨', name: 'Sieve Dirt → Pebbles', mod: 'Ex Deorum', desc: 'Sift Dirt through your Wooden Sieve.', btnText: 'Sieve Dirt (1 Dirt → 4 Pebbles)', cost: { dirt: 1 }, req: { upgrades: ['wood_sieve'] }, produces: { pebble: 4 } },
    { id: 'craft_cobble', icon: '🧱', name: 'Compact Cobblestone', mod: 'Ex Deorum', desc: 'Combine 4 Pebbles into 1 Cobblestone.', btnText: 'Craft Cobble (4 Pebbles → 1 Cobble)', cost: { pebble: 4 }, req: { discovered: ['pebble'] }, produces: { cobble: 1 } },
    { id: 'hammer_gravel', icon: '🔨', name: 'Hammer Cobble → Gravel', mod: 'Ex Deorum', desc: 'Crush Cobblestone with an Ex Deorum Hammer.', btnText: 'Hammer (2 Cobble → 2 Gravel)', cost: { cobble: 2 }, req: { discovered: ['cobble'] }, produces: { gravel: 2 } },
    { id: 'sieve_gravel', icon: '⛏️', name: 'Sieve Gravel', mod: 'Ex Deorum', desc: 'Extract Flint, Coal, Iron Pieces, and rare Lapis/Diamonds.', btnText: 'Sieve Gravel (2 Gravel)', tag: 'sieve_gravel', cost: { gravel: 2 }, req: { upgrades: ['string_mesh'] }, produces: { flint: { amount: 1, chance: 0.6 }, coal: { amount: 1, chance: 0.45 }, iron_piece: { amount: 1, chance: 0.55 }, lapis: { amount: 1, chance: 0.15 } } },
    { id: 'smelt_iron', icon: '🔥', name: 'Smelt Iron Ingot', mod: 'Ex Deorum', desc: 'Smelt 4 Iron Pieces + 1 Coal into 1 Iron Ingot.', btnText: 'Smelt (4 Pieces + 1 Coal → 1 Iron)', cost: { iron_piece: 4, coal: 1 }, req: { discovered: ['iron_piece'] }, produces: { iron: 1 } },
    { id: 'mix_clay', icon: '🏺', name: 'Barrel Clay Mixing', mod: 'Ex Deorum', desc: 'Drop 2 Dust into 500 mB Water to form Clay for Crucibles.', btnText: 'Mix Clay (2 Dust + 500mB Water → 2 Clay)', cost: { dust: 2, water: 500 }, req: { discovered: ['water', 'dust'] }, produces: { clay: 2 } },
    { id: 'cast_obsidian', icon: '🟪', name: 'Barrel Obsidian Casting', mod: 'Ex Deorum', desc: 'Pour Water over 1,000 mB Lava in a Stone Barrel.', btnText: 'Cast Obsidian (1000mB Lava + 500mB Water)', cost: { lava: 1000, water: 500 }, req: { discovered: ['lava', 'water'] }, produces: { obsidian: 1 } }
  ],

  machines: [
    { id: 'oak_chest', icon: '📦', name: 'Functional Storage Drawer (1x1)', mod: 'Functional Storage', desc: 'Expands all item storage caps by +128.', baseCost: { wood: 16 }, costScale: 1.16, req: { discovered: ['wood'] }, itemCapBonus: 128 },
    { id: 'fluid_tank', icon: '🛢️', name: 'Porcelain Fluid Tank', mod: 'Ex Deorum', desc: 'Expands fluid storage cap by +8,000 mB.', baseCost: { clay: 12, iron: 4 }, costScale: 1.18, req: { discovered: ['clay'] }, fluidCapBonus: 8000 },
    { id: 'bonsai_pot', icon: '🪴', name: 'Hoppered Botany Pot', mod: 'Botany Pots', desc: 'Passively grows Oak Logs, Saplings, and Dirt mulch.', baseCost: { wood: 16, dirt: 3 }, costScale: 1.17, req: { discovered: ['dirt'] }, produces: { wood: 0.55, sapling: 0.4, dirt: 0.1 } },
    { id: 'cobble_gen', icon: '🧱', name: 'Cobble Generator', mod: 'CobbleForDays', desc: 'Zero-fuel passive Cobblestone generator.', baseCost: { wood: 24, cobble: 10 }, costScale: 1.17, req: { discovered: ['cobble'] }, produces: { cobble: 0.8 } },
    { id: 'rain_barrel', icon: '🌧️', name: 'Oak Rainwater Barrel', mod: 'Ex Deorum', desc: 'Collects skyblock rainwater passively.', baseCost: { wood: 20, string: 8 }, costScale: 1.16, req: { upgrades: ['wood_sieve'] }, produces: { water: 150 } },
    { id: 'auto_hammer_gravel', icon: '🔨', name: 'Mechanical Hammer (Gravel)', mod: 'Ex Deorum', desc: 'Crushes Cobblestone into Gravel.', baseCost: { cobble: 30, iron: 4 }, costScale: 1.18, req: { discovered: ['iron'] }, consumes: { cobble: 0.8 }, produces: { gravel: 0.8 } },
    { id: 'auto_hammer_dust', icon: '💨', name: 'Mechanical Pulverizer (Sand & Dust)', mod: 'Ex Deorum', desc: 'Crushes Gravel into Sand and fine Dust.', baseCost: { cobble: 40, iron: 8 }, costScale: 1.18, req: { upgrades: ['flint_mesh'] }, consumes: { gravel: 0.8 }, produces: { sand: 0.4, dust: 0.5 } },
    { id: 'auto_sieve_gravel', icon: '⚙️', name: 'Waterwheel Sieve (Gravel)', mod: 'Ex Deorum', isSieve: true, outputTag: 'sieve_gravel', desc: 'Sieves Gravel for Flint, Coal, Iron Pieces, Gold, and Diamonds.', baseCost: { wood: 40, iron: 6, flint: 10 }, costScale: 1.19, req: { upgrades: ['flint_mesh'] }, consumes: { gravel: 0.8 }, produces: { flint: 0.35, coal: 0.3, iron_piece: 0.5, gold: 0.12, lapis: 0.15, diamond: 0.04 } },
    { id: 'auto_sieve_dust', icon: '🔴', name: 'Waterwheel Sieve (Dust & Sand)', mod: 'Ex Deorum', isSieve: true, outputTag: 'sieve_dust', desc: 'Sieves Dust for Redstone and Quartz.', baseCost: { iron: 14, flint: 16 }, costScale: 1.19, req: { upgrades: ['iron_mesh'] }, consumes: { dust: 0.6 }, produces: { redstone: 0.4, quartz: 0.2 } },
    { id: 'auto_furnace', icon: '🔥', name: 'Iron Furnace', mod: 'Iron Furnaces', desc: 'Smelts Iron Pieces + Coal into Iron Ingots.', baseCost: { cobble: 45, iron: 8, coal: 16 }, costScale: 1.18, req: { upgrades: ['flint_mesh'] }, consumes: { iron_piece: 1.0, coal: 0.25 }, produces: { iron: 0.3 } },
    { id: 'clay_mixer', icon: '🏺', name: 'Auto Barrel Clay Mixer', mod: 'Ex Deorum', desc: 'Automates Clay by mixing Dust and Water in an Oak Barrel.', baseCost: { wood: 30, iron: 6, clay: 8 }, costScale: 1.18, req: { discovered: ['clay'] }, consumes: { dust: 0.6, water: 150 }, produces: { clay: 0.6 } },
    { id: 'crucible', icon: '🌋', name: 'Fired Porcelain Crucible', mod: 'Ex Deorum', desc: 'Melts Cobblestone into Lava over a heat source.', baseCost: { clay: 24, iron: 10, coal: 20 }, costScale: 1.20, req: { discovered: ['clay'] }, consumes: { cobble: 0.5 }, produces: { lava: 125 } },
    { id: 'geore_bud', icon: '🔮', name: 'Budding GeOre Cluster', mod: 'GeOres', desc: 'ATM10 Sky alternative to sieving! Grows crystal GeOre Shards slowly using Water.', baseCost: { iron: 16, lapis: 14, quartz: 10 }, costScale: 1.20, req: { upgrades: ['geore_unlock'] }, consumes: { water: 80 }, produces: { geore_shard: 0.35, iron: 0.18, gold: 0.1, diamond: 0.05 } }
  ],

  upgrades: [
    { id: 'wood_crook', icon: '🪝', name: 'Wooden Crook', mod: 'Ex Deorum', desc: 'Unlocks Crooking Leaves for String.', cost: { wood: 8 } },
    { id: 'wood_sieve', icon: '🧺', name: 'Ex Deorum Wooden Sieve', mod: 'Ex Deorum', desc: 'Unlocks sieving Dirt for Pebbles & Rainwater Barrels.', cost: { wood: 14, string: 6 }, req: { upgrades: ['wood_crook'] } },
    { id: 'string_mesh', icon: '🕸️', name: 'String Mesh', mod: 'Ex Deorum', desc: 'Unlocks sieving Gravel for Flint, Coal, and Iron Pieces.', cost: { string: 16 }, req: { upgrades: ['wood_sieve'] } },
    { id: 'flint_mesh', icon: '🔪', name: 'Flint Mesh', mod: 'Ex Deorum', desc: '1.8x Gravel sieve yields & unlocks Mesh Enchanter in 🎛️ Systems.', cost: { flint: 12, wood: 30 }, req: { upgrades: ['string_mesh'] }, multipliers: { sieve_gravel: 1.8 } },
    { id: 'drawer_void', icon: '🗑️', name: 'Drawer Copper & Void Upgrade', mod: 'Functional Storage', desc: 'Doubles item storage cap (2x) and enables smart byproduct voiding.', cost: { wood: 60, iron: 12 }, req: { upgrades: ['flint_mesh'] }, multipliers: { item_cap: 2 } },
    { id: 'iron_mesh', icon: '⛓️', name: 'Iron Mesh', mod: 'Ex Deorum', desc: '1.6x Gravel yields & unlocks Dust Sieving (Redstone & Quartz).', cost: { iron: 20, flint: 24 }, req: { upgrades: ['flint_mesh'] }, multipliers: { sieve_gravel: 1.6 } },
    { id: 'geore_unlock', icon: '🔮', name: 'GeOres Crystal Cultivation', mod: 'GeOres', desc: 'Unlocks Budding GeOre Clusters—an alternative crystal-based ore path to sieving.', cost: { iron: 24, lapis: 16, redstone: 20 }, req: { upgrades: ['iron_mesh'] } },
    { id: 'create_unlock', icon: '⚙️', name: 'Chapter 2 Unlock: Andesite Alloy & Kinetics', mod: 'Create', desc: 'Opens Chapter 2 (Create SU/RPM Kinetics + Mob Grinding Utils + Gateways).', cost: { iron: 45, redstone: 35, lava: 6000 }, req: { upgrades: ['iron_mesh'] } }
  ],

  quests: [
    { id: 'q1_1', title: '1.1 Void Beginnings', mod: 'Ex Deorum', desc: 'Chop 10 Oak Logs. Reward: +8 Logs, +4 Saplings.', checkRes: { wood: 10 }, reward: { wood: 8, sapling: 4 } },
    { id: 'q1_2', title: '1.2 String & Sieve', mod: 'Ex Deorum', desc: 'Craft the Wooden Sieve. Reward: +4 Dirt, +10 String.', req: { quests: ['q1_1'] }, checkUpgrades: ['wood_sieve'], reward: { dirt: 4, string: 10 } },
    { id: 'q1_3', title: '1.3 Passive Cobble', mod: 'CobbleForDays', desc: 'Build 1 Cobble Generator. Reward: +20 Cobble.', req: { quests: ['q1_2'] }, checkMachines: { cobble_gen: 1 }, reward: { cobble: 20 } },
    { id: 'q1_4', title: '1.4 Alternative Ores: GeOres', mod: 'GeOres', desc: 'Unlock GeOres Crystal Cultivation & build 1 Budding GeOre Cluster. Reward: +6 Diamonds.', req: { quests: ['q1_3'] }, checkMachines: { geore_bud: 1 }, reward: { diamond: 6 } },
    { id: 'q1_5', title: '1.5 Enter the Kinetic Age', mod: 'Create', desc: 'Unlock Andesite Alloy & Kinetics in ✨ Tech to open Chapter 2. Reward: +30 Iron, +20 Redstone.', req: { quests: ['q1_3'] }, checkUpgrades: ['create_unlock'], reward: { iron: 30, redstone: 20 } }
  ]
});