window.ATM_UI = (function () {
  let dirty = true, lastLiveUpdate = 0, pillNodes = {}, pillScopeSig = '';
  const tabScrollPositions = {};
  let holdTimer = null, holdBtn = null, activePopover = null;
  const tabHistory = [];

  function markDirty() { dirty = true; }
  function flashResourceGains(gainedObj) {
    if (!gainedObj) return;
    Object.keys(gainedObj).forEach(id => {
      const node = pillNodes[id];
      if (!node || !node.el) return;
      node.el.classList.remove('gain-flash');
      void node.el.offsetWidth;
      node.el.classList.add('gain-flash');
      clearTimeout(node.el._flashTimer);
      node.el._flashTimer = setTimeout(() => node.el.classList.remove('gain-flash'), 240);
    });
  }

  function spawnFloatGain(btn, gainedObj) {
    if (!btn || !gainedObj) return;
    const reg = ATM.getRegistry();
    const parts = Object.entries(gainedObj).map(([id, amt]) => `+${ATM.fmt(amt)} ${reg.resources[id]?.icon || ''}`);
    const text = parts.length ? parts.join(' ') : 'MAX';
    const rect = btn.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'float-gain';
    el.textContent = text;
    if (!parts.length) el.style.color = 'var(--gold)';
    el.style.left = (rect.left + rect.width * (0.35 + Math.random() * 0.3)) + 'px';
    el.style.top = (rect.top + 4) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 660);
  }

  function spawnFloatText(btn, text, color = 'var(--green)') {
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const el = document.createElement('div');
    el.className = 'float-gain';
    el.textContent = text;
    el.style.color = color;
    el.style.left = (rect.left + rect.width * (0.35 + Math.random() * 0.3)) + 'px';
    el.style.top = (rect.top + 4) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 660);
  }

  function showToast(msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.add('hidden'), 2300);
  }
  function openModal(title, html) {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML = html;
    document.getElementById('modal-overlay').classList.remove('hidden');
  }
  function closeModal() { document.getElementById('modal-overlay').classList.add('hidden'); }

  function renderPopoverContent() {
    if (!activePopover) return;
    const { resId, anchorRect, neededAmt } = activePopover;
    const r = ATM.getRegistry().resources[resId]; if (!r) return;
    const stock = ATM.res(resId), cap = ATM.getCap(resId), rate = ATM.getRates()[resId] || 0;
    let etaLine = 'Steady (0/s)';
    if (rate > 0.001) etaLine = stock >= cap - 0.01 ? 'At Cap (MAX)' : `Full in <strong>${ATM.fmtETA((cap - stock) / rate)}</strong>`;
    else if (rate < -0.001) etaLine = stock <= 0.01 ? 'Empty (0)' : `Drains in <strong>${ATM.fmtETA(stock / Math.abs(rate))}</strong>`;
    let extra = '';
    if (neededAmt !== null && neededAmt > stock) {
      const def = neededAmt - stock;
      extra = `<div class="popover-line">Need: <strong>${ATM.fmt(def)} more</strong> (ETA: ${rate > 0.001 ? ATM.fmtETA(def / rate) : '∞'})</div>`;
    }
    const pop = document.getElementById('popover');
    pop.innerHTML = `<div class="popover-head"><div class="popover-title" style="margin:0;">${r.icon} ${r.name} <span class="mod-tag">${r.mod}</span></div><button class="popover-close" id="btn-close-pop">✕</button></div><div class="popover-line">Stock: <strong>${ATM.fmt(stock)} / ${ATM.fmt(cap)}</strong></div><div class="popover-line">Net Rate: <strong>${rate >= 0 ? '+' : ''}${ATM.fmt(rate)}/s</strong></div><div class="popover-line">${etaLine}</div>${extra}`;
    pop.classList.remove('hidden');
    pop.style.top = Math.min(window.innerHeight - 150, Math.max(8, anchorRect.bottom + 6)) + 'px';
    pop.style.left = Math.min(window.innerWidth - 275, Math.max(8, anchorRect.left)) + 'px';
  }
  function showResourcePopover(resId, anchorRect, neededAmt = null) {
    if (activePopover && activePopover.resId === resId && activePopover.neededAmt === neededAmt) {
      hidePopover();
      return;
    }
    activePopover = { resId, anchorRect, neededAmt };
    renderPopoverContent();
  }
  function hidePopover() {
    activePopover = null;
    document.getElementById('popover').classList.add('hidden');
  }

  function renderResourceStrip() {
    const st = ATM.getState(), reg = ATM.getRegistry(), strip = document.getElementById('resource-strip');
    const list = Object.values(reg.resources).filter(r => {
      if (!st.discovered[r.id] && !r.alwaysShow) return false;
      if (st.ui.resScope === 'KEY') return r.key || r.alwaysShow || Math.abs(ATM.getRates()[r.id] || 0) > 0.01;
      return true;
    });
    const sig = list.map(r => r.id).join(',');
    if (sig !== pillScopeSig) {
      pillScopeSig = sig; pillNodes = {}; strip.innerHTML = '';
      list.forEach(r => {
        const div = document.createElement('div');
        div.className = 'res-pill'; div.dataset.resPill = r.id;
        div.innerHTML = `<span>${r.icon}</span><span class="res-val">0</span><span class="res-rate zero">0/s</span>`;
        strip.appendChild(div);
        pillNodes[r.id] = { el: div, val: div.querySelector('.res-val'), rate: div.querySelector('.res-rate') };
      });
    }
    const rates = ATM.getRates();
    Object.entries(pillNodes).forEach(([id, n]) => {
      const val = ATM.res(id), cap = ATM.getCap(id), rate = rates[id] || 0;
      n.val.textContent = ATM.fmt(val);
      n.el.classList.toggle('at-cap', val >= cap - 0.01);
      if (Math.abs(rate) < 0.01) { n.rate.textContent = '0/s'; n.rate.className = 'res-rate zero'; }
      else { n.rate.textContent = (rate > 0 ? '+' : '') + ATM.fmt(rate) + '/s'; n.rate.className = 'res-rate ' + (rate < 0 ? 'neg' : ''); }
    });

    document.getElementById('cap-display').textContent = `📦 ${ATM.fmt(ATM.getCap('wood'))} | 💧 ${ATM.fmt(ATM.getCap('lava'))}`;
    document.getElementById('res-scope-btn').textContent = st.ui.resScope;

    const fe = ATM.getFE(), feEl = document.getElementById('fe-display');
    feEl.classList.toggle('hidden', fe.genFE <= 0 && fe.useFE <= 0);
    if (fe.genFE > 0 || fe.useFE > 0) { feEl.textContent = `⚡ ${ATM.fmt(fe.genFE - fe.useFE)}/s`; feEl.style.color = fe.genFE >= fe.useFE ? 'var(--gold)' : 'var(--danger)'; }

    const kin = ATM.getKinetic(), suEl = document.getElementById('su-pill');
    suEl.classList.toggle('hidden', kin.genSU <= 0 && kin.useSU <= 0);
    if (kin.genSU > 0 || kin.useSU > 0) { suEl.classList.toggle('err', kin.overstressed); suEl.textContent = `⚙️ ${ATM.fmt(kin.useSU)}/${ATM.fmt(kin.genSU)} SU`; }

    const ae2 = ATM.getAE2(), chEl = document.getElementById('ch-pill');
    chEl.classList.toggle('hidden', !st.upgrades.sandbox_unlock);
    if (st.upgrades.sandbox_unlock) { chEl.classList.toggle('err', ae2.usedCh > ae2.maxCh); chEl.textContent = `📡 ${ae2.usedCh}/${ae2.maxCh} Ch`; }

    const pnc = ATM.getPNC(), barEl = document.getElementById('bar-pill');
    barEl.classList.toggle('hidden', pnc.bar <= 0);
    if (pnc.bar > 0) barEl.textContent = `💨 ${pnc.bar.toFixed(1)}/${pnc.maxBar} Bar`;

    const tiabEl = document.getElementById('tiab-pill'), hasTiab = st.upgrades.jdt_time_bottle || st.upgrades.ars_source_qol;
    tiabEl.classList.toggle('hidden', !hasTiab);
    if (hasTiab) tiabEl.textContent = `⏳ ${Math.floor((st.qol.timeBottleSec || 0) / 60)}m`;

    const badge = document.getElementById('chapter-badge'), name = document.getElementById('chapter-name');
    if (st.upgrades.runic_altar_unlock) { badge.textContent = 'CH 12'; name.textContent = 'The Runic Star Altar'; }
    else if (st.upgrades.act3_unlock) { badge.textContent = 'ACT III'; name.textContent = 'Endgame Convergence (Ch 9–12)'; }
    else if (st.upgrades.sandbox_unlock) { badge.textContent = 'ACT II'; name.textContent = 'Parallel Sandbox (Ch 4–8)'; }
    else {
      const unlockedChs = reg.chapters.filter(c => !c.reqUpgrade || st.upgrades[c.reqUpgrade]);
      const latest = unlockedChs[unlockedChs.length - 1] || reg.chapters[0];
      if (latest) { badge.textContent = latest.id.toUpperCase(); name.textContent = latest.name; }
    }
  }

  function formatCostsHTML(costObj) {
    if (!costObj || Object.keys(costObj).length === 0) return '<span class="cost-tag ok">Free</span>';
    const reg = ATM.getRegistry();
    return Object.entries(costObj).filter(([, amt]) => amt > 0).map(([id, amt]) => {
      const r = reg.resources[id] || { icon: '', name: id };
      return `<span class="cost-tag ${ATM.res(id) >= amt ? 'ok' : 'short'}" data-cost-res="${id}" data-cost-amt="${amt}">${r.icon} ${ATM.fmt(amt)} ${r.name}</span>`;
    }).join('');
  }

  function renderAccordion(key, title, bodyHtml) {
    const collapsed = !!ATM.getState().ui.collapsed[key];
    return `<div class="acc-group ${collapsed ? 'collapsed' : ''}" data-acc="${key}"><div class="acc-header" data-toggle-acc="${key}"><span>${title}</span><span>${collapsed ? '▸' : '▾'}</span></div><div class="acc-body">${bodyHtml}</div></div>`;
  }

  function renderMachineCard(m) {
    const st = ATM.getState(), reg = ATM.getRegistry();
    const owned = st.machines[m.id] || 0, paused = !!st.paused[m.id];
    const tel = ATM.getTelemetry()[m.id] || { eff: 1, bottleneck: null };
    const mode = st.ui.buyMode, qty = mode === 'max' ? Math.max(1, ATM.getMaxAffordable(m)) : mode;
    const cost = ATM.getBulkMachineCost(m, qty), boosted = st.qol.boosts[m.id] > 0;

    const ioParts = [];
    if (m.suGen) ioParts.push(`⚙️ +${m.suGen} SU`);
    if (m.suUse) ioParts.push(`⚙️ -${m.suUse * st.systems.createRPM} SU`);
    if (m.ae2Channels) ioParts.push(`📡 ${m.ae2Channels} Ch`);
    if (m.feGen) ioParts.push(`⚡ +${ATM.fmt(m.feGen)} FE/s`);
    if (m.feUse) ioParts.push(`⚡ -${ATM.fmt(m.feUse)} FE/s`);
    if (m.consumes) ioParts.push('In: ' + Object.entries(m.consumes).map(([id, r]) => `${reg.resources[id]?.icon || ''} ${ATM.fmt(r)}/s`).join(', '));
    if (m.produces) ioParts.push('Out: ' + Object.entries(m.produces).map(([id, r]) => `${reg.resources[id]?.icon || ''} ${ATM.fmt(r)}/s`).join(', '));
    if (m.itemCapBonus) ioParts.push(`+${ATM.fmt(m.itemCapBonus)} Item Cap`);
    if (m.fluidCapBonus) ioParts.push(`+${ATM.fmt(m.fluidCapBonus)} mB Fluid Cap`);

    let statusBadge = '';
    if (owned > 0 && (m.produces || m.consumes || m.feGen || m.suGen)) {
      if (paused) statusBadge = `<span class="pill-tag warn">Paused</span>`;
      else if (tel.bottleneck) statusBadge = `<span class="pill-tag err">⚠️ ${tel.bottleneck}</span>`;
      else statusBadge = `<span class="pill-tag ok">${Math.round(tel.eff * 100)}%${boosted ? ' ⏳4x' : ''}</span>`;
    }

    return `
      <div class="card" id="machine-card-${m.id}">
        <div class="card-header"><span class="card-title">${m.icon} ${m.name}</span><div class="card-badges"><span class="mod-tag">${m.mod}</span>${statusBadge}<span class="pill-tag" data-owned-machine="${m.id}">x${owned}</span></div></div>
        <div class="card-desc">${m.desc}</div>
        ${ioParts.length ? `<div class="card-io">${ioParts.join(' • ')}</div>` : ''}
        <div class="card-costs" data-cost-machine="${m.id}">${formatCostsHTML(cost)}</div>
        <div class="btn-row">
          <button class="action-btn" data-buy-machine="${m.id}" ${ATM.hasCost(cost) ? '' : 'disabled'}>Build +${qty}</button>
          ${st.upgrades.ae2_autocraft_qol ? `<button class="action-btn secondary" data-ae2-queue="${m.id}" title="AE2 Auto-Build +1">📡+Q</button>` : ''}
          ${(st.upgrades.jdt_time_bottle || st.upgrades.ars_source_qol) && owned > 0 ? `<button class="action-btn secondary" data-time-boost="${m.id}" ${st.qol.timeBottleSec >= 60 ? '' : 'disabled'}>⏳4x</button>` : ''}
          ${owned > 0 && (m.produces || m.consumes || m.feGen || m.suGen) ? `<button class="action-btn secondary" data-pause-machine="${m.id}">${paused ? '▶️' : '⏸️'}</button>` : ''}
          ${owned > 0 ? `<button class="action-btn secondary" data-open-salvage="${m.id}">♻️</button>` : ''}
        </div>
      </div>
    `;
  }

  function openSalvageModal(machineId) {
    const reg = ATM.getRegistry(), m = reg.machines.find(x => x.id === machineId), owned = ATM.getState().machines[machineId] || 0;
    if (!m || owned <= 0) return;
    const opts = [{ label: 'Salvage 1', qty: 1 }, { label: 'Salvage 5', qty: Math.min(5, owned) }, { label: '25%', qty: Math.max(1, Math.floor(owned * 0.25)) }, { label: '50%', qty: Math.max(1, Math.floor(owned * 0.5)) }, { label: `All (${owned})`, qty: owned }];
    openModal(`♻️ Salvage ${m.name}`, `<p class="card-desc">Dismantle machines for a <strong>75% resource refund</strong>.</p><div style="display:flex;flex-direction:column;gap:8px;">${opts.map(o => {
      const { actual, refund } = ATM.getSalvageRefund(m, o.qty);
      return `<button class="action-btn secondary" style="text-align:left;" data-do-salvage="${m.id}" data-salvage-qty="${actual}"><strong>${o.label}</strong> (${actual}x) → ${Object.entries(refund).map(([id, amt]) => `${reg.resources[id]?.icon || ''} +${ATM.fmt(amt)}`).join(' ') || '0'}</button>`;
    }).join('')}</div>`);
  }

  function renderSystemsTab() {
    const st = ATM.getState(), f = st.ui.sysActFilter || 'ALL';
    const act1 = [], act2 = [], act3 = [];

    // ACT I SYSTEMS
    if (st.upgrades.flint_mesh) {
      const mm = st.systems.meshMode;
      act1.push(renderAccordion('sys_mesh', `✨ Ex Deorum Mesh Enchanter [${mm.toUpperCase()}]`, `<div class="btn-row">
        <button class="action-btn secondary ${mm === 'balanced' ? 'active-choice' : ''}" data-mesh-mode="balanced">Balanced</button>
        <button class="action-btn secondary ${mm === 'efficiency' ? 'active-choice' : ''}" data-mesh-mode="efficiency">Efficiency (+50% Spd)</button>
        <button class="action-btn secondary ${mm === 'fortune' ? 'active-choice' : ''}" data-mesh-mode="fortune">Fortune (+45% Yield)</button>
      </div>`));
    }
    if (st.upgrades.create_unlock) {
      const rpm = st.systems.createRPM, kin = ATM.getKinetic();
      act1.push(renderAccordion('sys_create', `⚙️ Create RPM Controller [${rpm}x • ${ATM.fmt(kin.useSU)}/${ATM.fmt(kin.genSU)} SU]`, `
        <div class="card-desc">${kin.overstressed ? '<strong style="color:var(--danger)">OVERSTRESSED! Add Waterwheels/Windmills or lower RPM.</strong>' : 'Zero-FE kinetic overclocking.'}</div>
        <div class="btn-row">${[1, 2, 4].map(v => `<button class="action-btn secondary ${rpm === v ? 'active-choice' : ''}" data-create-rpm="${v}">${v}x RPM</button>`).join('')}</div>
      `));
    }
    if (st.upgrades.mob_farm_unlock) {
      const mf = st.systems.mobFarm, mfs = ATM.getMobFarmStats();
      const upgs = [
        { key: 'dreadfulDirt', name: 'Dreadful Dirt', lv: mf.dreadfulDirt, desc: '+0.45/s' },
        { key: 'fans', name: 'Mob Fans', lv: mf.fans, desc: '+25% spawn, +15% DPS' },
        { key: 'masherSharpness', name: 'Sharpness Blade', lv: mf.masherSharpness, desc: '+14 DPS' },
        { key: 'masherLooting', name: 'Looting Upgrade', lv: mf.masherLooting, desc: '+55% drops' },
        { key: 'masherBeheading', name: 'Beheading Blade', lv: mf.masherBeheading, desc: '+6% Skull' }
      ];
      act1.push(renderAccordion('sys_mobfarm', `💀 Mob Grinding Utils [${ATM.fmt(mfs.spawnRate)}/s • ${ATM.fmt(mfs.dps)} DPS]`, `
        <div class="card-desc">Kills: <strong>${ATM.fmt(mf.kills)}</strong> • Loot: <strong>${mfs.lootMult.toFixed(2)}x</strong></div>
        ${upgs.map(u => { const cost = ATM.getMobFarmUpgradeCost(u.key); return `<div class="card"><div class="card-header"><span style="font-weight:700;font-size:0.8rem;">${u.name} (Lv ${u.lv})</span><span class="hint-text">${u.desc}</span></div><div class="card-costs">${formatCostsHTML(cost)}</div><button class="action-btn" data-mf-upg="${u.key}" ${ATM.hasCost(cost) ? '' : 'disabled'}>Upgrade</button></div>`; }).join('')}
        ${!mf.hopper ? (st.upgrades.xp_hopper_tech ? `<button class="action-btn claim" data-mf-upg="hopper" ${ATM.hasCost(ATM.getMobFarmUpgradeCost('hopper')) ? '' : 'disabled'}>Install XP Absorption Hopper</button>` : `<div class="hint-text">Unlock <strong>XP Absorption Hopper Tech</strong> in ✨ Tech to collect Liquid XP!</div>`) : `<span class="pill-tag ok">✅ XP Hopper Active (Liquid XP)</span>`}
      `));
      const gwState = st.systems.gateway;
      let gwBody = gwState.activeId
        ? (() => { const gw = ATM.GATEWAYS[gwState.activeId], whp = gw.baseHp * Math.pow(1.45, gwState.wave - 1); return `<div class="card-desc"><strong>${gw.icon} ${gw.name}</strong> — Wave ${gwState.wave}/${gw.waves} (ETA: ${ATM.fmtETA((whp - gwState.progress) / Math.max(1, mfs.dps))})</div><div class="prog-wrap"><div class="prog-fill" id="gw-prog-fill" style="width:${Math.min(100, (gwState.progress / whp) * 100)}%"></div></div>`; })()
        : Object.values(ATM.GATEWAYS).map(gw => `<div class="card"><div class="card-header"><span style="font-weight:700;">${gw.icon} ${gw.name}</span><span class="pill-tag">Clears: ${gwState.clears[gw.id] || 0}</span></div><div class="card-costs">${formatCostsHTML(gw.cost)}</div><button class="action-btn" data-start-gw="${gw.id}" ${ATM.hasCost(gw.cost) ? '' : 'disabled'}>Open Gateway</button></div>`).join('');
      act1.push(renderAccordion('sys_gateways', `🌀 Apothic Gateways [${gwState.activeId ? 'ACTIVE' : 'Idle'}]`, gwBody));
    }

    // ACT II SYSTEMS
    if (st.upgrades.ae2_autocraft_qol) {
      act2.push(renderAccordion('sys_ae2q', `📡 AE2 Auto-Build Queue [${st.qol.ae2Queue.length} queued]`, st.qol.ae2Queue.length
        ? st.qol.ae2Queue.map(j => `<div>📡 Auto-building <strong>${j.id}</strong> → target x${j.targetCount}</div>`).join('') + `<button class="action-btn secondary" id="btn-clear-ae2q">Clear Queue</button>`
        : `<div class="card-desc">Tap <strong>📡+Q</strong> on any machine in ⚙️ Auto to auto-build it!</div>`));
    }
    if ((st.machines.hnn_sim_chamber || 0) > 0) {
      act2.push(renderAccordion('sys_hnn', '🧠 Hostile Neural Networks [Data Models]', Object.values(ATM.HNN_MODELS).map(def => {
        const ms = st.systems.hnn[def.id], tier = ATM.getHnnTier(ms.xp);
        return `<div class="card"><div class="card-header"><span style="font-weight:700;">${def.icon} ${def.name}</span><span class="pill-tag ok">${tier.name} (${tier.mult}x)</span></div><div class="card-desc">XP: ${ATM.fmt(ms.xp)}${tier.next ? ' / ' + tier.next : ' (MAX)'}</div><button class="action-btn ${ms.active ? 'claim' : 'secondary'}" data-hnn-toggle="${def.id}">${ms.active ? 'Running' : 'Start Training'}</button></div>`;
      }).join('')));
    }
    if ((st.machines.bee_sim_hive || 0) > 0) {
      const b = st.systems.bees, gn = ['Normal (1x)', 'High (1.8x)', 'Very High (3.2x)', 'Omega (5.5x)'];
      act2.push(renderAccordion('sys_bees', `🐝 Productive Bees Gene Splicer [${gn[b.productivityGene]}]`, `<div class="card-desc">Metaturnal: <strong>${b.metaturnal ? 'Yes (+50%)' : 'No'}</strong></div><div class="btn-row"><button class="action-btn secondary" data-bee-gene="productivity" ${b.productivityGene >= 3 ? 'disabled' : ''}>Splice Productivity</button><button class="action-btn secondary" data-bee-gene="metaturnal" ${b.metaturnal ? 'disabled' : ''}>Splice Metaturnal</button></div>`));
    }
    if ((st.machines.mek_fission || 0) > 0) {
      const fis = st.systems.fission;
      act2.push(renderAccordion('sys_fission', `☢️ Mekanism Fission [${fis.scrammed ? 'SCRAM' : fis.burnRate + ' mB/t'}]`, `<div class="card-desc">Auto-scrams safely if cooling Water runs dry.</div><div class="btn-row">${[1, 5, 10, 20, 25].map(v => `<button class="action-btn secondary ${fis.burnRate === v && !fis.scrammed ? 'active-choice' : ''}" data-fission-burn="${v}">${v} mB/t</button>`).join('')}</div>`));
    }
    if ((st.machines.occult_miner || 0) > 0) {
      const occ = st.systems.occultism;
      act2.push(renderAccordion('sys_occult', `🕯️ Occultism Miner [${occ.eternalStella ? 'Unbreakable' : Math.round(occ.durability) + '%'}]`, !occ.eternalStella ? `<button class="action-btn secondary" id="btn-repair-occult">Repair (6 Spirit Gems, 40 Iron)</button>` : `<span class="pill-tag ok">✨ Eternal Stella Active</span>`));
    }

    // ACT III SYSTEMS
    if (st.upgrades.hephaestus_unlock) {
      const fg = st.systems.forge, cap = fg.tier * 500;
      act3.push(renderAccordion('sys_forge', `🔨 Hephaestus Forge [Tier ${fg.tier} • +${(fg.tier - 1) * 15}% All]`, `
        <div class="card-desc">Balance all 4 Essences from your different mods to run Forbidden &amp; Arcanus rituals.</div>
        <div class="meter-grid">
          <div class="meter-box">✨ Aureal: <strong>${fg.aureal}/${cap}</strong><button class="mini-btn" style="float:right;" data-forge-charge="aureal">+100 (50✨)</button></div>
          <div class="meter-box">👻 Souls: <strong>${fg.souls}/${cap}</strong><button class="mini-btn" style="float:right;" data-forge-charge="souls">+100 (200👻)</button></div>
          <div class="meter-box">🩸 Blood: <strong>${fg.blood}/${cap}</strong><button class="mini-btn" style="float:right;" data-forge-charge="blood">+100 (5K🩸)</button></div>
          <div class="meter-box">🧪 XP: <strong>${fg.xp}/${cap}</strong><button class="mini-btn" style="float:right;" data-forge-charge="xp">+100 (5K🧪)</button></div>
        </div>
        <div class="btn-row" style="margin-top:4px;">
          <button class="action-btn" data-forge-ritual="runic_crystal">Forge Runic Crystal (150 ea + 40💎 20🩵)</button>
          <button class="action-btn secondary" data-forge-ritual="upgrade_tier" ${fg.tier >= 5 ? 'disabled' : ''}>Upgrade Tier (${fg.tier * 300} ea)</button>
        </div>
      `));
    }

    if (st.upgrades.paradox_unlock) {
      const px = st.systems.paradox;
      const targets = ['antimatter', 'allthemodium', 'vibranium', 'unobtainium', 'piglich_heart', 'nether_star'];
      act3.push(renderAccordion('sys_paradox', `🌀 JDT Paradox Machine [${px.lockedSec > 0 ? 'COOLING ' + Math.ceil(px.lockedSec) + 's' : Math.round(px.instability) + '% Instability'}]`, `
        <div class="card-desc">Spend 2m Time-in-a-Bottle + 4 Time Crystals to duplicate +25% of a rare stock (max +25). Overheating at 100% locks safely for 3m.</div>
        <div class="prog-wrap"><div class="prog-fill danger" id="px-prog-fill" style="width:${px.instability}%"></div></div>
        <div class="btn-row">${targets.map(rid => `<button class="action-btn secondary" data-paradox-dupe="${rid}" ${px.lockedSec > 0 || st.qol.timeBottleSec < 120 || ATM.res(rid) < 1 ? 'disabled' : ''}>Dupe ${ATM.getRegistry().resources[rid]?.icon || ''} ${rid}</button>`).join('')}</div>
      `));
    }

    if (st.upgrades.act3_unlock) {
      const rs = st.systems.raid, dps = ATM.getBossDPS();
      let raidBody = `<div class="card-header"><span class="card-desc">Boss Raid DPS: <strong>${ATM.fmt(dps)}</strong> (scales with Gear + Masher + Spell Power)</span><button class="mini-btn" id="btn-raid-repeat">Auto-Repeat: ${rs.autoRepeat ? 'ON' : 'OFF'}</button></div>`;
      if (rs.activeId) {
        const rd = ATM.RAIDS[rs.activeId];
        raidBody += `<div class="card-desc">Active: <strong>${rd.icon} ${rd.name}</strong> (ETA: ${ATM.fmtETA((rd.hp - rs.progress) / Math.max(1, dps))})</div><div class="prog-wrap"><div class="prog-fill gold" id="raid-prog-fill" style="width:${Math.min(100, (rs.progress / rd.hp) * 100)}%"></div></div>`;
      } else {
        raidBody += Object.values(ATM.RAIDS).filter(rd => !rd.req || st.upgrades[rd.req]).map(rd => `
          <div class="card"><div class="card-header"><span style="font-weight:700;">${rd.icon} ${rd.name}</span><span class="pill-tag">Clears: ${rs.clears[rd.id] || 0}</span></div>
          <div class="card-costs">${formatCostsHTML(rd.cost)}</div>
          <button class="action-btn" data-start-raid="${rd.id}" ${ATM.hasCost(rd.cost) ? '' : 'disabled'}>Launch Raid (${ATM.fmtETA(rd.hp / Math.max(1, dps))})</button></div>
        `).join('');
      }
      act3.push(renderAccordion('sys_raids', `⚔️ Dimensional Boss Raids [${rs.activeId ? 'IN COMBAT' : ATM.fmt(dps) + ' DPS'}]`, raidBody));
    }

    if (st.upgrades.runic_altar_unlock) {
      const forged = st.systems.starAltar.forged;
      const readyCount = ATM.STAR_COMPONENTS.filter(c => (forged[c.id] || 0) >= 1).length;
      const canForgeStar = readyCount === ATM.STAR_COMPONENTS.length && ATM.hasCost({ alloy_vib_atm: 4, alloy_uno_atm: 4, alloy_uno_vib: 4, nether_star: 54 });
      act3.push(renderAccordion('sys_altar', `⭐ The Runic Star Altar [${readyCount}/8 Components • ${ATM.fmt(ATM.res('atm_star'))} Stars]`, `
        <div class="card-desc">Assemble all 8 ATM Star Components + 4 of each ATM Alloy + 54 Nether Stars to forge <strong>The ATM Star</strong>.</div>
        <div class="star-grid">
          ${ATM.STAR_COMPONENTS.map(c => {
            const cnt = forged[c.id] || 0;
            return `<div class="star-slot ${cnt > 0 ? 'ready' : ''}"><strong>${c.icon} ${c.name} (x${cnt})</strong><div class="card-costs">${formatCostsHTML(c.cost)}</div><button class="action-btn secondary" data-craft-star-comp="${c.id}" ${ATM.hasCost(c.cost) ? '' : 'disabled'}>Craft</button></div>`;
          }).join('')}
        </div>
        <div class="card-costs" style="margin-top:6px;">${formatCostsHTML({ alloy_vib_atm: 4, alloy_uno_atm: 4, alloy_uno_vib: 4, nether_star: 54 })}</div>
        <button class="action-btn claim" id="btn-forge-star" ${canForgeStar ? '' : 'disabled'}>⭐ FORGE THE ATM STAR (${readyCount}/8)</button>
      `));
    }

    const toolbar = `<div class="toolbar"><span class="hint-text">Filter Systems:</span><div class="seg-group">
      ${['ALL', 'ACT1', 'ACT2', 'ACT3'].map(v => `<button class="seg-btn ${f === v ? 'active' : ''}" data-sys-filter="${v}">${v === 'ALL' ? 'All' : v.replace('ACT', 'Act ')}</button>`).join('')}
    </div></div>`;

    const combined = [
      ...(f === 'ALL' || f === 'ACT1' ? act1 : []),
      ...(f === 'ALL' || f === 'ACT2' ? act2 : []),
      ...(f === 'ALL' || f === 'ACT3' ? act3 : [])
    ];
    return toolbar + (combined.length ? combined.join('') : `<div class="card"><div class="card-desc">No interactive systems unlocked in this Act yet. Progress in ✨ Tech!</div></div>`);
  }


  function renderChapterBar(filterProp, items) {
    const st = ATM.getState(), reg = ATM.getRegistry();
    const cur = st.ui[filterProp] || 'ALL';
    const chIds = Array.from(new Set(items.map(x => x.chapter)));
    if (chIds.length <= 1) return '';
    return `<div class="ch-bar">
      <button class="ch-pill ${cur === 'ALL' ? 'active' : ''}" data-ch-filter="${filterProp}" data-ch-val="ALL">All Ch</button>
      ${chIds.map(cid => {
        const ch = reg.chapters.find(c => c.id === cid);
        return `<button class="ch-pill ${cur === cid ? 'active' : ''}" data-ch-filter="${filterProp}" data-ch-val="${cid}">${cid.toUpperCase()}${ch ? ': ' + ch.name.split(' ')[0] : ''}</button>`;
      }).join('')}
    </div>`;
  }

  function renderAutoListHTML() {
    const st = ATM.getState(), reg = ATM.getRegistry();
    const q = (st.ui.autoSearch || '').toLowerCase().trim();
    const chFilter = st.ui.autoChapterFilter || 'ALL';
    const allUnlocked = reg.machines.filter(ATM.isUnlocked);
    const filtered = allUnlocked.filter(m => {
      if (chFilter !== 'ALL' && m.chapter !== chFilter) return false;
      if (st.ui.autoModFilter !== 'ALL' && m.mod !== st.ui.autoModFilter) return false;
      if (!q) return true;
      if (m.name.toLowerCase().includes(q) || m.mod.toLowerCase().includes(q)) return true;
      const p = m.produces && Object.keys(m.produces).some(id => (reg.resources[id]?.name || id).toLowerCase().includes(q));
      const c = m.consumes && Object.keys(m.consumes).some(id => (reg.resources[id]?.name || id).toLowerCase().includes(q));
      return p || c;
    });
    if (!filtered.length) return `<div class="card"><div class="card-desc">No matching automations unlocked yet.</div></div>`;
    if (chFilter !== 'ALL') {
      return filtered.map(renderMachineCard).join('');
    }
    if (st.ui.autoView === 'chapter') {
      const byCh = {}; filtered.forEach(m => { const ch = reg.chapters.find(c => c.id === m.chapter); const lbl = ch ? `${ch.id.toUpperCase()}: ${ch.name}` : m.chapter; (byCh[lbl] = byCh[lbl] || []).push(m); });
      return Object.entries(byCh).map(([lbl, list]) => renderAccordion('ch_' + lbl, `${lbl} (${list.length})`, list.map(renderMachineCard).join(''))).join('');
    }
    if (st.ui.autoView === 'mod') {
      const byMod = {}; filtered.forEach(m => { (byMod[m.mod] = byMod[m.mod] || []).push(m); });
      return Object.entries(byMod).map(([lbl, list]) => renderAccordion('mod_' + lbl, `🧩 ${lbl} (${list.length})`, list.map(renderMachineCard).join(''))).join('');
    }
    const byFunc = {}; filtered.forEach(m => {
      let fn = '📦 Storage & Utility';
      if (m.feGen) fn = '⚡ Power Generation (FE/s)'; else if (m.suGen) fn = '⚙️ Kinetic Stress (SU)';
      else if (m.produces) { const fid = Object.keys(m.produces)[0], r = reg.resources[fid]; fn = r ? `${r.icon} ${r.name} Producers` : fid; }
      (byFunc[fn] = byFunc[fn] || []).push(m);
    });
    return Object.entries(byFunc).map(([lbl, list]) => renderAccordion('fn_' + lbl, `${lbl} (${list.length})`, list.map(renderMachineCard).join(''))).join('');
  }

  function renderFlowListHTML() {
    const st = ATM.getState(), reg = ATM.getRegistry(), tel = ATM.getTelemetry(), rates = ATM.getRates();
    const q = (st.ui.flowSearch || '').toLowerCase().trim();
    const cards = Object.values(reg.resources).filter(r => {
      if (!st.discovered[r.id]) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.mod.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    }).map(r => {
      const rows = [];
      reg.machines.forEach(m => {
        const owned = st.machines[m.id] || 0; if (owned <= 0) return;
        const t = tel[m.id] || { prod: {}, cons: {} };
        if (m.produces && m.produces[r.id]) rows.push(`<div class="flow-row" data-jump-machine="${m.id}"><span>${m.icon} ${m.name} (x${owned}) ${st.paused[m.id] ? '⏸️' : ''}</span><span class="flow-pos">+${ATM.fmt(t.prod[r.id] || 0)}/s ↗</span></div>`);
        if (m.consumes && m.consumes[r.id]) rows.push(`<div class="flow-row" data-jump-machine="${m.id}"><span>${m.icon} ${m.name} (x${owned}) ${st.paused[m.id] ? '⏸️' : ''}</span><span class="flow-neg">-${ATM.fmt(t.cons[r.id] || 0)}/s ↗</span></div>`);
      });
      if (!rows.length) return '';
      const net = rates[r.id] || 0;
      return renderAccordion('flow_' + r.id, `${r.icon} ${r.name} — ${ATM.fmt(ATM.res(r.id))}/${ATM.fmt(ATM.getCap(r.id))} (${net >= 0 ? '+' : ''}${ATM.fmt(net)}/s)`, rows.join(''));
    }).filter(Boolean);
    return cards.length ? cards.join('') : `<div class="card"><div class="card-desc">No matching active resource flows. Build machines in ⚙️ Auto!</div></div>`;
  }

  function renderMain() {
    const st = ATM.getState(), reg = ATM.getRegistry(), main = document.getElementById('main-content');
    document.getElementById('dev-bar').classList.toggle('hidden', !st.ui.showDevBar);
    document.getElementById('quest-dot').classList.toggle('hidden', !reg.quests.some(q => ATM.isUnlocked(q) && ATM.isQuestReady(q)));
    const tab = st.ui.activeTab;

    if (tab === 'actions') {
      const unlockedA = reg.actions.filter(ATM.isUnlocked);
      const chBar = renderChapterBar('workChapterFilter', unlockedA);
      const wf = st.ui.workChapterFilter || 'ALL';
      const shownA = wf === 'ALL' ? unlockedA : unlockedA.filter(a => a.chapter === wf);
      main.innerHTML = chBar + shownA.map(a => `<div class="card"><div class="card-header"><span class="card-title">${a.icon} ${a.name}</span><span class="mod-tag">${a.mod}</span></div><div class="card-desc">${a.desc}</div><div class="card-costs" data-cost-action="${a.id}">${formatCostsHTML(a.cost)}</div><button class="action-btn" data-action="${a.id}" ${ATM.hasCost(a.cost) ? '' : 'disabled'}>${a.btnText || 'Perform'}</button></div>`).join('');
    } else if (tab === 'machines') {
      const allUnlocked = reg.machines.filter(ATM.isUnlocked);
      const mods = ['ALL', ...Array.from(new Set(allUnlocked.map(m => m.mod)))];
      const chBar = renderChapterBar('autoChapterFilter', allUnlocked);
      const toolbar = `<div class="toolbar"><input id="auto-search-input" class="search-input" type="text" placeholder="Search machine, mod, input/output..." value="${st.ui.autoSearch || ''}" /><select id="auto-mod-select" class="select-input">${mods.map(md => `<option value="${md}" ${st.ui.autoModFilter === md ? 'selected' : ''}>Mod: ${md}</option>`).join('')}</select><div class="seg-group"><button class="seg-btn ${st.ui.autoView === 'chapter' ? 'active' : ''}" data-auto-view="chapter">By Ch</button><button class="seg-btn ${st.ui.autoView === 'mod' ? 'active' : ''}" data-auto-view="mod">By Mod</button><button class="seg-btn ${st.ui.autoView === 'function' ? 'active' : ''}" data-auto-view="function">By Func</button></div><div class="seg-group"><button class="seg-btn ${st.ui.buyMode === 1 ? 'active' : ''}" data-buy-mode="1">1x</button><button class="seg-btn ${st.ui.buyMode === 5 ? 'active' : ''}" data-buy-mode="5">5x</button><button class="seg-btn ${st.ui.buyMode === 'max' ? 'active' : ''}" data-buy-mode="max">Max</button></div></div>`;
      main.innerHTML = chBar + toolbar + `<div id="auto-list" style="display:flex;flex-direction:column;gap:10px;">${renderAutoListHTML()}</div>`;
    } else if (tab === 'systems') {
      main.innerHTML = renderSystemsTab();
    } else if (tab === 'flow') {
      const toolbar = `<div class="toolbar"><input id="flow-search-input" class="search-input" type="text" placeholder="Search resource or mod..." value="${st.ui.flowSearch || ''}" /></div><div class="card-desc" style="padding:0 4px;">Tap any machine row to jump straight to it in ⚙️ Auto.</div>`;
      main.innerHTML = toolbar + `<div id="flow-list" style="display:flex;flex-direction:column;gap:10px;">${renderFlowListHTML()}</div>`;
    } else if (tab === 'upgrades') {
      const allAvail = reg.upgrades.filter(u => ATM.isUnlocked(u) && !st.upgrades[u.id]);
      const mods = ['ALL', ...Array.from(new Set(allAvail.map(u => u.mod)))];
      const avail = allAvail.filter(u => st.ui.techModFilter === 'ALL' || u.mod === st.ui.techModFilter);
      const bought = reg.upgrades.filter(u => st.upgrades[u.id]);
      let html = `<div class="toolbar"><span class="hint-text">Filter Tech by Mod:</span><select id="tech-mod-select" class="select-input">${mods.map(md => `<option value="${md}" ${st.ui.techModFilter === md ? 'selected' : ''}>${md}</option>`).join('')}</select></div>`;
      html += avail.map(u => `<div class="card"><div class="card-header"><span class="card-title">${u.icon} ${u.name}</span><span class="mod-tag">${u.mod}</span></div><div class="card-desc">${u.desc}</div><div class="card-costs" data-cost-upgrade="${u.id}">${formatCostsHTML(u.cost)}</div><button class="action-btn" data-buy-upgrade="${u.id}" ${ATM.hasCost(u.cost) ? '' : 'disabled'}>Craft / Unlock</button></div>`).join('');
      if (bought.length) html += renderAccordion('unlocked_tech', `✅ Unlocked Tech (${bought.length})`, `<div class="card-desc">${bought.map(u => `${u.icon} ${u.name}`).join(' • ')}</div>`);
      main.innerHTML = html;
    } else if (tab === 'quests') {
      const allQ = reg.quests.filter(ATM.isUnlocked);
      const visible = st.ui.hideClaimedQuests ? allQ.filter(q => !st.quests[q.id]) : allQ;
      const doneCnt = Object.keys(st.quests).length;
      const bar = `<div class="toolbar"><span class="hint-text">Quests: <strong>${doneCnt}/${reg.quests.length}</strong></span><button class="mini-btn" id="btn-hide-claimed">${st.ui.hideClaimedQuests ? 'Show Claimed' : 'Hide Claimed'}</button></div>`;
      main.innerHTML = bar + visible.map(q => {
        const done = !!st.quests[q.id], ready = ATM.isQuestReady(q);
        return `<div class="card ${done ? 'completed' : ''}"><div class="card-header"><span class="card-title">${done ? '✅' : '📘'} ${q.title}</span><div class="card-badges"><span class="mod-tag">${q.mod}</span><span class="pill-tag ${done || ready ? 'ok' : ''}">${done ? 'Claimed' : ready ? 'Ready!' : 'Active'}</span></div></div><div class="card-desc">${q.desc}</div>${!done ? `<button class="action-btn ${ready ? 'claim' : ''}" data-claim-quest="${q.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim Reward' : 'In Progress'}</button>` : ''}</div>`;
      }).join('');
    } else if (tab === 'settings') {
      main.innerHTML = `
        <div class="card"><div class="card-title">Save &amp; Offline Backup (v9 • Complete 12 Chapters)</div>
          <div class="card-desc">Autosaves every 15s. Backwards-compatible with v1–v8 Base64 saves.</div>
          <button class="action-btn" id="btn-export-b64">📋 Copy Base64 Save</button>
          <button class="action-btn" id="btn-import-b64">📥 Import Save Code</button>
          <button class="action-btn secondary" id="btn-toggle-dev">⏱️ Time-Warp Bar: ${st.ui.showDevBar ? 'ON' : 'OFF'}</button>
          <button class="action-btn secondary" id="btn-self-test">🧪 Run Self-Test (7 Checks)</button>
          <button class="action-btn danger" id="btn-hard-reset">🗑️ Hard Reset Save</button>
        </div>
        <div class="card"><div class="card-title">Factory Stats</div><div class="card-desc">
          Playtime: ${ATM.fmt(st.stats.totalPlaySec / 60)} min • Kills: ${ATM.fmt(st.systems.mobFarm.kills)} • Salvaged: ${ATM.fmt(st.stats.salvaged)} • ATM Stars: ${ATM.fmt(ATM.res('atm_star'))} • Quests: ${Object.keys(st.quests).length}/${reg.quests.length}
        </div></div>
      `;
    }
    dirty = false;
  }

  function updateLiveValues() {
    renderResourceStrip();
    if (activePopover) renderPopoverContent();
    const st = ATM.getState(), reg = ATM.getRegistry(), tab = st.ui.activeTab;
    if (tab === 'actions') {
      reg.actions.filter(ATM.isUnlocked).forEach(a => {
        const btn = document.querySelector(`[data-action="${a.id}"]`), costEl = document.querySelector(`[data-cost-action="${a.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(a.cost); if (costEl) costEl.innerHTML = formatCostsHTML(a.cost);
      });
    } else if (tab === 'machines') {
      reg.machines.filter(ATM.isUnlocked).forEach(m => {
        const mode = st.ui.buyMode, qty = mode === 'max' ? Math.max(1, ATM.getMaxAffordable(m)) : mode, cost = ATM.getBulkMachineCost(m, qty);
        const btn = document.querySelector(`[data-buy-machine="${m.id}"]`), costEl = document.querySelector(`[data-cost-machine="${m.id}"]`);
        const ownEl = document.querySelector(`[data-owned-machine="${m.id}"]`);
        if (ownEl) ownEl.textContent = `x${st.machines[m.id] || 0}`;
        if (btn) { btn.disabled = !ATM.hasCost(cost); btn.textContent = `Build +${qty}`; }
        if (costEl) costEl.innerHTML = formatCostsHTML(cost);
      });
    } else if (tab === 'systems') {
      const gwFill = document.getElementById('gw-prog-fill'), gwState = st.systems.gateway;
      if (gwFill && gwState.activeId) { const gw = ATM.GATEWAYS[gwState.activeId]; gwFill.style.width = Math.min(100, (gwState.progress / (gw.baseHp * Math.pow(1.45, gwState.wave - 1))) * 100) + '%'; }
      const rFill = document.getElementById('raid-prog-fill'), rState = st.systems.raid;
      if (rFill && rState.activeId) { const rd = ATM.RAIDS[rState.activeId]; rFill.style.width = Math.min(100, (rState.progress / rd.hp) * 100) + '%'; }
      const pxFill = document.getElementById('px-prog-fill');
      if (pxFill) pxFill.style.width = st.systems.paradox.instability + '%';
    } else if (tab === 'upgrades') {
      reg.upgrades.filter(u => ATM.isUnlocked(u) && !st.upgrades[u.id]).forEach(u => {
        const btn = document.querySelector(`[data-buy-upgrade="${u.id}"]`), costEl = document.querySelector(`[data-cost-upgrade="${u.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(u.cost); if (costEl) costEl.innerHTML = formatCostsHTML(u.cost);
      });
    }
  }

  function switchTab(newTab, pushHist = true) {
    const st = ATM.getState(), scroller = document.getElementById('main-scroll');
    const prev = st.ui.activeTab;
    if (prev !== newTab && pushHist) {
      tabHistory.push(prev);
      if (tabHistory.length > 25) tabHistory.shift();
      try { history.pushState({ tab: newTab }, ''); } catch (_) {}
    }
    tabScrollPositions[prev] = scroller.scrollTop;
    st.ui.activeTab = newTab;
    const backBtn = document.getElementById('btn-tab-back');
    if (backBtn) backBtn.classList.toggle('hidden', tabHistory.length === 0);
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === newTab));
    renderMain(); scroller.scrollTop = tabScrollPositions[newTab] || 0;
  }

  function jumpToMachine(machineId) {
    const st = ATM.getState(); st.ui.autoSearch = ''; st.ui.autoModFilter = 'ALL'; st.ui.autoChapterFilter = 'ALL';
    Object.keys(st.ui.collapsed).forEach(k => { if (k.startsWith('ch_') || k.startsWith('mod_') || k.startsWith('fn_')) st.ui.collapsed[k] = false; });
    switchTab('machines');
    setTimeout(() => {
      const card = document.getElementById('machine-card-' + machineId);
      if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.add('highlight-flash'); setTimeout(() => card.classList.remove('highlight-flash'), 1600); }
    }, 50);
  }

  function stopHold() { clearInterval(holdTimer); holdTimer = null; if (holdBtn) { holdBtn.classList.remove('holding'); holdBtn = null; } }

  function init() {
    document.addEventListener('click', (e) => {
      const t = e.target;
      if (t.closest('[data-tab]')) { switchTab(t.closest('[data-tab]').dataset.tab); return; }
      if (t.closest('[data-warp]')) { ATM.timeWarp(Number(t.closest('[data-warp]').dataset.warp)); return; }
      if (t.closest('[data-pause-machine]')) { ATM.togglePause(t.closest('[data-pause-machine]').dataset.pauseMachine); return; }
      if (t.closest('[data-open-salvage]')) { openSalvageModal(t.closest('[data-open-salvage]').dataset.openSalvage); return; }
      if (t.closest('[data-do-salvage]')) { const el = t.closest('[data-do-salvage]'); ATM.salvageMachine(el.dataset.doSalvage, Number(el.dataset.salvageQty)); closeModal(); return; }
      if (t.closest('[data-buy-upgrade]')) { ATM.buyUpgrade(t.closest('[data-buy-upgrade]').dataset.buyUpgrade); return; }
      if (t.closest('[data-claim-quest]')) { ATM.claimQuest(t.closest('[data-claim-quest]').dataset.claimQuest); return; }
      if (t.closest('[data-toggle-acc]')) { const k = t.closest('[data-toggle-acc]').dataset.toggleAcc; ATM.getState().ui.collapsed[k] = !ATM.getState().ui.collapsed[k]; markDirty(); return; }
      if (t.closest('[data-auto-view]')) { ATM.getState().ui.autoView = t.closest('[data-auto-view]').dataset.autoView; markDirty(); return; }
      if (t.closest('[data-buy-mode]')) { const v = t.closest('[data-buy-mode]').dataset.buyMode; ATM.getState().ui.buyMode = v === 'max' ? 'max' : Number(v); markDirty(); return; }
      if (t.closest('[data-sys-filter]')) { ATM.getState().ui.sysActFilter = t.closest('[data-sys-filter]').dataset.sysFilter; markDirty(); return; }
      if (t.closest('[data-jump-machine]')) { jumpToMachine(t.closest('[data-jump-machine]').dataset.jumpMachine); return; }
      if (t.closest('[data-mesh-mode]')) { ATM.setMeshMode(t.closest('[data-mesh-mode]').dataset.meshMode); return; }
      if (t.closest('[data-create-rpm]')) { ATM.setCreateRPM(Number(t.closest('[data-create-rpm]').dataset.createRpm)); return; }
      if (t.closest('[data-mf-upg]')) { ATM.buyMobFarmUpgrade(t.closest('[data-mf-upg]').dataset.mfUpg); return; }
      if (t.closest('[data-start-gw]')) { ATM.startGateway(t.closest('[data-start-gw]').dataset.startGw); return; }
      if (t.closest('[data-hnn-toggle]')) { ATM.toggleHnnModel(t.closest('[data-hnn-toggle]').dataset.hnnToggle); return; }
      if (t.closest('[data-bee-gene]')) { ATM.spliceBeeGene(t.closest('[data-bee-gene]').dataset.beeGene); return; }
      if (t.closest('[data-fission-burn]')) { ATM.setFissionBurn(t.closest('[data-fission-burn]').dataset.fissionBurn); return; }
      if (t.closest('[data-forge-charge]')) { ATM.chargeForgeEssence(t.closest('[data-forge-charge]').dataset.forgeCharge); return; }
      if (t.closest('[data-forge-ritual]')) { ATM.runForgeRitual(t.closest('[data-forge-ritual]').dataset.forgeRitual); return; }
      if (t.closest('[data-paradox-dupe]')) { ATM.triggerParadoxDupe(t.closest('[data-paradox-dupe]').dataset.paradoxDupe); return; }
      if (t.closest('[data-start-raid]')) { ATM.startRaid(t.closest('[data-start-raid]').dataset.startRaid); return; }
      if (t.closest('[data-craft-star-comp]')) { ATM.craftStarComponent(t.closest('[data-craft-star-comp]').dataset.craftStarComp); return; }
      if (t.closest('[data-ae2-queue]')) { ATM.addAe2Queue(t.closest('[data-ae2-queue]').dataset.ae2Queue, 1); return; }
      if (t.closest('[data-time-boost]')) { ATM.applyTimeBoost(t.closest('[data-time-boost]').dataset.timeBoost); return; }
      if (t.id === 'btn-close-pop') { hidePopover(); return; }
      if (t.id === 'btn-tab-back') { if (tabHistory.length) switchTab(tabHistory.pop(), false); return; }
      if (t.closest('[data-ch-filter]')) { const el = t.closest('[data-ch-filter]'); ATM.getState().ui[el.dataset.chFilter] = el.dataset.chVal; markDirty(); return; }
      if (t.closest('[data-res-pill]')) { const el = t.closest('[data-res-pill]'); showResourcePopover(el.dataset.resPill, el.getBoundingClientRect(), null); return; }
      if (t.closest('[data-cost-res]')) { const el = t.closest('[data-cost-res]'); showResourcePopover(el.dataset.costRes, el.getBoundingClientRect(), Number(el.dataset.costAmt)); return; }
      if (activePopover && !t.closest('.popover')) { hidePopover(); }

      if (t.id === 'btn-raid-repeat') { ATM.toggleRaidRepeat(); return; }
      if (t.id === 'btn-forge-star') { ATM.forgeAtmStar(); return; }
      if (t.id === 'btn-hide-claimed') { const st = ATM.getState(); st.ui.hideClaimedQuests = !st.ui.hideClaimedQuests; markDirty(); return; }
      if (t.id === 'btn-clear-ae2q') { ATM.clearAe2Queue(); return; }
      if (t.id === 'btn-repair-occult') { ATM.repairOccultismMiner(); return; }
      if (t.id === 'btn-save-now') { ATM.saveGame(true); return; }
      if (t.id === 'res-scope-btn') { const st = ATM.getState(); st.ui.resScope = st.ui.resScope === 'KEY' ? 'ALL' : 'KEY'; renderResourceStrip(); return; }
      if (t.id === 'modal-close-btn' || t.id === 'modal-close-x') { closeModal(); return; }
      if (t.id === 'btn-export-b64') {
        const code = ATM.exportBase64();
        if (navigator.clipboard) navigator.clipboard.writeText(code).then(() => showToast('Base64 Save Copied!')).catch(() => openModal('Export Save', `<textarea readonly>${code}</textarea>`));
        else openModal('Export Save', `<textarea readonly>${code}</textarea>`);
        return;
      }
      if (t.id === 'btn-import-b64') { openModal('Import Save', `<p class="card-desc">Paste v1–v9 Base64 save string:</p><textarea id="import-box"></textarea><button class="action-btn claim" id="btn-apply-import">Load Save</button>`); return; }
      if (t.id === 'btn-apply-import') { try { ATM.importBase64(document.getElementById('import-box').value); closeModal(); } catch (err) { showToast('Invalid Save Code'); } return; }
      if (t.id === 'btn-toggle-dev') { const st = ATM.getState(); st.ui.showDevBar = !st.ui.showDevBar; markDirty(); return; }
      if (t.id === 'btn-self-test') { const res = ATM.runSelfTest(); openModal('🧪 Self-Test Results', res.map(r => `<div>${r.pass ? '✅' : '❌'} <strong>${r.name}</strong> ${r.detail || ''}</div>`).join('')); return; }
      if (t.id === 'btn-hard-reset') { if (confirm('Erase all progress?')) ATM.hardReset(); return; }
    });

    document.addEventListener('change', (e) => {
      if (e.target.id === 'auto-mod-select') { ATM.getState().ui.autoModFilter = e.target.value; markDirty(); }
      if (e.target.id === 'tech-mod-select') { ATM.getState().ui.techModFilter = e.target.value; markDirty(); }
    });
    document.addEventListener('input', (e) => {
      if (e.target.id === 'auto-search-input') {
        ATM.getState().ui.autoSearch = e.target.value;
        const listEl = document.getElementById('auto-list');
        if (listEl) listEl.innerHTML = renderAutoListHTML();
      } else if (e.target.id === 'flow-search-input') {
        ATM.getState().ui.flowSearch = e.target.value;
        const listEl = document.getElementById('flow-list');
        if (listEl) listEl.innerHTML = renderFlowListHTML();
      }
    });
    window.addEventListener('popstate', () => {
      if (tabHistory.length) switchTab(tabHistory.pop(), false);
    });
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('[data-action]') || e.target.closest('[data-buy-machine]') || e.target.closest('[data-res-pill]')) e.preventDefault();
    });
    document.addEventListener('pointerdown', (e) => {
      const actBtn = e.target.closest('[data-action]');
      if (actBtn && !actBtn.disabled) {
        const id = actBtn.dataset.action;
        const trigger = () => {
          const gained = ATM.doAction(id);
          if (!gained) return false;
          actBtn.classList.remove('tapped'); void actBtn.offsetWidth; actBtn.classList.add('tapped');
          setTimeout(() => actBtn.classList.remove('tapped'), 110);
          spawnFloatGain(actBtn, gained);
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
          return true;
        };
        trigger();
        stopHold();
        holdBtn = actBtn;
        holdBtn.classList.add('holding');
        holdTimer = setInterval(() => { if (!trigger()) stopHold(); }, 260);
        return;
      }
      const buyBtn = e.target.closest('[data-buy-machine]');
      if (buyBtn && !buyBtn.disabled) {
        const id = buyBtn.dataset.buyMachine;
        const m = ATM.getRegistry().machines.find(x => x.id === id);
        const triggerBuy = () => {
          const qty = ATM.buyMachine(id);
          if (!qty) return false;
          const liveBtn = document.querySelector(`[data-buy-machine="${id}"]`) || buyBtn;
          liveBtn.classList.add('holding');
          holdBtn = liveBtn;
          liveBtn.classList.remove('tapped'); void liveBtn.offsetWidth; liveBtn.classList.add('tapped');
          setTimeout(() => liveBtn.classList.remove('tapped'), 110);
          spawnFloatText(liveBtn, `+${qty} ${m ? m.icon : '⚙️'}`);
          if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
          return true;
        };
        stopHold();
        if (triggerBuy()) {
          holdTimer = setInterval(() => { if (!triggerBuy()) stopHold(); }, 220);
        }
        return;
      }
    });
    ['pointerup', 'pointercancel', 'blur'].forEach(ev => window.addEventListener(ev, () => { stopHold(); }));
    document.getElementById('main-scroll').addEventListener('scroll', () => { stopHold(); }, { passive: true });
    renderMain(); renderResourceStrip();
  }

  function tick(now) {
    if (dirty) { renderMain(); renderResourceStrip(); }
    else if (now - lastLiveUpdate > 200) { updateLiveValues(); lastLiveUpdate = now; }
  }

  return { init, tick, markDirty, updateLiveValues, flashResourceGains, showToast, openModal, closeModal };
})();