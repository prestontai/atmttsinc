// CHAPTER 7 (Parallel): Mekanism Nuclear & Oritech Particle Physics
ATM.registerChapter({
  id: 'ch7',
  name: 'Mekanism Nuclear & Oritech',
  primaryMod: 'Mekanism',
  reqUpgrade: 'sandbox_unlock',
  resources: [
    { id: 'uranium', name: 'Fissile Fuel (mB)', icon: '☢️', type: 'fluid', mod: 'Mekanism' },
    { id: 'polonium', name: 'Polonium Pellets', icon: '🟢', key: true, mod: 'Mekanism' },
    { id: 'antimatter', name: 'Antimatter Pellets', icon: '🟣', key: true, mod: 'Mekanism' },
    { id: 'fluxite', name: 'Oritech Fluxite', icon: '⚡', key: true, mod: 'Oritech' }
  ],
  machines: [
    { id: 'mek_fuel_plant', icon: '🧪', name: 'Mekanism Fissile Fuel Plant', mod: 'Mekanism', desc: 'Refines Coal, Obsidian & Water into Fissile Fuel.', baseCost: { energized_steel: 45, obsidian: 60, iron: 120 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, feUse: 320, consumes: { water: 350, coal: 1.8, obsidian: 0.35 }, produces: { uranium: 160 } },
    { id: 'mek_fission', icon: '☢️', name: 'Mekanism Fission Reactor & Turbine', mod: 'Mekanism', isFission: true, desc: 'Generates +350 FE/s per mB/t burn rate & Polonium. Control burn rate in 🎛️ Systems (SCRAM cuts FE to 0).', baseCost: { energized_steel: 90, niotic_crystal: 28, obsidian: 90, uranium: 4000 }, costScale: 1.40, req: { discovered: ['uranium'] }, consumes: { uranium: 40, water: 600 }, produces: { polonium: 0.014 }, feGen: 350 },
    { id: 'mek_sps', icon: '🌌', name: 'Supercritical Phase Shifter (SPS)', mod: 'Mekanism', desc: 'Massive FE sink (4,500 FE/s) converting Polonium into Antimatter Pellets.', baseCost: { polonium: 45, niotic_crystal: 60, diamond: 90 }, costScale: 1.45, req: { upgrades: ['mek_sps_unlock'] }, feUse: 4500, consumes: { polonium: 0.5 }, produces: { antimatter: 0.0028 } },
    { id: 'oritech_accel', icon: '⚛️', name: 'Oritech Particle Accelerator', mod: 'Oritech', desc: 'Collides Diamonds & Ender Pearls at relativistic speed to synthesize Fluxite.', baseCost: { energized_steel: 60, diamond: 45, ender_pearl: 45 }, costScale: 1.35, req: { upgrades: ['sandbox_unlock'] }, feUse: 520, consumes: { diamond: 0.25, ender_pearl: 0.25 }, produces: { fluxite: 0.045, gold: 0.8 } }
  ],
  upgrades: [
    { id: 'mek_sps_unlock', icon: '🌌', name: 'Mekanism SPS & Antimatter Casing', mod: 'Mekanism', desc: 'Unlocks the Supercritical Phase Shifter for Antimatter Pellet synthesis.', cost: { polonium: 85, fluxite: 100, pcb: 60, niotic_crystal: 90 }, req: { discovered: ['polonium', 'fluxite'] } }
  ],
  quests: [
    { id: 'q7_1', title: '7.1 Splitting the Atom', mod: 'Mekanism', desc: 'Build 1 Fissile Fuel Plant and 1 Mekanism Fission Reactor. Reward: +2,000 mB Fissile Fuel.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { mek_fuel_plant: 1, mek_fission: 1 }, reward: { uranium: 2000 } },
    { id: 'q7_2', title: '7.2 Antimatter & Particle Collisions', mod: 'Oritech', desc: 'Build 1 Oritech Particle Accelerator and 1 Mekanism SPS. Reward: +4 Antimatter Pellets.', req: { quests: ['q7_1'] }, checkMachines: { oritech_accel: 1, mek_sps: 1 }, reward: { antimatter: 4 } }
  ]
});