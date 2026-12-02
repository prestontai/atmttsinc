// CHAPTER 10 (Act III): Allthemodium, Cataclysm & The Other (Tiered Gear + Boss Raids + Warden Stasis)
ATM.registerChapter({
  id: 'ch10',
  name: 'Allthemodium & Boss Realms',
  primaryMod: 'Allthemodium',
  reqUpgrade: 'act3_unlock',
  resources: [
    { id: 'allthemodium', name: 'Allthemodium Ingot', icon: '🟡', key: true, mod: 'Allthemodium' },
    { id: 'vibranium', name: 'Vibranium Ingot', icon: '🟢', key: true, mod: 'Allthemodium' },
    { id: 'unobtainium', name: 'Unobtainium Ingot', icon: '🟣', key: true, mod: 'Allthemodium' },
    { id: 'soul_lava', name: 'Soul Lava (mB)', icon: '🔵', type: 'fluid', key: true, mod: 'Allthemodium' },
    { id: 'piglich_heart', name: 'Piglich Hearts', icon: '❤️', key: true, mod: 'Allthemodium' },
    { id: 'cataclysm_relic', name: 'Cataclysm Boss Relics', icon: '🔱', mod: 'Cataclysm' }
  ],
  machines: [
    { id: 'warden_stasis', icon: '💙', name: 'Warden Stasis & Soul Lava VAT', mod: 'Industrial Foregoing', desc: 'Authentic ATM10:TTS route: extracts Soul Lava from a Stasis-locked Warden using Echo Shards & Lava.', baseCost: { echo_shard: 30, pink_slime: 25000, me_processor: 120 }, costScale: 1.36, req: { upgrades: ['gear_allthemodium'] }, feUse: 2400, consumes: { lava: 1500, echo_shard: 0.15 }, produces: { soul_lava: 120 } },
    { id: 'atm_bee_hive', icon: '🐝', name: 'Allthemodium Productive Bee Hive', mod: 'Productive Bees', isBee: true, desc: 'Quarries void Allthemodium in ATM10—automate ATM, Vibranium & Unobtainium via endgame Bees!', baseCost: { allthemodium: 16, vibranium: 8, draconic_dust: 180, runic_crystal: 2 }, costScale: 1.38, req: { upgrades: ['gear_vibranium'] }, consumes: { honeycomb: 6.0, soul_lava: 40 }, produces: { allthemodium: 0.025, vibranium: 0.014, unobtainium: 0.007 } },
    { id: 'mek_fusion', icon: '☀️', name: 'Mekanism Fusion Reactor (D-T Fuel)', mod: 'Mekanism', desc: 'Endgame power backbone (+25,000 FE/s per reactor). Powers the 1B FE Alloy Orb & SPS.', baseCost: { allthemodium: 24, polonium: 80, antimatter: 8, fluxite: 100 }, costScale: 1.40, req: { upgrades: ['gear_allthemodium'] }, consumes: { water: 4000, uranium: 120 }, feGen: 25000 }
  ],
  upgrades: [
    { id: 'gear_allthemodium', icon: '⛏️', name: 'Allthemodium Pickaxe & Armor', mod: 'Allthemodium', desc: 'Unlocks Vibranium (Nether) raids, Warden Stasis VAT, Fusion Reactors & 1.6x Boss DPS.', cost: { allthemodium: 24, netherite: 120, runic_crystal: 2 }, req: { upgrades: ['act3_unlock'] }, multipliers: { boss_dps: 1.6 } },
    { id: 'gear_vibranium', icon: '🛡️', name: 'Vibranium Smithing & Armor', mod: 'Allthemodium', desc: 'Unlocks Unobtainium (End Highlands) raids, ATM Productive Bees & 1.75x Boss DPS.', cost: { vibranium: 30, allthemodium: 48, spell_orb: 40 }, req: { upgrades: ['gear_allthemodium'] }, multipliers: { boss_dps: 1.75 } },
    { id: 'gear_unobtainium', icon: '👑', name: 'Unobtainium Armor & The Other Access', mod: 'Allthemodium', desc: 'Unlocks Piglich & Cataclysm Boss Raids in 🎛️ Systems + 2.0x Boss DPS.', cost: { unobtainium: 36, vibranium: 54, soul_lava: 45000 }, req: { upgrades: ['gear_vibranium'] }, multipliers: { boss_dps: 2.0 } }
  ],
  quests: [
    { id: 'q10_1', title: '10.1 Deep Dark & Mining Dim', mod: 'Allthemodium', desc: 'Run a Mining Dim Raid in 🎛️ Systems and craft Allthemodium Gear. Reward: +6 Allthemodium.', req: { quests: ['q9_1'] }, checkUpgrades: ['gear_allthemodium'], reward: { allthemodium: 6 } },
    { id: 'q10_2', title: '10.2 Soul Lava & Fusion Power', mod: 'Mekanism', desc: 'Build 1 Warden Stasis VAT and 1 Mekanism Fusion Reactor. Reward: +8 Vibranium.', req: { quests: ['q10_1'] }, checkMachines: { warden_stasis: 1, mek_fusion: 1 }, reward: { vibranium: 8 } },
    { id: 'q10_3', title: '10.3 Conquer The Other', mod: 'Allthemodium', desc: 'Craft Unobtainium Armor and harvest 6 Piglich Hearts from The Other Raid. Reward: +4 Cataclysm Relics.', req: { quests: ['q10_2'] }, checkRes: { piglich_heart: 6 }, reward: { cataclysm_relic: 4 } }
  ]
});