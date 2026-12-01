// CHAPTER 13 (Post-Star Endgame): Modern Industrialization (Efficiency Ramp-Up) & Functional Creative Items
ATM.registerChapter({
  id: 'ch13',
  name: 'Modern Industrialization & Creative',
  primaryMod: 'Modern Industrialization',
  reqUpgrade: 'runic_altar_unlock',
  resources: [
    { id: 'mi_steel', name: 'MI Forged Alloy', icon: '🔩', mod: 'Modern Industrialization' },
    { id: 'mi_circuit', name: 'MI Quantum Circuit', icon: '💾', key: true, mod: 'Modern Industrialization' },
    { id: 'quantum_core', name: 'Quantum Singularity Core', icon: '⚛️', key: true, mod: 'Modern Industrialization' }
  ],
  machines: [
    { id: 'mi_blast_furnace', icon: '🔥', name: 'MI Electric Blast Furnace', mod: 'Modern Industrialization', miRamp: true, desc: 'Ramps up to 8x speed while running continuously without stalling! Forges MI Alloys.', baseCost: { atm_star: 1, allthemodium: 40, me_processor: 400 }, costScale: 1.42, req: { discovered: ['atm_star'] }, feUse: 8000, consumes: { iron: 12, coal: 8, allthemodium: 0.12 }, produces: { mi_steel: 0.08 } },
    { id: 'mi_assembler', icon: '🏭', name: 'MI Processing Array', mod: 'Modern Industrialization', miRamp: true, desc: 'Ramps up to 8x speed while continuously fed! Assembles MI Quantum Circuits.', baseCost: { mi_steel: 40, pcb: 300, alloy_vib_atm: 12 }, costScale: 1.45, req: { discovered: ['mi_steel'] }, feUse: 15000, consumes: { mi_steel: 0.25, me_processor: 1.2, pcb: 0.6 }, produces: { mi_circuit: 0.018 } },
    { id: 'mi_quantum_fab', icon: '⚛️', name: 'MI Quantum Fabricator', mod: 'Modern Industrialization', miRamp: true, desc: 'Ramps up to 8x speed! Synthesizes Quantum Singularity Cores for Creative Tech.', baseCost: { mi_circuit: 25, antimatter_matrix: 20, alloy_uno_vib: 16 }, costScale: 1.48, req: { discovered: ['mi_circuit'] }, feUse: 40000, consumes: { mi_circuit: 0.06, antimatter_matrix: 0.03, alloy_uno_atm: 0.04 }, produces: { quantum_core: 0.004 } },
    { id: 'creative_vending', icon: '♾️', name: 'Creative Vending Upgrade', mod: 'All the Mods', desc: 'Functional Creative Item! Pick ANY 1 non-Star item in 🎛️ Systems to lock at infinite MAX stock!', baseCost: { atm_star: 4, quantum_core: 20, mi_circuit: 120 }, costScale: 2.0, req: { discovered: ['quantum_core'] } }
  ],
  upgrades: [
    { id: 'creative_fluid_tank', icon: '💧', name: 'Creative Fluid Tank (Infinite Fluids)', mod: 'All the Mods', desc: 'Functional Creative Item! Permanently locks ALL discovered fluids (Water, Lava, Blood, Pink Slime, Soul Lava, XP, Fuel) at MAX cap!', cost: { atm_star: 2, mi_steel: 250, soul_lava: 250000 }, req: { discovered: ['atm_star'] } },
    { id: 'quantum_star_mastery', icon: '🌌', name: 'Quantum Star Synthesis (True 100%)', mod: 'Modern Industrialization', desc: 'The ultimate post-Star mastery badge—unifies the 18x ATM Star Block with Modern Industrialization Quantum tech!', cost: { atm_star: 18, quantum_core: 90, mi_circuit: 400 }, req: { upgrades: ['atm_star_block'] }, multipliers: { all_machines: 5 } }
  ],
  quests: [
    { id: 'q13_1', title: '13.1 Efficiency Ramp-Up (MI)', mod: 'Modern Industrialization', desc: 'Build 1 MI Electric Blast Furnace and 1 MI Processing Array. Keep them fed to hit 8x ramp speed! Reward: +40 MI Forged Alloy.', req: { quests: ['q12_1'] }, checkMachines: { mi_blast_furnace: 1, mi_assembler: 1 }, reward: { mi_steel: 40 } },
    { id: 'q13_2', title: '13.2 Functional Creative Mastery', mod: 'All the Mods', desc: 'Unlock the Creative Fluid Tank and build 1 Creative Vending Upgrade. Reward: +2 ATM Stars.', req: { quests: ['q13_1'] }, checkUpgrades: ['creative_fluid_tank'], checkMachines: { creative_vending: 1 }, reward: { atm_star: 2 } },
    { id: 'q13_3', title: '13.3 Quantum Singularity (True 100%)', mod: 'Modern Industrialization', desc: 'Craft Quantum Star Synthesis in ✨ Tech!', req: { quests: ['q13_2'] }, checkUpgrades: ['quantum_star_mastery'] }
  ]
});