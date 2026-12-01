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
    { id: 'ae2_crystal_growth', icon: '💠', name: 'AE2 Crystal Growth Accelerator', mod: 'Applied Energistics 2', desc: 'Grows Certus & Fluix Crystals using Water and FE.', baseCost: { quartz: 40, redstone: 50, energized_steel: 14 }, costScale: 1.19, req: { upgrades: ['sandbox_unlock'] }, feUse: 90, ae2Channels: 1, consumes: { water: 120, quartz: 0.4, redstone: 0.4 }, produces: { certus_quartz: 0.9, fluix_crystal: 0.5 } },
    { id: 'ae2_inscriber', icon: '🖥️', name: 'ExtendedAE Circuit Slicer & Inscriber', mod: 'Applied Energistics 2', desc: 'Stamps Logic, Calculation, and Engineering ME Processors.', baseCost: { fluix_crystal: 24, gold: 40, diamond: 12 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, feUse: 140, ae2Channels: 2, consumes: { certus_quartz: 0.6, gold: 0.4, diamond: 0.15, redstone: 0.8 }, produces: { me_processor: 0.09 } },
    { id: 'ae2_drive_64k', icon: '💾', name: '64k ME Storage Drive', mod: 'Applied Energistics 2', desc: 'Massive digital item storage (+25,000 Item Cap).', baseCost: { me_processor: 12, fluix_crystal: 30, iron: 60 }, costScale: 1.20, req: { upgrades: ['sandbox_unlock'] }, ae2Channels: 1, itemCapBonus: 25000 },
    { id: 'mega_cell_1m', icon: '💿', name: '1M MEGA Bulk Storage Cell', mod: 'MEGA Cells', desc: 'Late-game digital vault (+250,000 Item Cap).', baseCost: { me_processor: 60, fluix_crystal: 140, niotic_crystal: 20 }, costScale: 1.22, req: { upgrades: ['ae2_controller'] }, ae2Channels: 1, itemCapBonus: 250000 },
    { id: 'hnn_sim_chamber', icon: '🧠', name: 'HNN Simulation Chamber', mod: 'Hostile Neural Networks', desc: 'Trains Mob Data Models passively in 🎛️ Systems (Blaze, Enderman, Wither, Warden).', baseCost: { me_processor: 16, obsidian: 30, ender_pearl: 20 }, costScale: 1.32, req: { upgrades: ['sandbox_unlock'] }, feUse: 240, ae2Channels: 2 }
  ],
  upgrades: [
    { id: 'ae2_controller', icon: '🎛️', name: 'ME Controller Multiblock', mod: 'Applied Energistics 2', desc: 'Expands AE2 Channel budget by +24 Channels and unlocks MEGA Cells.', cost: { fluix_crystal: 60, me_processor: 25, diamond: 24 }, req: { upgrades: ['sandbox_unlock'] } },
    { id: 'ae2_autocraft_qol', icon: '🤖', name: 'AE2 Pattern Provider & Auto-Builder (QoL)', mod: 'Applied Energistics 2', desc: 'Unlocks 📡+Q Auto-Build Queuing on every machine card—AE2 buys queued machines automatically!', cost: { me_processor: 120, fluix_crystal: 240, energized_steel: 120 }, req: { upgrades: ['ae2_controller'] } },
    { id: 'ae2_p2p', icon: '🔌', name: 'ME P2P Tunnels', mod: 'Applied Energistics 2', desc: 'Adds +64 AE2 Channels and boosts all machine speed by 1.15x.', cost: { me_processor: 320, fluix_crystal: 600, pcb: 60, echo_shard: 24 }, req: { upgrades: ['ae2_autocraft_qol'] }, multipliers: { all_machines: 1.15 } }
  ],
  quests: [
    { id: 'q4_1', title: '4.1 Digital Age (AE2)', mod: 'Applied Energistics 2', desc: 'Build 1 ExtendedAE Inscriber & 1 64k ME Storage Drive. Reward: +30 Fluix Crystals.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { ae2_inscriber: 1, ae2_drive_64k: 1 }, reward: { fluix_crystal: 30 } },
    { id: 'q4_2', title: '4.2 Automated Factory Queues', mod: 'Applied Energistics 2', desc: 'Unlock the AE2 Pattern Provider & Auto-Builder (QoL). Reward: +25 ME Processors.', req: { quests: ['q4_1'] }, checkUpgrades: ['ae2_autocraft_qol'], reward: { me_processor: 25 } },
    { id: 'q4_3', title: '4.3 Simulated Mobs (HNN)', mod: 'Hostile Neural Networks', desc: 'Build 1 HNN Simulation Chamber and start training a Data Model in 🎛️ Systems. Reward: +6 Nether Stars.', req: { quests: ['q4_1'] }, checkMachines: { hnn_sim_chamber: 1 }, reward: { nether_star: 6 } }
  ]
});