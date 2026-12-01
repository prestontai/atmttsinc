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
    { id: 'mek_fuel_plant', icon: '🧪', name: 'Mekanism Fissile Fuel Plant', mod: 'Mekanism', desc: 'Refines Coal, Obsidian, and Water into Fissile Fuel.', baseCost: { energized_steel: 30, obsidian: 40, iron: 90 }, costScale: 1.20, req: { upgrades: ['sandbox_unlock'] }, feUse: 260, consumes: { water: 300, coal: 1.5, obsidian: 0.3 }, produces: { uranium: 200 } },
    { id: 'mek_fission', icon: '☢️', name: 'Mekanism Fission Reactor & Turbine', mod: 'Mekanism', isFission: true, desc: 'Generates huge FE (+1,200 FE/s) & Polonium. Control burn rate in 🎛️ Systems (safe Auto-Scram).', baseCost: { energized_steel: 60, niotic_crystal: 18, obsidian: 60 }, costScale: 1.35, req: { upgrades: ['sandbox_unlock'] }, consumes: { uranium: 40, water: 600 }, produces: { polonium: 0.02 }, feGen: 1200 },
    { id: 'mek_sps', icon: '🌌', name: 'Supercritical Phase Shifter (SPS)', mod: 'Mekanism', desc: 'Massive FE sink converting Polonium into Antimatter Pellets.', baseCost: { polonium: 30, niotic_crystal: 40, diamond: 60 }, costScale: 1.40, req: { upgrades: ['mek_sps_unlock'] }, feUse: 3200, consumes: { polonium: 0.5 }, produces: { antimatter: 0.0035 } },
    { id: 'oritech_accel', icon: '⚛️', name: 'Oritech Particle Accelerator', mod: 'Oritech', desc: 'Collides Diamonds & Ender Pearls at relativistic speed to synthesize Fluxite & Platinum.', baseCost: { energized_steel: 45, diamond: 30, ender_pearl: 35 }, costScale: 1.32, req: { upgrades: ['sandbox_unlock'] }, feUse: 450, consumes: { diamond: 0.25, ender_pearl: 0.25 }, produces: { fluxite: 0.06, gold: 1.0 } }
  ],
  upgrades: [
    { id: 'mek_sps_unlock', icon: '🌌', name: 'Mekanism SPS & Antimatter Casing', mod: 'Mekanism', desc: 'Unlocks the Supercritical Phase Shifter for Antimatter Pellet synthesis.', cost: { polonium: 75, fluxite: 90, pcb: 50, niotic_crystal: 80 }, req: { upgrades: ['sandbox_unlock'] } }
  ],
  quests: [
    { id: 'q7_1', title: '7.1 Splitting the Atom', mod: 'Mekanism', desc: 'Build 1 Fissile Fuel Plant and 1 Mekanism Fission Reactor. Reward: +2,000 mB Fissile Fuel.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { mek_fuel_plant: 1, mek_fission: 1 }, reward: { uranium: 2000 } },
    { id: 'q7_2', title: '7.2 Antimatter & Particle Collisions', mod: 'Oritech', desc: 'Build 1 Oritech Particle Accelerator and 1 Mekanism SPS. Reward: +4 Antimatter Pellets.', req: { quests: ['q7_1'] }, checkMachines: { oritech_accel: 1, mek_sps: 1 }, reward: { antimatter: 4 } }
  ]
});