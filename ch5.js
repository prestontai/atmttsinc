// CHAPTER 5 (Parallel): Mystical Agriculture (Trimmed) & Productive Bees (Rebalanced)
ATM.registerChapter({
  id: 'ch5',
  name: 'Mystical Ag & Productive Bees',
  primaryMod: 'Productive Bees',
  reqUpgrade: 'sandbox_unlock',
  resources: [
    { id: 'inferium', name: 'Inferium Essence', icon: '🟢', mod: 'Mystical Agriculture' },
    { id: 'supremium', name: 'Supremium Essence', icon: '🔴', mod: 'Mystical Agriculture' },
    { id: 'insanium', name: 'Insanium Essence', icon: '🟣', key: true, mod: 'Mystical Agriculture' },
    { id: 'honeycomb', name: 'Resource Honeycombs', icon: '🍯', mod: 'Productive Bees' },
    { id: 'draconic_dust', name: 'Draconic Dust', icon: '🐉', key: true, mod: 'Productive Bees' },
    { id: 'netherite', name: 'Netherite Ingot', icon: '🖤', key: true, mod: 'Productive Bees' }
  ],
  machines: [
    { id: 'ma_farmland', icon: '🌾', name: 'Mystical Agriculture Essence Farm', mod: 'Mystical Agriculture', desc: 'Grows bulk Inferium Essence and base resources using Water & Bone Meal.', baseCost: { dirt: 120, bone: 80, energized_steel: 24 }, costScale: 1.28, req: { upgrades: ['sandbox_unlock'] }, consumes: { water: 250, bone: 0.4 }, produces: { inferium: 1.2, coal: 1.5, redstone: 1.2 } },
    { id: 'ma_infuser', icon: '💎', name: 'Master Infusion Altar', mod: 'Mystical Agriculture', desc: 'Compresses Inferium through Prudentium/Tertium/Imperium into Supremium & Insanium Essence.', baseCost: { inferium: 300, energized_steel: 30, diamond: 24 }, costScale: 1.36, req: { upgrades: ['ma_lilypads'] }, feUse: 180, consumes: { inferium: 5.0 }, produces: { supremium: 0.05, insanium: 0.006 } },
    { id: 'bee_sim_hive', icon: '🐝', name: 'Advanced Simulation Beehive', mod: 'Productive Bees', isBee: true, desc: 'Simulates resource bees using FE, Saplings & Water. Boosted by Gene Splicing in 🎛️ Systems.', baseCost: { wood: 160, iron: 60, blazing_crystal: 16, niotic_crystal: 4 }, costScale: 1.35, req: { upgrades: ['sandbox_unlock'] }, feUse: 80, consumes: { sapling: 0.8, water: 120 }, produces: { honeycomb: 0.45, draconic_dust: 0.015 } },
    { id: 'bee_centrifuge', icon: '🌀', name: 'Heated Centrifuge', mod: 'Productive Bees', desc: 'Spins Honeycombs into Diamonds, Gold, Obsidian & Netherite Ingots.', baseCost: { honeycomb: 140, draconic_dust: 8, energized_steel: 28 }, costScale: 1.36, req: { discovered: ['honeycomb'] }, feUse: 220, consumes: { honeycomb: 2.5 }, produces: { diamond: 0.25, gold: 0.6, obsidian: 0.4, netherite: 0.012 } }
  ],
  upgrades: [
    { id: 'ma_lilypads', icon: '🪷', name: 'Lilypads of Fertility', mod: 'Mystical Agriculture', desc: 'Boosts Mystical Agriculture by 1.5x and unlocks the Master Infusion Altar.', cost: { inferium: 450, mob_essence: 400, water: 18000 }, req: { discovered: ['inferium'] }, multipliers: { ma_farmland: 1.5, ma_infuser: 1.5 } },
    { id: 'bee_omega_upgrade', icon: '👑', name: 'Omega Hive Productivity Upgrade', mod: 'Productive Bees', desc: 'Boosts Beehive & Centrifuge throughput by 1.75x.', cost: { draconic_dust: 160, netherite: 50, insanium: 55, source_gem: 120 }, req: { upgrades: ['ma_lilypads'], discovered: ['netherite'] }, multipliers: { bee_sim_hive: 1.75, bee_centrifuge: 1.75 } }
  ],
  quests: [
    { id: 'q5_1', title: '5.1 Living Resources', mod: 'Productive Bees', desc: 'Build 1 Mystical Ag Essence Farm and 1 Advanced Simulation Beehive. Reward: +80 Inferium, +60 Honeycombs.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ma_farmland: 1, bee_sim_hive: 1 }, reward: { inferium: 80, honeycomb: 60 } },
    { id: 'q5_2', title: '5.2 Netherite & Insanium', mod: 'Productive Bees', desc: 'Produce 12 Netherite Ingots and 15 Insanium Essence. Reward: +30 Draconic Dust.', req: { quests: ['q5_1'] }, checkRes: { netherite: 12, insanium: 15 }, reward: { draconic_dust: 30 } }
  ]
});