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
    { id: 'if_latex', icon: '🌳', name: 'Fluid Extractor & Latex Processor', mod: 'Industrial Foregoing', desc: 'Extracts Latex from Oak Logs and processes it into IF Plastic.', baseCost: { wood: 160, iron: 60, energized_steel: 16 }, costScale: 1.28, req: { upgrades: ['sandbox_unlock'] }, feUse: 95, consumes: { wood: 2.0, water: 180 }, produces: { plastic: 0.7 } },
    { id: 'if_slaughter', icon: '🩷', name: 'Mob Slaughter Factory', mod: 'Industrial Foregoing', desc: 'Processes Mob Essence into Pink Slime for Dissolution & Dire Tech.', baseCost: { plastic: 45, energized_steel: 24, gold: 45 }, costScale: 1.32, req: { discovered: ['plastic'] }, feUse: 190, consumes: { mob_essence: 2.2 }, produces: { pink_slime: 140 } },
    { id: 'pnc_compressor', icon: '💨', name: 'Flux Pneumatic Compressor', mod: 'PneumaticCraft', desc: 'Pressurizes your PneumaticCraft network (+2.5 Bar each) and compresses Iron.', baseCost: { iron: 90, obsidian: 30, energized_steel: 24 }, costScale: 1.30, req: { upgrades: ['sandbox_unlock'] }, feUse: 160, consumes: { iron: 0.6 }, produces: { compressed_iron: 0.45 } },
    { id: 'pnc_assembly', icon: '📟', name: 'Pneumatic Assembly Line', mod: 'PneumaticCraft', usesPressure: true, desc: 'Consumes network pressure (-1.6 Bar load). Prints Pneumatic PCBs.', baseCost: { compressed_iron: 55, plastic: 45, diamond: 18 }, costScale: 1.36, req: { discovered: ['compressed_iron', 'plastic'] }, consumes: { compressed_iron: 0.65, plastic: 0.55, redstone: 1.2 }, produces: { pcb: 0.045 } },
    { id: 'jdt_clicker', icon: '🖱️', name: 'Just Dire Things Advanced Clicker', mod: 'Just Dire Things', desc: 'Automates Goo & Celestigem synthesis using Pink Slime, Diamonds & Blaze Rods.', baseCost: { plastic: 60, pcb: 24, diamond: 24 }, costScale: 1.36, req: { discovered: ['pcb', 'pink_slime'] }, feUse: 260, consumes: { diamond: 0.2, blaze_rod: 0.3, pink_slime: 120 }, produces: { ferricore: 0.04 } }
  ],
  upgrades: [
    { id: 'pnc_high_pressure', icon: '💨', name: 'Advanced Pressure Tubes (10 Bar)', mod: 'PneumaticCraft', desc: 'Doubles max PneumaticCraft pressure cap from 5 Bar to 10 Bar (2x Assembly speed).', cost: { compressed_iron: 120, pcb: 35, plastic: 90 }, req: { discovered: ['pcb'] } },
    { id: 'jdt_time_bottle', icon: '⏳', name: 'Just Dire Things Time Wand (QoL)', mod: 'Just Dire Things', desc: 'Passively stores Time charge—tap ⏳4x on any machine in ⚙️ Auto for 60s of 4x speed!', cost: { ferricore: 85, pcb: 95, niotic_crystal: 75, me_processor: 75 }, req: { discovered: ['ferricore'] } }
  ],
  quests: [
    { id: 'q6_1', title: '6.1 Pink Slime & Plastic', mod: 'Industrial Foregoing', desc: 'Build 1 Latex Processor and 1 Mob Slaughter Factory. Reward: +40 IF Plastic.', req: { upgrades: ['sandbox_unlock'] }, checkMachines: { if_latex: 1, if_slaughter: 1 }, reward: { plastic: 40 } },
    { id: 'q6_2', title: '6.2 Under Pressure & Time Wand', mod: 'Just Dire Things', desc: 'Unlock the Just Dire Things Time Wand (QoL) in ✨ Tech. Reward: +20 Pneumatic PCBs.', req: { quests: ['q6_1'] }, checkUpgrades: ['jdt_time_bottle'], reward: { pcb: 20 } }
  ]
});