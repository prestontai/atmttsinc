window.ATM = (function () {
  const SAVE_KEY = 'atm_tts_inc_v15';
  const LEGACY_KEYS = ['atm_tts_inc_v14', 'atm_tts_inc_v13', 'atm_tts_inc_v12', 'atm_tts_inc_v11', 'atm_tts_inc_v10', 'atm_tts_inc_v9', 'atm_tts_inc_v8', 'atm_tts_inc_v7', 'atm_tts_inc_v6', 'atm_tts_inc_v5', 'atm_tts_inc_v4', 'atm_tts_inc_v3', 'atm_tts_inc_v2', 'atm_tts_incremental_v1'];
  const TEN_DAYS_SEC = 10 * 86400;

  const registry = { chapters: [], resources: {}, actions: [], machines: [], upgrades: [], quests: [] };

  let state = createDefaultState();
  let netRates = {};
  let machineTelemetry = {};
  let subsystemTelemetry = {};
  let kineticInfo = { genSU: 0, useSU: 0, overstressed: false };
  let feInfo = { genFE: 0, useFE: 0, eff: 1 };
  let ae2Info = { usedCh: 0, maxCh: 8 };
  let pncInfo = { bar: 0, maxBar: 5.0 };
  let hnnInfo = { eff: 1, bottleneck: null, activeCount: 0 };
  let lastFrame = Date.now();
  let lastSave = Date.now();

  const GATEWAYS = {
    blaze: { id: 'blaze', name: 'Blaze Trial Pearl', icon: '🔥', waves: 3, baseHp: 120, cost: { coal: 40, redstone: 30, iron: 16 }, reward: { blaze_rod: 18, mob_essence: 120, liquid_xp: 800 } },
    enderman: { id: 'enderman', name: 'Enderian Gateway Pearl', icon: '👁️', waves: 4, baseHp: 320, cost: { gold: 24, quartz: 40, blaze_rod: 8 }, reward: { ender_pearl: 20, mob_essence: 300, liquid_xp: 2000 } },
    wither: { id: 'wither', name: 'Withered Ossuary Pearl', icon: '💀', waves: 5, baseHp: 900, cost: { wither_skull: 3, obsidian: 20, ender_pearl: 12 }, reward: { nether_star: 2, mob_essence: 800, liquid_xp: 5000 } }
  };

  const HNN_MODELS = {
    blaze: { id: 'blaze', name: 'Blaze Data Model', icon: '🔥', prod: 'blaze_rod', baseRate: 0.24 },
    enderman: { id: 'enderman', name: 'Enderman Data Model', icon: '👁️', prod: 'ender_pearl', baseRate: 0.20 },
    wither: { id: 'wither', name: 'Wither Data Model', icon: '⭐', prod: 'nether_star', baseRate: 0.012 },
    warden: { id: 'warden', name: 'Warden Data Model', icon: '💙', prod: 'echo_shard', baseRate: 0.018 }
  };
  const HNN_UPKEEP = { clay: 0.8, iron: 0.4, sand: 0.3 };

  // Ch 10: Dimensional & Cataclysm Boss Raids (DPS-scaled, zero forced timers!)
  const RAIDS = {
    mining_dim: { id: 'mining_dim', name: 'Mining Dim: Deep Dark & Ore Sight', icon: '🟡', hp: 4500, req: 'act3_unlock', cost: { netherite: 8, coal: 250 }, reward: { allthemodium: 4, echo_shard: 8 } },
    nether_bastion: { id: 'nether_bastion', name: 'Nether: Vibranium Bastion', icon: '🟢', hp: 18000, req: 'gear_allthemodium', cost: { allthemodium: 4, blaze_rod: 60 }, reward: { vibranium: 4, nether_star: 3 } },
    end_highlands: { id: 'end_highlands', name: 'The End: Unobtainium Highlands', icon: '🟣', hp: 65000, req: 'gear_vibranium', cost: { vibranium: 4, ender_pearl: 120 }, reward: { unobtainium: 4, draconic_dust: 60 } },
    the_other: { id: 'the_other', name: 'The Other: Piglich Pyramid & Cataclysm', icon: '❤️', hp: 240000, req: 'gear_unobtainium', cost: { unobtainium: 4, soul_lava: 5000 }, reward: { piglich_heart: 5, cataclysm_relic: 3 } }
  };

  // Ch 12: Authentic ATM10 Runic Star Altar 8 Components
  const STAR_COMPONENTS = [
    { id: 'dragon_soul', name: 'Dragon Soul', icon: '🐉', cost: { draconic_dust: 2400, piglich_heart: 60, cataclysm_relic: 24, mini_nether_end: 40 } },
    { id: 'improbable_device', name: 'Improbable Probability Device', icon: '🎲', cost: { antimatter_matrix: 35, me_processor: 2500, pcb: 1200, spell_orb: 140 } },
    { id: 'withers_compass', name: 'Wither\'s Compass', icon: '🧭', cost: { mini_nether_end: 50, insanium: 600, honeycomb: 8000, soul_lava: 250000 } },
    { id: 'philosophers_fuel', name: 'Philosopher\'s Fuel', icon: '⚗️', cost: { antimatter_matrix: 30, insanium: 700, evil_blood: 600000, ferricore: 500 } },
    { id: 'nexium_emitter', name: 'Nexium Emitter', icon: '📡', cost: { niotic_crystal: 1800, fluxite: 1200, me_processor: 2000, energized_steel: 3500 } },
    { id: 'oblivion_shard', name: 'Oblivion Shard', icon: '🗡️', cost: { runic_crystal: 24, cataclysm_relic: 30, evil_blood: 500000, iesnium: 900 } },
    { id: 'pulsating_black_hole', name: 'Pulsating Black Hole', icon: '🕳️', cost: { paradox_cell: 300, antimatter_matrix: 25, pcb: 1000, pink_slime: 500000 } },
    { id: 'dimensional_seed', name: 'Dimensional Seed', icon: '🌱', cost: { compressed_3x: 240, mini_nether_end: 30, allthemodium: 180 } }
  ];


  // Apotheosis Gem Loadout (Ch 2–12 Build-Craft)
  const GEM_RARITIES = [
    { id: 0, name: 'Common', color: '#94a0b8' },
    { id: 1, name: 'Rare', color: '#58a6ff' },
    { id: 2, name: 'Epic', color: '#bc8cff' },
    { id: 3, name: 'Mythic', color: '#e3b341' }
  ];
  const GEM_TYPES = {
    warlord: { id: 'warlord', name: 'Warlord Gem', icon: '⚔️', stat: 'boss_dps', desc: 'Boss & Gateway DPS', vals: [0.10, 0.22, 0.40, 0.65] },
    brawling: { id: 'brawling', name: 'Slaughter Gem', icon: '💀', stat: 'mob_farm', desc: 'Mob Farm Spawn & Loot', vals: [0.10, 0.22, 0.40, 0.65] },
    earth: { id: 'earth', name: 'Earth Gem', icon: '⚙️', stat: 'all_machines', desc: 'All Machine Speed', vals: [0.03, 0.06, 0.10, 0.16] },
    solar: { id: 'solar', name: 'Solar Gem', icon: '⚡', stat: 'fe_gen', desc: 'FE Power Generation', vals: [0.12, 0.25, 0.45, 0.75] },
    royal: { id: 'royal', name: 'Royal Gem', icon: '🐝', stat: 'bio_prod', desc: 'Bees & Mystical Ag Speed', vals: [0.10, 0.22, 0.40, 0.65] },
    vault: { id: 'vault', name: 'Void Vault Gem', icon: '📦', stat: 'cap_bonus', desc: 'Item & Fluid Cap', vals: [0.20, 0.50, 1.00, 1.75] }
  };
  const GEM_SLOTS = [
    { id: 'pickaxe', name: 'Pickaxe / Tool', icon: '⛏️' },
    { id: 'armor', name: 'Armor Set', icon: '🛡️' },
    { id: 'masher', name: 'Mob Masher', icon: '💀' },
    { id: 'core', name: 'Factory Core', icon: '⚙️' }
  ];

  function createDefaultState() {
    return {
      version: 15,
      resources: {}, discovered: {}, machines: {}, paused: {}, upgrades: {}, quests: {},
      systems: {
        meshMode: 'balanced',
        createRPM: 1,
        mobFarm: { active: true, dreadfulDirt: 0, fans: 0, masherSharpness: 0, masherLooting: 0, masherBeheading: 0, hopper: false, kills: 0 },
        gateway: { activeId: null, wave: 0, progress: 0, clears: {} },
        hnn: { blaze: { xp: 0, active: false }, enderman: { xp: 0, active: false }, wither: { xp: 0, active: false }, warden: { xp: 0, active: false } },
        bees: { productivityGene: 0, metaturnal: false },
        fission: { burnRate: 1, scrammed: false, scramReason: '' },
        occultism: { durability: 100, eternalStella: false },
        // Act III Systems
        forge: { tier: 1, aureal: 0, souls: 0, blood: 0, xp: 0, autoCrystal: false },
        paradox: { instability: 0, lockedSec: 0, targetRes: 'antimatter' },
        raid: { activeId: null, progress: 0, clears: {}, autoRepeat: false },
        starAltar: { forged: {} },
        apoth: { inv: {}, slots: { pickaxe: null, armor: null, masher: null, core: null } },
        mi: { ramp: {}, vendingTarget: null }
      },
      qol: { smartVoid: false, ae2Queue: [], timeBottleSec: 0, boosts: {} },
      ui: {
        activeTab: 'actions', resScope: 'KEY', autoView: 'chapter',
        autoModFilter: 'ALL', flowModFilter: 'ALL', flowSignFilter: 'ALL', techModFilter: 'ALL', sysActFilter: 'ALL',
        hideClaimedQuests: false, autoSearch: '', flowSearch: '', workChapterFilter: 'ALL', autoChapterFilter: 'ALL', techChapterFilter: 'ALL', questChapterFilter: 'ALL', flowChapterFilter: 'ALL', buyMode: 1, collapsed: {}, showDevBar: true, pinnedGoal: null
      },
      stats: { totalPlaySec: 0, clicks: 0, offlineSec: 0, salvaged: 0 },
      lastTick: Date.now()
    };
  }

  function registerChapter(ch) {
    registry.chapters.push(ch);
    (ch.resources || []).forEach(r => { registry.resources[r.id] = { chapter: ch.id, mod: r.mod || ch.primaryMod || 'Core', ...r }; });
    (ch.actions || []).forEach(a => registry.actions.push({ chapter: ch.id, mod: a.mod || ch.primaryMod || 'Core', ...a }));
    (ch.machines || []).forEach(m => registry.machines.push({ chapter: ch.id, mod: m.mod || ch.primaryMod || 'Core', ...m }));
    (ch.upgrades || []).forEach(u => registry.upgrades.push({ chapter: ch.id, mod: u.mod || ch.primaryMod || 'Core', ...u }));
    (ch.quests || []).forEach(q => registry.quests.push({ chapter: ch.id, mod: q.mod || ch.primaryMod || 'Core', ...q }));
  }

  function fmt(n) {
    if (!isFinite(n) || isNaN(n)) return '0';
    const abs = Math.abs(n);
    if (abs < 1000) return abs % 1 === 0 ? String(Math.floor(n)) : n.toFixed(1);
    const suffixes = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi'];
    const tier = Math.floor(Math.log10(abs) / 3);
    if (tier < suffixes.length) return (n / Math.pow(1000, tier)).toFixed(2) + suffixes[tier];
    return n.toExponential(2);
  }

  function fmtETA(seconds) {
    if (!isFinite(seconds) || seconds <= 0) return '—';
    if (seconds > TEN_DAYS_SEC) return '10d+';
    if (seconds < 60) return Math.ceil(seconds) + 's';
    const mins = Math.floor(seconds / 60);
    if (mins < 60) return mins + 'm ' + Math.floor(seconds % 60) + 's';
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return hrs + 'h ' + (mins % 60) + 'm';
    const days = Math.floor(hrs / 24);
    return days + 'd ' + (hrs % 24) + 'h';
  }

  function res(id) { return state.resources[id] || 0; }

  function getCap(id) {
    const r = registry.resources[id];
    if (!r) return 64;
    if (r.type === 'fluid') {
      let cap = 4000;
      registry.machines.forEach(m => { if (m.fluidCapBonus) cap += (state.machines[m.id] || 0) * m.fluidCapBonus; });
      return Math.floor(cap * getMultiplier('fluid_cap'));
    }
    let cap = 64;
    registry.machines.forEach(m => { if (m.itemCapBonus) cap += (state.machines[m.id] || 0) * m.itemCapBonus; });
    return Math.floor(cap * getMultiplier('item_cap'));
  }

  function addRes(id, amount) {
    if (amount <= 0) return 0;
    const cap = getCap(id), cur = res(id), next = Math.min(cap, cur + amount);
    state.resources[id] = next;
    if (!state.discovered[id]) { state.discovered[id] = true; if (window.ATM_UI) ATM_UI.markDirty(); }
    return next - cur;
  }

  function hasCost(costObj) {
    if (!costObj) return true;
    return Object.entries(costObj).every(([id, amt]) => amt <= 0 || res(id) >= amt);
  }

  function spendCost(costObj) {
    if (!costObj) return true;
    if (!hasCost(costObj)) return false;
    Object.entries(costObj).forEach(([id, amt]) => { if (amt > 0) state.resources[id] = Math.max(0, res(id) - amt); });
    return true;
  }


  function getGemBonus(statKey) {
    const slots = (state.systems.apoth && state.systems.apoth.slots) || {};
    let total = 0;
    Object.values(slots).forEach(key => {
      if (!key) return;
      const [typeId, rarStr] = key.split(':');
      const g = GEM_TYPES[typeId];
      if (g && g.stat === statKey) total += g.vals[Number(rarStr)] || 0;
    });
    return 1 + total;
  }

  function awardGem(typeId, rarity) {
    const k = `${typeId}:${rarity}`;
    state.systems.apoth.inv[k] = (state.systems.apoth.inv[k] || 0) + 1;
    return k;
  }

  function rollGemDrop(minRar, maxRar) {
    const keys = Object.keys(GEM_TYPES);
    const typeId = keys[Math.floor(Math.random() * keys.length)];
    const rar = minRar === maxRar ? minRar : (Math.random() < 0.72 ? minRar : maxRar);
    awardGem(typeId, rar);
    return `${GEM_RARITIES[rar].name} ${GEM_TYPES[typeId].icon} ${GEM_TYPES[typeId].name}`;
  }

  function socketGem(slotId, gemKey) {
    const ap = state.systems.apoth;
    if (!ap || !(slotId in ap.slots)) return false;
    const prev = ap.slots[slotId];
    if (prev) ap.inv[prev] = (ap.inv[prev] || 0) + 1;
    if (gemKey) {
      if ((ap.inv[gemKey] || 0) <= 0) {
        if (prev) ap.inv[prev]--;
        return false;
      }
      ap.inv[gemKey]--;
      if (ap.inv[gemKey] <= 0) delete ap.inv[gemKey];
      ap.slots[slotId] = gemKey;
    } else {
      ap.slots[slotId] = null;
    }
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); return true;
  }

  function fuseGem(gemKey) {
    const ap = state.systems.apoth;
    const [typeId, rarStr] = gemKey.split(':');
    const rar = Number(rarStr);
    if (!GEM_TYPES[typeId] || rar >= 3 || (ap.inv[gemKey] || 0) < 3) return false;
    ap.inv[gemKey] -= 3;
    if (ap.inv[gemKey] <= 0) delete ap.inv[gemKey];
    awardGem(typeId, rar + 1);
    saveGame(false);
    if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Fused ${GEM_RARITIES[rar + 1].name} ${GEM_TYPES[typeId].name}!`); }
    return true;
  }

  function applyGemPreset(typeId) {
    const ap = state.systems.apoth;
    if (!ap || !GEM_TYPES[typeId]) return false;
    // Unsocket all first
    GEM_SLOTS.forEach(s => {
      if (ap.slots[s.id]) {
        ap.inv[ap.slots[s.id]] = (ap.inv[ap.slots[s.id]] || 0) + 1;
        ap.slots[s.id] = null;
      }
    });
    // Pick highest rarity gems matching typeId, then fallback to Earth/Warlord
    const order = [typeId, 'earth', 'warlord', 'brawling', 'solar', 'royal', 'vault'];
    GEM_SLOTS.forEach(s => {
      for (const tid of order) {
        for (let r = 3; r >= 0; r--) {
          const k = `${tid}:${r}`;
          if ((ap.inv[k] || 0) > 0) {
            ap.inv[k]--; if (ap.inv[k] <= 0) delete ap.inv[k];
            ap.slots[s.id] = k;
            return;
          }
        }
      }
    });
    saveGame(false);
    if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Equipped ${GEM_TYPES[typeId].icon} ${GEM_TYPES[typeId].name} Loadout!`); }
    return true;
  }

  // Pinned Goal & Bottleneck Scanner Helpers

  function setCreativeVendingTarget(resId) {
    if ((state.machines.creative_vending || 0) <= 0) return false;
    if (resId === 'atm_star') return false;
    state.systems.mi.vendingTarget = resId || null;
    saveGame(false);
    if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(resId ? `♾️ Vending: ${registry.resources[resId]?.name || resId}` : 'Vending Cleared'); }
    return true;
  }

  function setPinnedGoal(goal) {
    const cur = state.ui.pinnedGoal;
    if (goal && cur && cur.type === goal.type && cur.id === goal.id) state.ui.pinnedGoal = null;
    else state.ui.pinnedGoal = goal || null;
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty();
  }

  function getPinnedGoalStatus() {
    const g = state.ui.pinnedGoal;
    if (!g) return null;
    let name = '', icon = '📌', cost = null, ready = false;
    if (g.type === 'upgrade') {
      const u = registry.upgrades.find(x => x.id === g.id);
      if (!u || state.upgrades[u.id]) { state.ui.pinnedGoal = null; return null; }
      name = u.name; icon = u.icon; cost = u.cost; ready = hasCost(cost);
    } else if (g.type === 'starComp') {
      const c = STAR_COMPONENTS.find(x => x.id === g.id);
      if (!c) return null;
      name = c.name; icon = c.icon; cost = c.cost; ready = hasCost(cost);
    } else if (g.type === 'machine') {
      const m = registry.machines.find(x => x.id === g.id);
      if (!m) return null;
      const mode = state.ui.buyMode, qty = mode === 'max' ? Math.max(1, getMaxAffordable(m)) : mode;
      name = `${m.name} (+${qty})`; icon = m.icon; cost = getBulkMachineCost(m, qty); ready = hasCost(cost);
    }
    if (!cost) return null;
    const missing = [];
    let maxEta = 0, stalled = false;
    Object.entries(cost).forEach(([rid, amt]) => {
      if (amt <= 0) return;
      const have = res(rid), cap = getCap(rid), rate = netRates[rid] || 0;
      if (have < amt) {
        const def = amt - have;
        const overCap = amt > cap;
        const eta = rate > 0.001 ? def / rate : Infinity;
        if (!isFinite(eta) || overCap) stalled = true;
        else if (eta > maxEta) maxEta = eta;
        missing.push({ id: rid, amt, have, def, overCap, eta });
      }
    });
    return { ...g, name, icon, cost, ready, missing, maxEta, stalled };
  }

  function getTopBottlenecks(limit = 3) {
    const list = [];
    registry.machines.forEach(m => {
      const owned = state.machines[m.id] || 0;
      if (owned <= 0 || state.paused[m.id]) return;
      const t = machineTelemetry[m.id];
      if (t && t.bottleneck && !t.full && t.eff < 0.99) {
        list.push({ id: m.id, name: m.name, icon: m.icon, owned, eff: t.eff, bottleneck: t.bottleneck });
      }
    });
    list.sort((a, b) => a.eff - b.eff);
    return list.slice(0, limit);
  }

  function getMultiplier(tag) {
    let mult = 1;
    registry.upgrades.forEach(u => { if (state.upgrades[u.id] && u.multipliers && u.multipliers[tag]) mult *= u.multipliers[tag]; });
    if (tag === 'all_machines') {
      if (state.systems.forge.tier > 1) mult *= 1 + (state.systems.forge.tier - 1) * 0.15;
      mult *= getGemBonus('all_machines');
    } else if (tag === 'fe_gen') {
      mult *= getGemBonus('fe_gen');
    } else if (tag === 'item_cap' || tag === 'fluid_cap') {
      mult *= getGemBonus('cap_bonus');
    } else if (tag === 'boss_dps') {
      mult *= getGemBonus('boss_dps');
    }
    return mult;
  }

  function isUnlocked(item) {
    if (!item.req) return true;
    if (item.req.upgrades && !item.req.upgrades.every(id => state.upgrades[id])) return false;
    if (item.req.quests && !item.req.quests.every(id => state.quests[id])) return false;
    if (item.req.discovered && !item.req.discovered.every(id => state.discovered[id])) return false;
    if (item.req.resources && !Object.entries(item.req.resources).every(([id, amt]) => state.discovered[id] && res(id) >= amt)) return false;
    return true;
  }

  function getMachineCostAt(m, index) {
    const scale = Math.pow(m.costScale || 1.18, index);
    const out = {};
    Object.entries(m.baseCost).forEach(([id, amt]) => { out[id] = Math.ceil(amt * scale); });
    return out;
  }

  function getBulkMachineCost(m, qty) {
    const owned = state.machines[m.id] || 0, count = Math.max(1, qty), total = {};
    for (let i = 0; i < count; i++) {
      Object.entries(getMachineCostAt(m, owned + i)).forEach(([id, amt]) => { total[id] = (total[id] || 0) + amt; });
    }
    return total;
  }

  function getMaxAffordable(m) {
    const owned = state.machines[m.id] || 0; let count = 0; const running = {};
    while (count < 100) {
      const next = getMachineCostAt(m, owned + count);
      if (!Object.entries(next).every(([id, amt]) => (running[id] || 0) + amt <= res(id))) break;
      Object.entries(next).forEach(([id, amt]) => { running[id] = (running[id] || 0) + amt; });
      count++;
    }
    return count;
  }

  function getSalvageRefund(m, qty) {
    const owned = state.machines[m.id] || 0, actual = Math.min(owned, Math.max(0, qty)), refund = {};
    for (let i = 1; i <= actual; i++) {
      Object.entries(getMachineCostAt(m, owned - i)).forEach(([id, amt]) => { refund[id] = (refund[id] || 0) + Math.floor(amt * 0.75); });
    }
    return { actual, refund };
  }

  function salvageMachine(id, qty) {
    const m = registry.machines.find(x => x.id === id); if (!m) return false;
    const { actual, refund } = getSalvageRefund(m, qty); if (actual <= 0) return false;
    state.machines[m.id] = Math.max(0, (state.machines[m.id] || 0) - actual);
    Object.entries(refund).forEach(([resId, amt]) => addRes(resId, amt));
    state.stats.salvaged += actual;
    saveGame(false);
    if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Salvaged ${actual}x ${m.name} (75% refunded)`); }
    return true;
  }

  // --- ACT I & II SYSTEMS ---
  function getMobFarmStats() {
    const mf = state.systems.mobFarm, unlocked = !!state.upgrades.mob_farm_unlock;
    const farmGem = getGemBonus('mob_farm');
    const spawnRate = unlocked ? (0.35 + mf.dreadfulDirt * 0.45) * (1 + mf.fans * 0.25) * farmGem : 0;
    const dps = unlocked ? (12 + mf.masherSharpness * 14) * (1 + mf.fans * 0.15) * getGemBonus('boss_dps') : 0;
    const lootMult = (1 + mf.masherLooting * 0.55) * farmGem;
    const skullChance = Math.min(0.45, 0.02 + mf.masherBeheading * 0.06);
    return { unlocked, spawnRate, dps, lootMult, skullChance };
  }

  function getBossDPS() {
    const base = Math.max(25, getMobFarmStats().dps);
    return base * getMultiplier('boss_dps') * (1 + (state.systems.forge.tier - 1) * 0.25);
  }

  function getMobFarmUpgradeCost(key) {
    const mf = state.systems.mobFarm;
    if (key === 'dreadfulDirt') { const lv = mf.dreadfulDirt; return { dirt: Math.ceil(16 * Math.pow(1.35, lv)), rotten_flesh: Math.ceil(12 * Math.pow(1.4, lv)), bone: Math.ceil(8 * Math.pow(1.4, lv)) }; }
    if (key === 'fans') { const lv = mf.fans; return { iron: Math.ceil(12 * Math.pow(1.35, lv)), redstone: Math.ceil(14 * Math.pow(1.35, lv)) }; }
    if (key === 'masherSharpness') { const lv = mf.masherSharpness; return { iron: Math.ceil(18 * Math.pow(1.38, lv)), diamond: Math.ceil(2 * Math.pow(1.35, lv)) }; }
    if (key === 'masherLooting') { const lv = mf.masherLooting; return { gold: Math.ceil(14 * Math.pow(1.38, lv)), lapis: Math.ceil(20 * Math.pow(1.38, lv)) }; }
    if (key === 'masherBeheading') { const lv = mf.masherBeheading; return { iron: Math.ceil(24 * Math.pow(1.4, lv)), obsidian: Math.ceil(6 * Math.pow(1.35, lv)) }; }
    if (key === 'hopper') return { iron: 20, ender_pearl: 4, obsidian: 4 };
    return {};
  }

  function buyMobFarmUpgrade(key) {
    const cost = getMobFarmUpgradeCost(key); if (!spendCost(cost)) return false;
    if (key === 'hopper') state.systems.mobFarm.hopper = true;
    else state.systems.mobFarm[key] = (state.systems.mobFarm[key] || 0) + 1;
    saveGame(false); if (window.ATM_UI) { if (key === 'hopper') ATM_UI.markDirty(); else ATM_UI.updateLiveValues(); } return true;
  }

  function startGateway(gwId) {
    const gw = GATEWAYS[gwId]; if (!gw || state.systems.gateway.activeId || !spendCost(gw.cost)) return false;
    state.systems.gateway.activeId = gwId; state.systems.gateway.wave = 1; state.systems.gateway.progress = 0;
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Opened ${gw.name}!`); }
    return true;
  }

  function getHnnTier(xp) {
    if (xp >= 2400) return { name: 'Self-Aware', mult: 3.5, next: null };
    if (xp >= 1000) return { name: 'Superior', mult: 2.2, next: 2400 };
    if (xp >= 360) return { name: 'Advanced', mult: 1.4, next: 1000 };
    if (xp >= 100) return { name: 'Basic', mult: 0.8, next: 360 };
    return { name: 'Faulty', mult: 0.35, next: 100 };
  }

  function toggleHnnModel(id) { if (state.systems.hnn[id]) { state.systems.hnn[id].active = !state.systems.hnn[id].active; saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); } }

  function getBeeGeneCost(type) {
    if (type === 'productivity') {
      const lv = state.systems.bees.productivityGene;
      if (lv >= 3) return null;
      return { honeycomb: Math.ceil(120 * Math.pow(3, lv)), draconic_dust: Math.ceil(15 * Math.pow(2.5, lv)) };
    }
    if (type === 'metaturnal') return state.systems.bees.metaturnal ? null : { honeycomb: 250, ender_pearl: 40 };
    return null;
  }

  function spliceBeeGene(type) {
    const cost = getBeeGeneCost(type);
    if (!cost || !spendCost(cost)) return false;
    if (type === 'productivity') state.systems.bees.productivityGene++;
    else if (type === 'metaturnal') state.systems.bees.metaturnal = true;
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast('Bee Gene Spliced!'); } return true;
  }

  function setFissionBurn(val) {
    state.systems.fission.burnRate = Math.max(1, Math.min(25, Number(val)));
    state.systems.fission.scrammed = false; state.systems.fission.scramReason = '';
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty();
  }

  const OCCULT_REPAIR_COST = { spirit_attuned_gem: 6, iron: 40 };
  const ATM_STAR_ALLOY_COST = { alloy_vib_atm: 16, alloy_uno_atm: 16, alloy_uno_vib: 16, nether_star: 216 };
  const FORGE_CHARGE_COSTS = { aureal: { aureal: 50 }, souls: { mob_essence: 200 }, blood: { evil_blood: 5000 }, xp: { liquid_xp: 5000 } };
  const FORGE_CRYSTAL_COST = { diamond: 40, iesnium: 20 };

  function repairOccultismMiner() {
    if (state.systems.occultism.durability >= 99.9 || !spendCost(OCCULT_REPAIR_COST)) return false;
    state.systems.occultism.durability = 100; saveGame(false);
    if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast('Demon Miner Repaired'); } return true;
  }

  // --- ACT III SYSTEMS ---
  // 1. Hephaestus Forge (4-Essence Infusion + Rituals)
  function chargeForgeEssence(type) {
    const f = state.systems.forge, cap = f.tier * 500, cost = FORGE_CHARGE_COSTS[type];
    if (!cost || f[type] >= cap || !spendCost(cost)) return false;
    f[type] = Math.min(cap, f[type] + 100);
    saveGame(false); if (window.ATM_UI) ATM_UI.updateLiveValues(); return true;
  }

  function runForgeRitual(ritual) {
    const f = state.systems.forge;
    if (ritual === 'runic_crystal') {
      if (f.aureal < 150 || f.souls < 150 || f.blood < 150 || f.xp < 150) return false;
      if (!spendCost({ diamond: 40, iesnium: 20 })) return false;
      f.aureal -= 150; f.souls -= 150; f.blood -= 150; f.xp -= 150;
      addRes('runic_crystal', 1);
      if (window.ATM_UI) ATM_UI.showToast('🔮 Forged 1x Runic Attuned Crystal!');
    } else if (ritual === 'upgrade_tier') {
      if (f.tier >= 5) return false;
      const reqEss = f.tier * 300;
      if (f.aureal < reqEss || f.souls < reqEss || f.blood < reqEss || f.xp < reqEss) return false;
      f.aureal -= reqEss; f.souls -= reqEss; f.blood -= reqEss; f.xp -= reqEss;
      f.tier++;
      if (window.ATM_UI) ATM_UI.showToast(`🔨 Hephaestus Forge Upgraded to Tier ${f.tier}! (+15% All Speed & +25% Boss DPS)`);
    }
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); return true;
  }

  function toggleForgeAutoCrystal() {
    if (!state.upgrades.forge_autofeeder) return false;
    state.systems.forge.autoCrystal = !state.systems.forge.autoCrystal;
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); return true;
  }

  // 2. Just Dire Things Paradox Machine (Duplicate rare resource using Time Charge + Instability)
  function triggerParadoxDupe(resId) {
    const p = state.systems.paradox;
    if (p.lockedSec > 0 || state.qol.timeBottleSec < 120 || !spendCost({ paradox_cell: 4 })) return false;
    const cur = res(resId);
    if (cur < 1) return false;
    state.qol.timeBottleSec -= 120;
    const gain = Math.max(2, Math.min(Math.floor(cur * 0.25), 25));
    addRes(resId, gain);
    p.instability += 38;
    if (p.instability >= 100) {
      p.instability = 100;
      p.lockedSec = 180; // Safe cooldown lock instead of world griefing
      if (window.ATM_UI) ATM_UI.showToast(`⚠️ Paradox Overheat! Duplicated +${gain}, cooling for 3m.`);
    } else {
      if (window.ATM_UI) ATM_UI.showToast(`🌀 Paradox Duplicated +${gain} ${registry.resources[resId]?.name || resId}!`);
    }
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); return true;
  }

  // 3. Dimensional Boss Raids (DPS-scaled)
  function startRaid(raidId) {
    const rd = RAIDS[raidId];
    if (!rd || state.systems.raid.activeId) return false;
    if (rd.req && !state.upgrades[rd.req]) return false;
    if (!spendCost(rd.cost)) return false;
    state.systems.raid.activeId = raidId;
    state.systems.raid.progress = 0;
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Started Raid: ${rd.name}`); }
    return true;
  }

  function toggleRaidRepeat() {
    state.systems.raid.autoRepeat = !state.systems.raid.autoRepeat;
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty();
  }

  // 4. Runic Star Altar (Ch 12)
  function craftStarComponent(compId) {
    const c = STAR_COMPONENTS.find(x => x.id === compId);
    if (!c || !spendCost(c.cost)) return false;
    state.systems.starAltar.forged[compId] = (state.systems.starAltar.forged[compId] || 0) + 1;
    saveGame(false); if (window.ATM_UI) { ATM_UI.updateLiveValues(); }
    return true;
  }

  function forgeAtmStar() {
    const forged = state.systems.starAltar.forged;
    if (!STAR_COMPONENTS.every(c => (forged[c.id] || 0) >= 1)) return false;
    const alloyCost = { alloy_vib_atm: 16, alloy_uno_atm: 16, alloy_uno_vib: 16, nether_star: 216 };
    if (!spendCost(alloyCost)) return false;
    STAR_COMPONENTS.forEach(c => { forged[c.id]--; });
    addRes('atm_star', 1);
    saveGame(true);
    if (window.ATM_UI) {
      ATM_UI.markDirty();
      ATM_UI.openModal('⭐ THE ATM STAR FORGED!', '<p class="card-desc">Congratulations! You have unified 20+ mods across 12 chapters at the Runic Star Altar to forge <strong>The ATM Star</strong>. You have now unlocked the <strong>Creative Energy Cube</strong> and <strong>Starry Bee</strong> post-game loop toward the 18x ATM Star Block!</p>');
    }
    return true;
  }

  // QoL: AE2 Queue & Time-in-a-Bottle
  function addAe2Queue(machineId, delta = 1) {
    if (!state.upgrades.ae2_autocraft_qol) return false;
    const owned = state.machines[machineId] || 0;
    const ex = state.qol.ae2Queue.find(q => q.id === machineId);
    if (ex) ex.targetCount += delta; else state.qol.ae2Queue.push({ id: machineId, targetCount: owned + delta });
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast('Queued in AE2 Auto-Builder'); } return true;
  }
  function clearAe2Queue() { state.qol.ae2Queue = []; saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); }
  function applyTimeBoost(machineId) {
    if (state.qol.timeBottleSec < 60) return false;
    state.qol.timeBottleSec -= 60;
    state.qol.boosts[machineId] = (state.qol.boosts[machineId] || 0) + 60;
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast('⏳ 4x Boost (+60s)!'); } return true;
  }

  function simulateStep(dt) {
    const rates = {}, telemetry = {}, subTel = { mobFarm: {}, hnn: {}, hnnCons: {} };

    // Functional Creative Items (Ch 13)
    if (state.upgrades.creative_fluid_tank) {
      Object.values(registry.resources).forEach(r => {
        if (r.type === 'fluid' && state.discovered[r.id]) state.resources[r.id] = getCap(r.id);
      });
    }
    if ((state.machines.creative_vending || 0) > 0 && state.systems.mi.vendingTarget && state.systems.mi.vendingTarget !== 'atm_star') {
      const vt = state.systems.mi.vendingTarget;
      state.resources[vt] = getCap(vt);
      state.discovered[vt] = true;
    }

    // Hephaestus Forge Auto-Feeder & Auto-Crystal Crafting (Ch 9 QoL)
    if (state.upgrades.forge_autofeeder) {
      const f = state.systems.forge, cap = f.tier * 500, step = 12 * dt;
      if (f.aureal < cap && res('aureal') >= step * 0.5) { state.resources.aureal -= step * 0.5; f.aureal = Math.min(cap, f.aureal + step); }
      if (f.souls < cap && res('mob_essence') >= step * 2) { state.resources.mob_essence -= step * 2; f.souls = Math.min(cap, f.souls + step); }
      if (f.blood < cap && res('evil_blood') >= step * 50) { state.resources.evil_blood -= step * 50; f.blood = Math.min(cap, f.blood + step); }
      if (f.xp < cap && res('liquid_xp') >= step * 50) { state.resources.liquid_xp -= step * 50; f.xp = Math.min(cap, f.xp + step); }
      if (f.autoCrystal && f.aureal >= 150 && f.souls >= 150 && f.blood >= 150 && f.xp >= 150 && res('runic_crystal') < getCap('runic_crystal') && spendCost(FORGE_CRYSTAL_COST)) {
        f.aureal -= 150; f.souls -= 150; f.blood -= 150; f.xp -= 150;
        addRes('runic_crystal', 1);
      }
    }

    if (state.upgrades.jdt_time_bottle || state.upgrades.ars_source_qol) {
      state.qol.timeBottleSec = Math.min(14400, (state.qol.timeBottleSec || 0) + dt * 0.20);
    }
    Object.keys(state.qol.boosts).forEach(mid => { state.qol.boosts[mid] -= dt; if (state.qol.boosts[mid] <= 0) delete state.qol.boosts[mid]; });

    // Cool down Paradox Instability
    const px = state.systems.paradox;
    if (px.lockedSec > 0) px.lockedSec = Math.max(0, px.lockedSec - dt);
    if (px.instability > 0) px.instability = Math.max(0, px.instability - dt * 0.55);

    // Create SU
    let genSU = 0, useSU = 0; const rpm = state.systems.createRPM || 1;
    registry.machines.forEach(m => {
      const c = state.machines[m.id] || 0; if (c <= 0 || state.paused[m.id]) return;
      if (m.suGen) genSU += m.suGen * c; if (m.suUse) useSU += m.suUse * c * rpm;
    });
    const overstressed = useSU > genSU && useSU > 0;
    kineticInfo = { genSU, useSU, overstressed };

    // AE2 Channels (per active machine copy)
    let maxCh = 8 + (state.upgrades.ae2_controller ? 24 : 0) + (state.upgrades.ae2_p2p ? 64 : 0), usedCh = 0;
    registry.machines.forEach(m => { const c = state.machines[m.id] || 0; if (m.ae2Channels && c > 0 && !state.paused[m.id]) usedCh += m.ae2Channels * c; });
    ae2Info = { usedCh, maxCh };

    // Forge Energy (FE/s) — Fission SCRAM kills FE & burnRate scales FE
    let genFE = 0, useFE = 0;
    registry.machines.forEach(m => {
      const c = state.machines[m.id] || 0; if (c <= 0 || state.paused[m.id] || !m.feGen) return;
      if (m.isFission && state.systems.fission.scrammed) return;
      const burnMult = m.isFission ? state.systems.fission.burnRate : 1;
      let eff = 1;
      if (m.consumes) Object.entries(m.consumes).forEach(([id, r]) => { const need = r * c * burnMult * dt; if (need > 0) eff = Math.min(eff, res(id) / need); });
      genFE += m.feGen * c * burnMult * Math.max(0, Math.min(1, eff)) * getMultiplier('fe_gen');
    });
    registry.machines.forEach(m => { const c = state.machines[m.id] || 0; if (c > 0 && !state.paused[m.id] && m.feUse) useFE += m.feUse * c; });
    const feEff = useFE > 0 ? Math.min(1, genFE / useFE) : 1;
    feInfo = { genFE, useFE, eff: feEff };

    // PneumaticCraft Pressure (scales with active Compressors, Assembly load & FE)
    const compC = state.paused.pnc_compressor ? 0 : (state.machines.pnc_compressor || 0);
    const pncLoad = state.paused.pnc_assembly ? 0 : (state.machines.pnc_assembly || 0) * 1.6;
    const maxBar = state.upgrades.pnc_high_pressure ? 10.0 : 5.0;
    const bar = compC > 0 ? Math.min(maxBar, Math.max(0, ((compC * 2.5) - pncLoad * 0.65) * feEff)) : 0;
    pncInfo = { bar, maxBar };

    const meshMode = state.systems.meshMode || 'balanced';
    const meshSpeedMod = meshMode === 'efficiency' ? 1.5 : (meshMode === 'fortune' ? 0.75 : 1.0);
    const meshYieldMod = meshMode === 'fortune' ? 1.45 : (meshMode === 'efficiency' ? 0.85 : 1.0);
    const beeGeneMult = [1.0, 1.35, 1.75, 2.25][state.systems.bees.productivityGene || 0] * (state.systems.bees.metaturnal ? 1.25 : 1.0);

    // Run Machines
    registry.machines.forEach(m => {
      const count = state.machines[m.id] || 0; if (count <= 0) return;
      if (state.paused[m.id]) { telemetry[m.id] = { eff: 0, bottleneck: 'Paused', prod: {}, cons: {} }; return; }
      if (m.suUse && overstressed) { telemetry[m.id] = { eff: 0, bottleneck: 'Overstressed', prod: {}, cons: {} }; return; }
      if (m.ae2Channels && usedCh > maxCh) { telemetry[m.id] = { eff: 0, bottleneck: `AE2 Ch (${usedCh}/${maxCh})`, prod: {}, cons: {} }; return; }
      if (m.isFission && state.systems.fission.scrammed) { telemetry[m.id] = { eff: 0, bottleneck: `SCRAM`, prod: {}, cons: {} }; return; }
      if (m.isOccultMiner && !state.systems.occultism.eternalStella && state.systems.occultism.durability <= 0) { telemetry[m.id] = { eff: 0, bottleneck: 'Broken (Repair in 🎛️)', prod: {}, cons: {} }; return; }

      let speedMult = getMultiplier(m.tag || m.id) * getMultiplier('all_machines');
      if (state.qol.boosts[m.id]) speedMult *= 4;
      if (m.suUse) speedMult *= rpm;
      if (m.isSieve) speedMult *= meshSpeedMod;
      if (m.isBee) speedMult *= beeGeneMult * getGemBonus('bio_prod');
      if (m.mod === 'Mystical Agriculture') speedMult *= getGemBonus('bio_prod');
      if (m.usesPressure) speedMult *= Math.max(0.2, bar / 2.5);
      if (m.isFission) speedMult *= state.systems.fission.burnRate;
      if (m.miRamp) speedMult *= (1 + 7 * (state.systems.mi.ramp[m.id] || 0));

      let eff = 1, bottleneck = null;
      if (m.feUse && feEff < 0.999) { eff = Math.min(eff, feEff); bottleneck = `Low FE (${Math.round(feEff * 100)}%)`; }
      if (m.consumes) {
        Object.entries(m.consumes).forEach(([id, rate]) => {
          const needed = rate * count * speedMult * dt;
          if (needed > 0) {
            const ratio = res(id) / needed;
            if (ratio < eff) { eff = ratio; bottleneck = 'Low ' + (registry.resources[id]?.name || id); }
          }
        });
      }
      if (m.isFission && eff < 0.5) {
        state.systems.fission.scrammed = true; state.systems.fission.scramReason = bottleneck || 'Low Coolant';
        telemetry[m.id] = { eff: 0, bottleneck: `SCRAM`, prod: {}, cons: {} }; return;
      }
      const isFull = !!(m.produces && eff > 0 && Object.keys(m.produces).every(id => res(id) >= getCap(id) - 1e-6));
      if (isFull) { eff = 0; bottleneck = null; }

      eff = Math.max(0, Math.min(1, eff));
      const prodMap = {}, consMap = {};
      if (eff > 0) {
        if (m.isOccultMiner && !state.systems.occultism.eternalStella) state.systems.occultism.durability = Math.max(0, state.systems.occultism.durability - dt * 0.15 * count);
        if (m.consumes) Object.entries(m.consumes).forEach(([id, rate]) => {
          const used = rate * count * speedMult * eff;
          state.resources[id] = Math.max(0, res(id) - used * dt);
          rates[id] = (rates[id] || 0) - used; consMap[id] = used;
        });
        if (m.produces) Object.entries(m.produces).forEach(([id, rate]) => {
          let outMult = (m.outputTag ? getMultiplier(m.outputTag) : 1) * (m.isSieve ? meshYieldMod : 1);
          const gained = rate * count * speedMult * outMult * eff;
          addRes(id, gained * dt);
          rates[id] = (rates[id] || 0) + gained; prodMap[id] = gained;
        });
      }
      if (m.miRamp && !isFull) {
        const curR = state.systems.mi.ramp[m.id] || 0;
        state.systems.mi.ramp[m.id] = eff >= 0.95 ? Math.min(1, curR + dt / 900) : Math.max(0, curR - dt * 0.02);
      }
      telemetry[m.id] = { eff, full: isFull, bottleneck: (!isFull && eff < 0.99) ? bottleneck : null, prod: prodMap, cons: consMap };
    });

    // Mob Farm & Gateways
    const mf = state.systems.mobFarm, mfStats = getMobFarmStats();
    if (mfStats.unlocked && mf.active) {
      const mobsKilled = mfStats.spawnRate * dt; mf.kills += mobsKilled; const lm = mfStats.lootMult;
      const drops = { rotten_flesh: mobsKilled * 0.7 * lm, bone: mobsKilled * 0.55 * lm, string: mobsKilled * 0.5 * lm, gunpowder: mobsKilled * 0.45 * lm, ender_pearl: mobsKilled * 0.14 * lm, mob_essence: mobsKilled * 1.2 * lm, wither_skull: mobsKilled * mfStats.skullChance };
      if (mf.hopper) drops.liquid_xp = mobsKilled * 18 * lm;
      Object.entries(drops).forEach(([id, amt]) => { if (amt > 0) { addRes(id, amt); const rps = amt / dt; rates[id] = (rates[id] || 0) + rps; subTel.mobFarm[id] = (subTel.mobFarm[id] || 0) + rps; } });

      const gwState = state.systems.gateway;
      if (gwState.activeId) {
        const gw = GATEWAYS[gwState.activeId], waveHp = gw.baseHp * Math.pow(1.45, gwState.wave - 1);
        gwState.progress += mfStats.dps * dt;
        if (gwState.progress >= waveHp) {
          gwState.progress -= waveHp;
          if (gwState.wave < gw.waves) gwState.wave++;
          else {
            Object.entries(gw.reward).forEach(([id, amt]) => addRes(id, amt));
            gwState.clears[gw.id] = (gwState.clears[gw.id] || 0) + 1;
            const gDrop = gw.id === 'blaze' ? rollGemDrop(0, 1) : gw.id === 'enderman' ? rollGemDrop(1, 2) : rollGemDrop(2, 3);
            gwState.activeId = null; gwState.wave = 0; gwState.progress = 0;
            if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Cleared ${gw.name}! +${gDrop}`); }
          }
        }
      }
    }

    // Ch 10: Dimensional Boss Raids (DPS-scaled)
    const rState = state.systems.raid;
    if (rState.activeId) {
      const rd = RAIDS[rState.activeId];
      rState.progress += getBossDPS() * dt;
      if (rState.progress >= rd.hp) {
        Object.entries(rd.reward).forEach(([id, amt]) => addRes(id, amt));
        rState.clears[rd.id] = (rState.clears[rd.id] || 0) + 1;
        const rDrop = rd.id === 'mining_dim' ? rollGemDrop(1, 2) : rd.id === 'nether_bastion' ? rollGemDrop(2, 2) : rd.id === 'end_highlands' ? rollGemDrop(2, 3) : rollGemDrop(3, 3);
        if (rState.autoRepeat && spendCost(rd.cost)) {
          rState.progress = 0;
        } else {
          rState.activeId = null; rState.progress = 0;
          if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Raid Complete! +${rDrop}`); }
        }
      }
    }

    // HNN Simulation Chambers (requires Clay, Iron & Sand Prediction Matrices + FE + AE2 Ch)
    const simCount = state.machines.hnn_sim_chamber || 0;
    const activeHnn = Object.entries(HNN_MODELS).filter(([id]) => state.systems.hnn[id]?.active);
    if (simCount > 0 && !state.paused.hnn_sim_chamber && activeHnn.length > 0) {
      let hEff = feEff, hBn = feEff < 0.999 ? `Low FE (${Math.round(feEff * 100)}%)` : null;
      if (usedCh > maxCh) { hEff = 0; hBn = `AE2 Ch (${usedCh}/${maxCh})`; }
      else {
        Object.entries(HNN_UPKEEP).forEach(([rid, rRate]) => {
          const need = rRate * simCount * activeHnn.length * dt;
          if (need > 0) {
            const ratio = res(rid) / need;
            if (ratio < hEff) { hEff = ratio; hBn = 'Low ' + (registry.resources[rid]?.name || rid); }
          }
        });
      }
      hEff = Math.max(0, Math.min(1, hEff));
      hnnInfo = { eff: hEff, bottleneck: hEff < 0.99 ? hBn : null, activeCount: activeHnn.length };
      if (hEff > 0) {
        Object.entries(HNN_UPKEEP).forEach(([rid, rRate]) => {
          const used = rRate * simCount * activeHnn.length * hEff;
          state.resources[rid] = Math.max(0, res(rid) - used * dt);
          rates[rid] = (rates[rid] || 0) - used;
          subTel.hnnCons[rid] = (subTel.hnnCons[rid] || 0) + used;
        });
        activeHnn.forEach(([id, def]) => {
          const ms = state.systems.hnn[id];
          ms.xp += dt * simCount * 0.18 * hEff;
          const out = def.baseRate * simCount * getHnnTier(ms.xp).mult * hEff;
          addRes(def.prod, out * dt);
          rates[def.prod] = (rates[def.prod] || 0) + out;
          subTel.hnn[def.prod] = (subTel.hnn[def.prod] || 0) + out;
        });
      }
    } else {
      hnnInfo = { eff: 1, bottleneck: null, activeCount: activeHnn.length };
    }

    // AE2 Auto-Buy Queue
    if (state.upgrades.ae2_autocraft_qol && state.qol.ae2Queue.length > 0) {
      const job = state.qol.ae2Queue[0], m = registry.machines.find(x => x.id === job.id);
      if (!m || (state.machines[job.id] || 0) >= job.targetCount) state.qol.ae2Queue.shift();
      else if (spendCost(getBulkMachineCost(m, 1))) { state.machines[m.id] = (state.machines[m.id] || 0) + 1; if (window.ATM_UI) ATM_UI.markDirty(); }
    }

    netRates = rates; machineTelemetry = telemetry; subsystemTelemetry = subTel; state.stats.totalPlaySec += dt;
  }

  function runOfflineSimulation(elapsedSec, showSummary = true) {
    if (elapsedSec < 5) return;
    const before = { ...state.resources };
    const chunks = Math.min(600, Math.max(20, Math.ceil(elapsedSec / 10)));
    for (let i = 0; i < chunks; i++) simulateStep(elapsedSec / chunks);
    state.stats.offlineSec += elapsedSec; saveGame(false);
    if (window.ATM_UI) {
      ATM_UI.markDirty();
      if (showSummary) {
        const gains = [];
        Object.keys(state.resources).forEach(id => {
          const diff = res(id) - (before[id] || 0), r = registry.resources[id];
          if (diff >= 0.5 && r) gains.push(`<li><strong>${r.icon} ${r.name}:</strong> +${fmt(diff)}${res(id) >= getCap(id) - 0.01 ? ' <span style="color:var(--gold)">(MAX)</span>' : ''}</li>`);
        });
        ATM_UI.openModal(`Offline Progress (${fmtETA(elapsedSec)})`, gains.length ? `<ul style="margin:4px 0;padding-left:18px;">${gains.join('')}</ul>` : `<p class="card-desc">No passive machines produced resources yet.</p>`);
      }
    }
  }

  function doAction(id) {
    const a = registry.actions.find(x => x.id === id);
    if (!a || !isUnlocked(a) || !hasCost(a.cost)) return false;
    spendCost(a.cost);
    const mult = getMultiplier(a.tag || a.id);
    const gained = {};
    Object.entries(a.produces).forEach(([resId, amt]) => {
      let actual = 0;
      if (typeof amt === 'object' && amt.chance) { const e = amt.amount * amt.chance * mult, g = Math.floor(e); actual = addRes(resId, g + (Math.random() < (e - g) ? 1 : 0)); }
      else actual = addRes(resId, amt * mult);
      if (actual > 0) gained[resId] = actual;
    });
    state.stats.clicks++;
    if (window.ATM_UI) {
      ATM_UI.updateLiveValues();
      if (ATM_UI.flashResourceGains) ATM_UI.flashResourceGains(gained);
    }
    return gained;
  }

  function buyMachine(id) {
    const m = registry.machines.find(x => x.id === id); if (!m || !isUnlocked(m)) return false;
    const mode = state.ui.buyMode, qty = mode === 'max' ? Math.max(1, getMaxAffordable(m)) : mode;
    if (!spendCost(getBulkMachineCost(m, qty))) return false;
    const prevOwned = state.machines[m.id] || 0;
    state.machines[m.id] = prevOwned + qty;
    saveGame(false);
    if (window.ATM_UI) {
      if (prevOwned === 0) ATM_UI.markDirty();
      else ATM_UI.updateLiveValues();
    }
    return qty;
  }

  function togglePause(id) { state.paused[id] = !state.paused[id]; saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); }

  function buyUpgrade(id) {
    const u = registry.upgrades.find(x => x.id === id);
    if (!u || state.upgrades[u.id] || !isUnlocked(u) || !spendCost(u.cost)) return false;
    state.upgrades[u.id] = true;
    if (u.id === 'drawer_void') state.qol.smartVoid = true;
    if (u.id === 'eternal_stella') state.systems.occultism.eternalStella = true;
    saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); return true;
  }

  function isQuestReady(q) {
    if (state.quests[q.id]) return false;
    if (q.checkRes && !Object.entries(q.checkRes).every(([id, amt]) => res(id) >= amt)) return false;
    if (q.checkMachines && !Object.entries(q.checkMachines).every(([id, amt]) => (state.machines[id] || 0) >= amt)) return false;
    if (q.checkUpgrades && !q.checkUpgrades.every(id => state.upgrades[id])) return false;
    if (q.checkGateway && (state.systems.gateway.clears[q.checkGateway] || 0) < 1) return false;
    return true;
  }

  function claimQuest(id) {
    const q = registry.quests.find(x => x.id === id); if (!q || !isQuestReady(q)) return false;
    state.quests[q.id] = true;
    if (q.reward) Object.entries(q.reward).forEach(([resId, amt]) => addRes(resId, amt));
    saveGame(false); if (window.ATM_UI) { ATM_UI.markDirty(); ATM_UI.showToast(`Quest Complete: ${q.title}`); } return true;
  }

  function migrateSave(parsed) {
    const base = createDefaultState();
    const merged = {
      ...base, ...parsed, version: 15,
      resources: { ...(parsed.resources || {}) }, discovered: { ...(parsed.discovered || {}) },
      machines: { ...(parsed.machines || {}) }, paused: { ...(parsed.paused || {}) },
      upgrades: { ...(parsed.upgrades || {}) }, quests: { ...(parsed.quests || {}) },
      systems: {
        ...base.systems, ...(parsed.systems || {}),
        mobFarm: { ...base.systems.mobFarm, ...((parsed.systems && parsed.systems.mobFarm) || {}) },
        gateway: { ...base.systems.gateway, ...((parsed.systems && parsed.systems.gateway) || {}) },
        hnn: { ...base.systems.hnn, ...((parsed.systems && parsed.systems.hnn) || {}) },
        bees: { ...base.systems.bees, ...((parsed.systems && parsed.systems.bees) || {}) },
        fission: { ...base.systems.fission, ...((parsed.systems && parsed.systems.fission) || {}) },
        occultism: { ...base.systems.occultism, ...((parsed.systems && parsed.systems.occultism) || {}) },
        forge: { ...base.systems.forge, ...((parsed.systems && parsed.systems.forge) || {}) },
        paradox: { ...base.systems.paradox, ...((parsed.systems && parsed.systems.paradox) || {}) },
        raid: { ...base.systems.raid, ...((parsed.systems && parsed.systems.raid) || {}) },
        starAltar: { ...base.systems.starAltar, ...((parsed.systems && parsed.systems.starAltar) || {}) },
        apoth: { inv: { ...((parsed.systems && parsed.systems.apoth && parsed.systems.apoth.inv) || {}) }, slots: { ...base.systems.apoth.slots, ...((parsed.systems && parsed.systems.apoth && parsed.systems.apoth.slots) || {}) } },
        mi: { ramp: { ...((parsed.systems && parsed.systems.mi && parsed.systems.mi.ramp) || {}) }, vendingTarget: (parsed.systems && parsed.systems.mi && parsed.systems.mi.vendingTarget) || null }
      },
      qol: { ...base.qol, ...(parsed.qol || {}) }, ui: { ...base.ui, ...(parsed.ui || {}) }, stats: { ...base.stats, ...(parsed.stats || {}) }
    };
    Object.keys(merged.resources).forEach(id => { if (merged.resources[id] > 0) merged.discovered[id] = true; });
    if ((merged.machines.occult_miner || 0) > 0 || (merged.resources.iesnium || 0) > 0) merged.upgrades.occult_ritual_tech = true;
    if ((merged.machines.ma_infuser || 0) > 0) merged.upgrades.ma_lilypads = true;
    if ((merged.machines.hnn_sim_chamber || 0) > 0) merged.upgrades.ae2_controller = true;
    return merged;
  }

  function saveGame(toast = false) { state.lastTick = Date.now(); try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); if (toast && window.ATM_UI) ATM_UI.showToast('Game Saved'); } catch (e) {} }
  function loadGame() {
    try {
      let raw = localStorage.getItem(SAVE_KEY);
      if (!raw) { for (const k of LEGACY_KEYS) { raw = localStorage.getItem(k); if (raw) break; } }
      if (raw) { state = migrateSave(JSON.parse(raw)); const el = (Date.now() - (state.lastTick || Date.now())) / 1000; if (el > 10) runOfflineSimulation(el, true); }
    } catch (e) {}
  }
  function exportBase64() { saveGame(false); return btoa(unescape(encodeURIComponent(JSON.stringify(state)))); }
  function importBase64(code) { state = migrateSave(JSON.parse(decodeURIComponent(escape(atob(code.trim()))))); saveGame(true); if (window.ATM_UI) ATM_UI.markDirty(); }
  function hardReset() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} state = createDefaultState(); if (window.ATM_UI) ATM_UI.markDirty(); }

  function runSelfTest() {
    const backup = JSON.stringify(state), results = [];
    try {
      state = createDefaultState();
      results.push({ name: '1. All 13 Chapters Registered', pass: registry.chapters.length === 13 });
      doAction('chop_tree');
      results.push({ name: '2. Manual Action + 10d+ ETA', pass: res('wood') === 2 && fmtETA(15 * 86400) === '10d+' });

      state.resources.wood = 40; state.resources.cobble = 40; state.discovered.cobble = true;
      buyMachine('cobble_gen');
      const preSalv = res('cobble');
      salvageMachine('cobble_gen', 1);
      results.push({ name: '3. Build + 75% Salvage Refund', pass: (state.machines.cobble_gen || 0) === 0 && res('cobble') > preSalv });

      state.upgrades.mob_farm_unlock = true; state.systems.mobFarm.hopper = true;
      simulateStep(5);
      results.push({ name: '4. Mob Farm (String + Liquid XP)', pass: res('string') > 0 && res('liquid_xp') > 0 });

      state.machines.create_waterwheel = 1; state.machines.create_washer = 4; state.systems.createRPM = 4;
      simulateStep(1);
      results.push({ name: '5. Create SU Overstress', pass: kineticInfo.overstressed === true });

      state.machines.mek_wind_gen = 6; state.machines.hnn_sim_chamber = 1; state.systems.hnn.blaze.active = true;
      state.resources.clay = 40; state.resources.iron = 40; state.resources.sand = 40;
      simulateStep(5);
      results.push({ name: '6. HNN Matrix Upkeep (Clay) + Telemetry', pass: res('blaze_rod') > 0 && res('clay') < 40 && (subsystemTelemetry.hnnCons.clay || 0) > 0 });

      state.upgrades.ae2_autocraft_qol = true; state.upgrades.jdt_time_bottle = true;
      state.qol.timeBottleSec = 120;
      addAe2Queue('cobble_gen', 1);
      simulateStep(1);
      applyTimeBoost('cobble_gen');
      results.push({ name: '7. AE2 Queue + Time-in-a-Bottle', pass: (state.machines.cobble_gen || 0) === 1 && state.qol.boosts.cobble_gen > 0 });

      state.systems.forge = { tier: 1, aureal: 200, souls: 200, blood: 200, xp: 200 };
      state.resources.diamond = 50; state.resources.iesnium = 30;
      runForgeRitual('runic_crystal');
      results.push({ name: '8. Hephaestus Forge Ritual', pass: res('runic_crystal') === 1 });

      state.upgrades.act3_unlock = true; state.resources.netherite = 20; state.resources.coal = 400;
      startRaid('mining_dim'); simulateStep(250);
      state.qol.timeBottleSec = 300; state.resources.paradox_cell = 10; state.resources.antimatter = 10;
      triggerParadoxDupe('antimatter');
      results.push({ name: '9. Boss Raid + Paradox Dupe', pass: (state.systems.raid.clears.mining_dim || 0) >= 1 && res('antimatter') > 10 });

      STAR_COMPONENTS.forEach(c => { state.systems.starAltar.forged[c.id] = 1; });
      state.resources.alloy_vib_atm = 20; state.resources.alloy_uno_atm = 20; state.resources.alloy_uno_vib = 20; state.resources.nether_star = 250;
      forgeAtmStar();
      const dec = JSON.parse(decodeURIComponent(escape(atob(exportBase64()))));
      results.push({ name: '10. ATM Star + Save v15 Round-Trip', pass: res('atm_star') === 1 && dec.version === 15 });

      awardGem('earth', 0); awardGem('earth', 0); awardGem('earth', 0);
      fuseGem('earth:0');
      socketGem('core', 'earth:1');
      results.push({ name: '11. Apotheosis Gem Fusion & Socket', pass: state.systems.apoth.slots.core === 'earth:1' && getGemBonus('all_machines') > 1.05 });

      setPinnedGoal({ type: 'upgrade', id: 'wood_crook' });
      const ps = getPinnedGoalStatus();
      const bn = getTopBottlenecks(3);
      results.push({ name: '12. Pinned Goal + Bottleneck Scan', pass: !!ps && Array.isArray(bn) });

      state.upgrades.creative_fluid_tank = true; state.discovered.water = true;
      state.machines.creative_vending = 1; setCreativeVendingTarget('iron');
      simulateStep(1);
      results.push({ name: '13. Creative Fluid & Vending', pass: res('water') === getCap('water') && res('iron') === getCap('iron') });

      state.machines = { mek_fission: 1, cobble_gen: 1, ae2_inscriber: 9 };
      state.upgrades.ae2_controller = false; state.upgrades.ae2_p2p = false;
      state.systems.fission.scrammed = true;
      state.resources.cobble = getCap('cobble');
      simulateStep(1);
      const noCapBn = !getTopBottlenecks(5).some(b => b.id === 'cobble_gen');
      results.push({ name: '14. Fission SCRAM + AE2 Ch + No Cap Bn', pass: feInfo.genFE === 0 && ae2Info.usedCh === 9 && noCapBn });
    } catch (e) { results.push({ name: 'Exception', pass: false, detail: e.message }); }
    finally { state = JSON.parse(backup); if (window.ATM_UI) ATM_UI.markDirty(); }
    return results;
  }

  function loop() {
    const now = Date.now(), dt = Math.min(2, (now - lastFrame) / 1000); lastFrame = now;
    if (dt > 0) simulateStep(dt);
    if (window.ATM_UI) ATM_UI.tick(now);
    if (now - lastSave > 15000) { saveGame(false); lastSave = now; }
    requestAnimationFrame(loop);
  }

  function init() {
    loadGame(); if (window.ATM_UI) ATM_UI.init();
    document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(false); });
    window.addEventListener('beforeunload', () => saveGame(false));
    lastFrame = Date.now(); requestAnimationFrame(loop);
  }

  return {
    registerChapter, init, fmt, fmtETA, res, getCap, hasCost, isUnlocked,
    getBulkMachineCost, getMaxAffordable, getSalvageRefund, salvageMachine,
    doAction, buyMachine, togglePause, buyUpgrade, isQuestReady, claimQuest,
    getMobFarmStats, getBossDPS, getMobFarmUpgradeCost, buyMobFarmUpgrade, startGateway,
    getHnnTier, toggleHnnModel, getBeeGeneCost, spliceBeeGene, setFissionBurn, repairOccultismMiner, OCCULT_REPAIR_COST, ATM_STAR_ALLOY_COST, FORGE_CHARGE_COSTS, FORGE_CRYSTAL_COST,
    chargeForgeEssence, runForgeRitual, toggleForgeAutoCrystal, triggerParadoxDupe, startRaid, toggleRaidRepeat,
    craftStarComponent, forgeAtmStar,
    addAe2Queue, clearAe2Queue, applyTimeBoost,
    setMeshMode: (m) => { state.systems.meshMode = m; saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); },
    setCreateRPM: (r) => { state.systems.createRPM = r; saveGame(false); if (window.ATM_UI) ATM_UI.markDirty(); },
    saveGame, exportBase64, importBase64, hardReset, runSelfTest,
    timeWarp: (sec) => runOfflineSimulation(sec, true),
    getState: () => state, getRegistry: () => registry, getRates: () => netRates,
    getTelemetry: () => machineTelemetry, getSubsystemTelemetry: () => subsystemTelemetry, getKinetic: () => kineticInfo,
    getFE: () => feInfo, getAE2: () => ae2Info, getPNC: () => pncInfo, getHnnInfo: () => hnnInfo, HNN_UPKEEP,
    getGemBonus, socketGem, fuseGem, applyGemPreset, setCreativeVendingTarget, setPinnedGoal, getPinnedGoalStatus, getTopBottlenecks, GATEWAYS, HNN_MODELS, RAIDS, STAR_COMPONENTS, GEM_TYPES, GEM_RARITIES, GEM_SLOTS
  };
})();