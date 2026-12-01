// CHAPTER 12 (Act III Finale): The Runic Star Altar, ATM Star & Post-Game Starry Bee
ATM.registerChapter({
  id: 'ch12',
  name: 'The Runic Star Altar',
  primaryMod: 'All the Mods',
  reqUpgrade: 'runic_altar_unlock',
  resources: [
    { id: 'atm_star', name: 'The ATM Star', icon: '⭐', key: true, mod: 'All the Mods' }
  ],
  machines: [
    { id: 'creative_energy_cube', icon: '♾️', name: 'Creative Energy Cube', mod: 'Mekanism', desc: 'Post-game reward! Infinite-scale power (+500,000 FE/s, zero fuel).', baseCost: { atm_star: 1, antimatter: 20 }, costScale: 1.35, req: { discovered: ['atm_star'] }, feGen: 500000 },
    { id: 'starry_bee_hive', icon: '🐝', name: 'Starry Bee Simulation Hive', mod: 'Productive Bees', isBee: true, desc: 'Post-game loop: slowly pollinates ATM Star Shards into full ATM Stars toward the 18x ATM Star Block!', baseCost: { atm_star: 1, alloy_vib_atm: 32, alloy_uno_atm: 32, alloy_uno_vib: 32 }, costScale: 1.40, req: { discovered: ['atm_star'] }, consumes: { antimatter: 0.2, piglich_heart: 0.2 }, produces: { atm_star: 0.00055 } }
  ],
  upgrades: [
    { id: 'atm_star_block', icon: '🏆', name: 'The 18x ATM Star Block (100% Pack Completion)', mod: 'All the Mods', desc: 'The ultimate All the Mods 10: To the Sky trophy—forged from 18 ATM Stars!', cost: { atm_star: 18 }, req: { discovered: ['atm_star'] }, multipliers: { all_machines: 10 } }
  ],
  quests: [
    { id: 'q12_1', title: '12.1 Forge Your First ATM Star', mod: 'All the Mods', desc: 'Assemble all 8 Star Components at the Runic Star Altar in 🎛️ Systems and forge 1 ATM Star!', req: { quests: ['q11_2'] }, checkRes: { atm_star: 1 }, reward: { antimatter: 25 } },
    { id: 'q12_2', title: '12.2 Automate the Stars (Starry Bee)', mod: 'Productive Bees', desc: 'Build a Starry Bee Simulation Hive and Creative Energy Cube. Reward: +2 ATM Stars.', req: { quests: ['q12_1'] }, checkMachines: { starry_bee_hive: 1, creative_energy_cube: 1 }, reward: { atm_star: 2 } },
    { id: 'q12_3', title: '12.3 The ATM Star Block (18 Stars)', mod: 'All the Mods', desc: 'Craft the 18x ATM Star Block in ✨ Tech for 100% completion!', req: { quests: ['q12_2'] }, checkUpgrades: ['atm_star_block'] }
  ]
});