// CHAPTER 6 (Parallel): Industrial Foregoing, PneumaticCraft & Just Dire Things
ATM.registerChapter({
  id: 'ch6',
  name: 'Industry, Pressure & Dire Tech',
  primaryMod: 'Industrial Foregoing',
  reqUpgrade: 'sandbox_unlock',
  resources: [
    { id: 'plastic', name: 'IF Plastic', icon: '⬜', mod: 'Industrial Foregoing' },
    { id: 'pink_slime', name: 'Pink Slime (mB)', icon: '🩷', type: 'fluid', key: true, mod: 'Industrial Foregoing' },
    { id: 'compressed_iron', name: 'Compressed Iron', icon: '🔩', mod: 'PneumaticCraft' },
    { id: 'pcb', name: 'Pneumatic PCBs', icon: '📟', key: true, mod: 'PneumaticCraft' },
    { id: 'ferricore', name: 'Celestigem / Dire Alloys', icon: '🌟', mod: 'Just Dire Things' }
  ],
  machines: [
    { id: 'if_latex', icon: '🌳', name: 'Fluid Extractor & Latex Processor', mod: 'Industrial Foregoing', desc: 'Extracts Latex from Oak Logs and processes it into IF Plastic.', baseCost: { wood: 100, iron: 40, redstone: 50 }, costScale: 1.19, req: { upgrades: ['sandbox_unlock'] }, feUse: 80, consumes: { wood: 1.5, water: 150 }, produces: { plastic: 0.9 } },
    { id: 'if_slaughter', icon: '🩷', name: 'Mob Slaughter Factory', mod: 'Industrial Foregoing', desc: 'Processes Mob Essence into Pink Slime for Dissolution Chambers.', baseCost: { plastic: 24, energized_steel: 16, gold: 30 }, costScale: 1.20, req: { upgrades: ['sandbox_unlock'] }, feUse: 160, consumes: { mob_essence: 2.0 }, produces: { pink_slime: 250 } },
    { id: 'pnc_compressor', icon: '💨', name: 'Flux Pneumatic Compressor', mod: 'PneumaticCraft', desc: 'Pressurizes your PneumaticCraft network (Bar) with safe relief valves.', baseCost: { iron: 60, obsidian: 20, energized_steel: 16 }, costScale: 1.20, req: { upgrades: ['sandbox_unlock'] }, feUse: 130, consumes: { iron: 0.5 }, produces: { compressed_iron: 0.5 } },
    { id: 'pnc_assembly', icon: '📟', name: 'Pneumatic Assembly Line', mod: 'PneumaticCraft', usesPressure: true, desc: 'Speed scales with network Pressure (Bar). Prints Pneumatic PCBs.', baseCost: { compressed_iron: 30, plastic: 25, diamond: 12 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, consumes: { compressed_iron: 0.6, plastic: 0.5, redstone: 1.2 }, produces: { pcb: 0.06 } },
    { id: 'jdt_clicker', icon: '🖱️', name: 'Just Dire Things Advanced Clicker', mod: 'Just Dire Things', desc: 'ATM10 Sky staple: automates Goo & Celestigem synthesis.', baseCost: { plastic: 30, pcb: 10, diamond: 18 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, feUse: 180, consumes: { diamond: 0.2, blaze_rod: 0.3 }, produces: { ferricore: 0.055 } }
  ],
  upgrades: [
    { id: 'pnc_high_pressure', icon: '💨', name: 'Advanced Pressure Tubes (10 Bar)', mod: 'PneumaticCraft', desc: 'Doubles max PneumaticCraft pressure cap from 5 Bar to 10 Bar (2x Assembly speed).', cost: { compressed_iron: 80, pcb: 25, plastic: 60 }, req: { upgrades: ['sandbox_unlock'] } },
    { id: 'jdt_time_bottle', icon: '⏳', name: 'Just Dire Things Time Wand (QoL)', mod: 'Just Dire Things', desc: 'Passively stores Time charge—tap ⏳4x on any machine in ⚙️ Auto for 60s of 4x speed!', cost: { ferricore: 75, pcb: 80, niotic_crystal: 60, me_processor: 60 }, req: { upgrades: ['sandbox_unlock'] } }
  ],
  quests: [
    { id: 'q6_1', title: '6.1 Pink Slime & Plastic', mod: 'Industrial Foregoing', desc: 'Build 1 Latex Processor and 1 Mob Slaughter Factory. Reward: +40 IF Plastic.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { if_latex: 1, if_slaughter: 1 }, reward: { plastic: 40 } },
    { id: 'q6_2', title: '6.2 Under Pressure & Time Wand', mod: 'Just Dire Things', desc: 'Unlock the Just Dire Things Time Wand (QoL) in ✨ Tech. Reward: +20 Pneumatic PCBs.', req: { quests: ['q6_1'] }, checkUpgrades: ['jdt_time_bottle'], reward: { pcb: 20 } }
  ]
});