// CHAPTER 9 (Act III): Forbidden & Arcanus (Hephaestus Forge), Just Dire Things (Paradox Machine) & Iron's Spellbooks
ATM.registerChapter({
  id: 'ch9',
  name: 'Forbidden Alchemy & Paradox',
  primaryMod: 'Forbidden & Arcanus',
  reqUpgrade: 'act3_unlock',
  resources: [
    { id: 'aureal', name: 'Liquid Aureal', icon: '✨', mod: 'Forbidden & Arcanus' },
    { id: 'runic_crystal', name: 'Runic Attuned Crystal', icon: '🔮', key: true, mod: 'Forbidden & Arcanus' },
    { id: 'spell_orb', name: 'Arcane Upgrade Orb', icon: '📜', mod: 'Iron\'s Spellbooks' },
    { id: 'paradox_cell', name: 'Time Crystal', icon: '⏳', mod: 'Just Dire Things' },
    { id: 'compressed_3x', name: '3x Compressed Matter', icon: '🧊', key: true, mod: 'All the Mods' },
    { id: 'mini_nether_end', name: 'Miniature Nether/End Core', icon: '🌐', mod: 'All the Mods' }
  ],
  machines: [
    { id: 'runic_crucible', icon: '⚗️', name: 'Runic Crucible', mod: 'Forbidden & Arcanus', desc: 'Synthesizes Liquid Aureal from Arcane Source & Gold to feed the Hephaestus Forge.', baseCost: { source_gem: 80, iesnium: 30, antimatter: 2 }, costScale: 1.32, req: { upgrades: ['act3_unlock'] }, feUse: 800, consumes: { source: 6.0, gold: 2.0 }, produces: { aureal: 3.5 } },
    { id: 'runic_enchanter', icon: '📜', name: 'Iron\'s Arcane Anvil & Runic Enchanter', mod: 'Iron\'s Spellbooks', desc: 'Forges Arcane Upgrade Orbs that boost Dimensional Boss DPS and feed Star Components.', baseCost: { source_gem: 120, me_processor: 80, fluxite: 40 }, costScale: 1.34, req: { upgrades: ['act3_unlock'] }, feUse: 1100, consumes: { source_gem: 1.2, liquid_xp: 350, diamond: 0.6 }, produces: { spell_orb: 0.02 } },
    { id: 'matter_compressor', icon: '🧊', name: 'ATM 3x Matter Compressor', mod: 'All the Mods', desc: 'Compresses massive Cobble, Wood & Obsidian into 3x Compressed Matter for the Dimensional Seed.', baseCost: { me_processor: 180, pcb: 100, obsidian: 400 }, costScale: 1.35, req: { upgrades: ['act3_unlock'] }, feUse: 1800, consumes: { cobble: 180, wood: 80, obsidian: 12 }, produces: { compressed_3x: 0.025 } },
    { id: 'mini_dim_stabilizer', icon: '🌐', name: 'Miniature Dimension Stabilizer', mod: 'All the Mods', desc: 'Fuses Nether Stars, Echo Shards & Runic Crystals into Miniature Nether/End Cores for the Star Altar.', baseCost: { runic_crystal: 4, nether_star: 40, echo_shard: 40 }, costScale: 1.38, req: { upgrades: ['hephaestus_unlock'] }, feUse: 2600, consumes: { nether_star: 0.12, echo_shard: 0.1, aureal: 4.0 }, produces: { mini_nether_end: 0.008 } },
    { id: 'jdt_time_crystal_bud', icon: '⏳', name: 'JDT Budding Time Crystal', mod: 'Just Dire Things', desc: 'Grows Time Crystals using Celestigem & Antimatter to power the Paradox Machine.', baseCost: { ferricore: 60, pcb: 60, antimatter: 4 }, costScale: 1.34, req: { upgrades: ['act3_unlock'] }, feUse: 1400, consumes: { ferricore: 0.8, pink_slime: 200 }, produces: { paradox_cell: 0.025 } }
  ],
  upgrades: [
    { id: 'act3_unlock', icon: '🗝️', name: 'Act III Convergence Key (Unlocks Ch. 9–12)', mod: 'Forbidden & Arcanus', desc: 'Requires mastery across Act II (AE2, Bees/MA, IF/PNC, Mekanism & Magic) to open the Endgame: Hephaestus Forge, Allthemodium Dimensions, ATM Alloys & Runic Star Altar!', cost: { me_processor: 450, insanium: 120, netherite: 90, pcb: 220, antimatter: 24, iesnium: 140 }, req: { upgrades: ['sandbox_unlock'] } },
    { id: 'hephaestus_unlock', icon: '🔨', name: 'Hephaestus Forge Multiblock', mod: 'Forbidden & Arcanus', desc: 'Unlocks the 4-Essence Hephaestus Forge ritual dashboard in 🎛️ Systems (Aureal, Souls, Blood, XP).', cost: { aureal: 200, evil_blood: 40000, mob_essence: 1500, obsidian: 200 }, req: { upgrades: ['act3_unlock'] } },
    { id: 'forge_autofeeder', icon: '🤖', name: 'Modular Routers: Forge Auto-Feeder (QoL)', mod: 'Forbidden & Arcanus', desc: 'Automatically trickles all 4 Essences into your Hephaestus Forge and unlocks an Auto-Craft Runic Crystals toggle!', cost: { runic_crystal: 2, me_processor: 250, pcb: 120, aureal: 600 }, req: { upgrades: ['hephaestus_unlock'] } },
    { id: 'paradox_unlock', icon: '🌀', name: 'Just Dire Things Paradox Machine', mod: 'Just Dire Things', desc: 'Unlocks the Paradox Duplicator in 🎛️ Systems—duplicate rare mid/late resources using Time charge (manage Paradox Instability!).', cost: { paradox_cell: 20, ferricore: 80, me_processor: 120 }, req: { upgrades: ['act3_unlock'] } },
    { id: 'spell_power_1', icon: '⚡', name: 'Iron\'s Spellbooks: Eldritch Mastery', mod: 'Iron\'s Spellbooks', desc: 'Boosts Dimensional Boss Raid DPS by 1.8x.', cost: { spell_orb: 25, echo_shard: 40, source: 1200 }, req: { upgrades: ['act3_unlock'] }, multipliers: { boss_dps: 1.8 } }
  ],
  quests: [
    { id: 'q9_1', title: '9.1 Enter Act III: Convergence', mod: 'Forbidden & Arcanus', desc: 'Craft the Act III Convergence Key in ✨ Tech. Reward: +80 Liquid Aureal.', req: { upgrades: ['sandbox_unlock'] }, checkUpgrades: ['act3_unlock'], reward: { aureal: 80 } },
    { id: 'q9_2', title: '9.2 Ignite the Hephaestus Forge', mod: 'Forbidden & Arcanus', desc: 'Unlock the Hephaestus Forge and craft 1 Runic Attuned Crystal in 🎛️ Systems. Reward: +15 Arcane Upgrade Orbs.', req: { quests: ['q9_1'] }, checkRes: { runic_crystal: 1 }, reward: { spell_orb: 15 } },
    { id: 'q9_3', title: '9.3 Bend Time (Paradox Machine)', mod: 'Just Dire Things', desc: 'Unlock the Paradox Machine in ✨ Tech. Reward: +15 Time Crystals.', req: { quests: ['q9_1'] }, checkUpgrades: ['paradox_unlock'], reward: { paradox_cell: 15 } }
  ]
});