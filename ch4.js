// CHAPTER 4 (Parallel): Applied Energistics 2, MEGA Cells & Hostile Neural Networks
ATM.registerChapter({
  id: 'ch4',
  name: 'Digital Logistics & HNN',
  primaryMod: 'Applied Energistics 2',
  reqUpgrade: 'sandbox_unlock',
  resources: [
    { id: 'certus_quartz', name: 'Certus Quartz', icon: '💠', mod: 'Applied Energistics 2' },
    { id: 'fluix_crystal', name: 'Fluix Crystal', icon: '🟣', key: true, mod: 'Applied Energistics 2' },
    { id: 'me_processor', name: 'ME Processors', icon: '🖥️', key: true, mod: 'Applied Energistics 2' },
    { id: 'echo_shard', name: 'Echo Shards', icon: '💙', mod: 'Hostile Neural Networks' }
  ],
  machines: [
    { id: 'ae2_crystal_growth', icon: '💠', name: 'AE2 Crystal Growth Accelerator', mod: 'Applied Energistics 2', desc: 'Grows Certus & Fluix Crystals using Water and FE (1 Ch each).', baseCost: { quartz: 60, redstone: 80, energized_steel: 24 }, costScale: 1.28, req: { upgrades: ['sandbox_unlock'] }, feUse: 110, ae2Channels: 1, consumes: { water: 150, quartz: 0.45, redstone: 0.45 }, produces: { certus_quartz: 0.8, fluix_crystal: 0.42 } },
    { id: 'ae2_inscriber', icon: '🖥️', name: 'ExtendedAE Circuit Slicer & Inscriber', mod: 'Applied Energistics 2', desc: 'Stamps Logic, Calculation & Engineering ME Processors (1 Ch each).', baseCost: { fluix_crystal: 45, gold: 60, diamond: 18 }, costScale: 1.36, req: { discovered: ['fluix_crystal'] }, feUse: 180, ae2Channels: 1, consumes: { certus_quartz: 0.65, gold: 0.45, diamond: 0.16, redstone: 0.85 }, produces: { me_processor: 0.06 } },
    { id: 'ae2_drive_64k', icon: '💾', name: '64k ME Storage Drive', mod: 'Applied Energistics 2', desc: 'Massive digital item storage (+25,000 Item Cap, 0 extra Ch).', baseCost: { me_processor: 18, fluix_crystal: 45, iron: 90 }, costScale: 1.24, req: { discovered: ['me_processor'] }, itemCapBonus: 25000 },
    { id: 'mega_cell_1m', icon: '💿', name: '1M MEGA Bulk Storage Cell', mod: 'MEGA Cells', desc: 'Late-game digital vault (+250,000 Item Cap, 0 extra Ch).', baseCost: { me_processor: 80, fluix_crystal: 180, niotic_crystal: 30 }, costScale: 1.28, req: { upgrades: ['ae2_controller'] }, itemCapBonus: 250000 },
    { id: 'hnn_sim_chamber', icon: '🧠', name: 'HNN Simulation Chamber', mod: 'Hostile Neural Networks', desc: 'Trains Mob Data Models in 🎛️ Systems (2 Ch each; requires Clay, Iron & Sand Prediction Matrices per active model!).', baseCost: { me_processor: 30, obsidian: 45, clay: 120, ender_pearl: 28 }, costScale: 1.38, req: { upgrades: ['ae2_controller'] }, feUse: 320, ae2Channels: 2 }
  ],
  upgrades: [
    { id: 'ae2_controller', icon: '🎛️', name: 'ME Controller Multiblock', mod: 'Applied Energistics 2', desc: 'Expands AE2 Channel budget by +24 Channels and unlocks MEGA Cells & HNN Simulation Chambers.', cost: { fluix_crystal: 90, me_processor: 35, diamond: 30 }, req: { discovered: ['me_processor'] } },
    { id: 'ae2_autocraft_qol', icon: '🤖', name: 'AE2 Pattern Provider & Auto-Builder (QoL)', mod: 'Applied Energistics 2', desc: 'Unlocks 📡+Q Auto-Build Queuing on every machine card—AE2 buys queued machines automatically!', cost: { me_processor: 150, fluix_crystal: 300, energized_steel: 160 }, req: { upgrades: ['ae2_controller'] } },
    { id: 'ae2_p2p', icon: '🔌', name: 'ME P2P Tunnels', mod: 'Applied Energistics 2', desc: 'Adds +64 AE2 Channels and boosts all machine speed by 1.12x.', cost: { me_processor: 340, fluix_crystal: 650, pcb: 75, echo_shard: 28 }, req: { upgrades: ['ae2_autocraft_qol'] }, multipliers: { all_machines: 1.12 } }
  ],
  quests: [
    { id: 'q4_1', title: '4.1 Digital Age (AE2)', mod: 'Applied Energistics 2', desc: 'Build 1 ExtendedAE Inscriber & 1 64k ME Storage Drive. Reward: +30 Fluix Crystals.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ae2_inscriber: 1, ae2_drive_64k: 1 }, reward: { fluix_crystal: 30 } },
    { id: 'q4_2', title: '4.2 Automated Factory Queues', mod: 'Applied Energistics 2', desc: 'Unlock the AE2 Pattern Provider & Auto-Builder (QoL). Reward: +25 ME Processors.', req: { quests: ['q4_1'] }, checkUpgrades: ['ae2_autocraft_qol'], reward: { me_processor: 25 } },
    { id: 'q4_3', title: '4.3 Simulated Mobs (HNN)', mod: 'Hostile Neural Networks', desc: 'Unlock ME Controller, build 1 HNN Simulation Chamber, and keep it fed with Clay! Reward: +6 Nether Stars.', req: { quests: ['q4_1'] }, checkMachines: { hnn_sim_chamber: 1 }, reward: { nether_star: 6 } }
  ]
});