// CHAPTER 11 (Act III): The 3 Cross-Mod ATM Alloys (Powah, Ars Nouveau & Industrial Foregoing)
ATM.registerChapter({
  id: 'ch11',
  name: 'Cross-Mod ATM Alloys',
  primaryMod: 'Allthemodium',
  reqUpgrade: 'gear_unobtainium',
  resources: [
    { id: 'alloy_vib_atm', name: 'Vibranium-ATM Alloy', icon: '🟠', key: true, mod: 'Powah' },
    { id: 'alloy_uno_atm', name: 'Unobtainium-ATM Alloy', icon: '🟡', key: true, mod: 'Ars Nouveau' },
    { id: 'alloy_uno_vib', name: 'Unobtainium-Vib Alloy', icon: '🟣', key: true, mod: 'Industrial Foregoing' },
    { id: 'antimatter_matrix', name: 'Antimatter Singularity Matrix', icon: '🌌', key: true, mod: 'Mekanism' }
  ],
  machines: [
    { id: 'alloy_orb_powah', icon: '⚡', name: 'Nitro Energizing Orb (Vib-ATM Alloy)', mod: 'Powah', desc: 'Authentic ATM10 recipe: fuses Allthemodium, Vibranium & Piglich Hearts under extreme FE load (18,000 FE/s).', baseCost: { niotic_crystal: 120, allthemodium: 24, vibranium: 24, runic_crystal: 2 }, costScale: 1.40, req: { upgrades: ['gear_unobtainium'] }, feUse: 18000, consumes: { allthemodium: 0.15, vibranium: 0.15, piglich_heart: 0.08, niotic_crystal: 0.5 }, produces: { alloy_vib_atm: 0.005 } },
    { id: 'alloy_ars_apparatus', icon: '💜', name: 'Ars Enchanting Apparatus (Uno-ATM Alloy)', mod: 'Ars Nouveau', desc: 'Authentic ATM10 recipe: binds Allthemodium, Unobtainium & Piglich Hearts using massive Arcane Source (0 FE).', baseCost: { source_gem: 200, allthemodium: 24, unobtainium: 24, aureal: 300 }, costScale: 1.40, req: { upgrades: ['gear_unobtainium'] }, consumes: { allthemodium: 0.15, unobtainium: 0.15, piglich_heart: 0.08, source: 18.0 }, produces: { alloy_uno_atm: 0.005 } },
    { id: 'alloy_if_dissolution', icon: '🩷', name: 'IF Dissolution Chamber (Uno-Vib Alloy)', mod: 'Industrial Foregoing', desc: 'Authentic ATM10 recipe: dissolves Vibranium, Unobtainium & Piglich Hearts in Pink Slime + Soul Lava.', baseCost: { plastic: 200, vibranium: 24, unobtainium: 24, pink_slime: 40000 }, costScale: 1.40, req: { upgrades: ['gear_unobtainium'] }, feUse: 6000, consumes: { vibranium: 0.15, unobtainium: 0.15, piglich_heart: 0.08, pink_slime: 400, soul_lava: 100 }, produces: { alloy_uno_vib: 0.005 } },
    { id: 'antimatter_synthesizer', icon: '🌌', name: 'Antimatter Matrix Synthesizer', mod: 'Mekanism', desc: 'Stabilizes Antimatter, Polonium & Fluxite into Singularity Matrices for the Runic Star Altar.', baseCost: { antimatter: 16, alloy_vib_atm: 8, fluxite: 200 }, costScale: 1.42, req: { upgrades: ['gear_unobtainium'] }, feUse: 24000, consumes: { antimatter: 0.03, polonium: 0.4, fluxite: 0.5 }, produces: { antimatter_matrix: 0.0022 } },
    { id: 'mega_cell_256m', icon: '💿', name: '256M MEGA Storage Vault', mod: 'MEGA Cells', desc: 'Endgame item & fluid storage expansion (+5,000,000 Item Cap, +2,000,000 mB Fluid Cap).', baseCost: { me_processor: 400, alloy_vib_atm: 4, antimatter: 10 }, costScale: 1.40, req: { upgrades: ['gear_unobtainium'] }, ae2Channels: 2, itemCapBonus: 5000000, fluidCapBonus: 2000000 }
  ],
  upgrades: [
    { id: 'runic_altar_unlock', icon: '⭐', name: 'Chapter 12 Unlock: The Runic Star Altar', mod: 'All the Mods', desc: 'Constructs the Runic Star Altar in 🎛️ Systems—revealing all 8 ATM Star Components and the final convergence!', cost: { alloy_vib_atm: 24, alloy_uno_atm: 24, alloy_uno_vib: 24, runic_crystal: 12 }, req: { upgrades: ['gear_unobtainium'] } }
  ],
  quests: [
    { id: 'q11_1', title: '11.1 Three Pillars of Alloying', mod: 'Allthemodium', desc: 'Build all 3 Cross-Mod Alloy stations (Powah Orb, Ars Apparatus, IF Dissolution). Reward: +10 Piglich Hearts.', req: { quests: ['q10_3'] }, checkMachines: { alloy_orb_powah: 1, alloy_ars_apparatus: 1, alloy_if_dissolution: 1 }, reward: { piglich_heart: 10 } },
    { id: 'q11_2', title: '11.2 Construct the Runic Star Altar', mod: 'All the Mods', desc: 'Unlock The Runic Star Altar in ✨ Tech to begin Chapter 12. Reward: +20 Nether Stars.', req: { quests: ['q11_1'] }, checkUpgrades: ['runic_altar_unlock'], reward: { nether_star: 20 } }
  ]
});