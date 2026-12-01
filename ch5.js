// CHAPTER 5 (Parallel): Mystical Agriculture (Trimmed) & Productive Bees (Expanded)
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
    { id: 'ma_farmland', icon: '🌾', name: 'Mystical Agriculture Essence Farm', mod: 'Mystical Agriculture', desc: 'ATM10 trimmed seed pool: grows bulk Inferium Essence and base resources.', baseCost: { dirt: 80, bone: 60, energized_steel: 12 }, costScale: 1.19, req: { upgrades: ['sandbox_unlock'] }, consumes: { water: 200 }, produces: { inferium: 1.8, coal: 2.0, redstone: 1.5 } },
    { id: 'ma_infuser', icon: '💎', name: 'Master Infusion Altar', mod: 'Mystical Agriculture', desc: 'Compresses Inferium through Prudentium/Tertium/Imperium into Supremium & Insanium Essence.', baseCost: { inferium: 120, diamond: 16, gold: 40 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, feUse: 110, consumes: { inferium: 4.0 }, produces: { supremium: 0.08, insanium: 0.01 } },
    { id: 'bee_sim_hive', icon: '🐝', name: 'Advanced Simulation Beehive', mod: 'Productive Bees', isBee: true, desc: 'Expanded ATM10 role! Produces Resource Honeycombs & Draconic Dust. Boosted by Gene Splicing in 🎛️ Systems.', baseCost: { wood: 120, iron: 45, blazing_crystal: 10 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, produces: { honeycomb: 0.7, draconic_dust: 0.04 } },
    { id: 'bee_centrifuge', icon: '🌀', name: 'Heated Centrifuge', mod: 'Productive Bees', desc: 'Spins Honeycombs into Diamonds, Gold, Obsidian, and Netherite Ingots.', baseCost: { honeycomb: 60, energized_steel: 18, diamond: 12 }, costScale: 1.20, req: { upgrades: ['sandbox_unlock'] }, feUse: 150, consumes: { honeycomb: 2.0 }, produces: { diamond: 0.4, gold: 0.8, obsidian: 0.5, netherite: 0.022 } }
  ],
  upgrades: [
    { id: 'ma_lilypads', icon: '🪷', name: 'Lilypads of Fertility', mod: 'Mystical Agriculture', desc: 'Doubles Mystical Agriculture Essence Farm & Infusion output (2x).', cost: { inferium: 300, mob_essence: 250, water: 12000 }, req: { upgrades: ['sandbox_unlock'] }, multipliers: { ma_farmland: 2, ma_infuser: 2 } },
    { id: 'bee_omega_upgrade', icon: '👑', name: 'Omega Hive Productivity Upgrade', mod: 'Productive Bees', desc: 'Triples all Beehive & Centrifuge throughput (3x).', cost: { draconic_dust: 160, netherite: 45, insanium: 50, source_gem: 80 }, req: { upgrades: ['ma_lilypads'] }, multipliers: { bee_sim_hive: 3, bee_centrifuge: 3 } }
  ],
  quests: [
    { id: 'q5_1', title: '5.1 Living Resources', mod: 'Productive Bees', desc: 'Build 1 Mystical Ag Essence Farm and 1 Advanced Simulation Beehive. Reward: +80 Inferium, +60 Honeycombs.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ma_farmland: 1, bee_sim_hive: 1 }, reward: { inferium: 80, honeycomb: 60 } },
    { id: 'q5_2', title: '5.2 Netherite & Insanium', mod: 'Productive Bees', desc: 'Produce 12 Netherite Ingots and 15 Insanium Essence. Reward: +30 Draconic Dust.', req: { quests: ['q5_1'] }, checkRes: { netherite: 12, insanium: 15 }, reward: { draconic_dust: 30 } }
  ]
});