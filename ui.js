window.ATM_UI = (function () {
  let dirty = true, lastLiveUpdate = 0, pillNodes = {}, pillScopeSig = '';
  const tabScrollPositions = {}, chBarScroll = {}, tabHistory = [];
  let holdTimer = null, holdBtn = null, activePopover = null;

  const $ = (id) => document.getElementById(id);
  const markDirty = () => { dirty = true; };

  function flashResourceGains(gainedObj) {
    if (!gainedObj) return;
    Object.keys(gainedObj).forEach(id => {
      const n = pillNodes[id];
      if (!n || !n.el) return;
      n.el.classList.remove('gain-flash'); void n.el.offsetWidth; n.el.classList.add('gain-flash');
      clearTimeout(n.el._ft); n.el._ft = setTimeout(() => n.el.classList.remove('gain-flash'), 240);
    });
  }

  function spawnFloat(btn, text, color = 'var(--green)') {
    if (!btn) return;
    const rect = btn.getBoundingClientRect(), el = document.createElement('div');
    el.className = 'float-gain'; el.textContent = text; el.style.color = color;
    el.style.left = (rect.left + rect.width * (0.35 + Math.random() * 0.3)) + 'px';
    el.style.top = (rect.top + 4) + 'px';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 660);
  }

  function showToast(msg) {
    const t = $('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(t._timer); t._timer = setTimeout(() => t.classList.add('hidden'), 2200);
  }
  function openModal(title, html) { $('modal-title').textContent = title; $('modal-body').innerHTML = html; $('modal-overlay').classList.remove('hidden'); }
  function closeModal() { $('modal-overlay').classList.add('hidden'); }

  function renderPopoverContent() {
    if (!activePopover) return;
    const { resId, anchorRect, neededAmt } = activePopover;
    const r = ATM.getRegistry().resources[resId]; if (!r) return;
    const stock = ATM.res(resId), cap = ATM.getCap(resId), rate = ATM.getRates()[resId] || 0;
    let etaLine = 'Steady (0/s)';
    if (rate > 0.001) etaLine = stock >= cap - 0.01 ? 'At Cap (MAX)' : `Full in <strong>${ATM.fmtETA((cap - stock) / rate)}</strong>`;
    else if (rate < -0.001) etaLine = stock <= 0.01 ? 'Empty (0)' : `Drains in <strong>${ATM.fmtETA(stock / Math.abs(rate))}</strong>`;
    let extra = '';
    if (neededAmt !== null && neededAmt > cap) {
      extra += `<div class="popover-line" style="color:var(--gold);">⚠️ Exceeds cap (${ATM.fmt(cap)}) — expand Storage/Tanks!</div>`;
    }
    if (neededAmt !== null && neededAmt > stock) {
      extra += `<div class="popover-line">Need: <strong>${ATM.fmt(neededAmt - stock)} more</strong> (ETA: ${rate > 0.001 ? ATM.fmtETA((neededAmt - stock) / rate) : '∞'})</div>`;
    }
    const pop = $('popover');
    pop.innerHTML = `<div class="popover-head"><div class="popover-title" style="margin:0;">${r.icon} ${r.name} <span class="mod-tag">${r.mod}</span></div><button class="popover-close" id="btn-close-pop">✕</button></div><div class="popover-line">Stock: <strong>${ATM.fmt(stock)} / ${ATM.fmt(cap)}</strong></div><div class="popover-line">Net Rate: <strong>${rate >= 0 ? '+' : ''}${ATM.fmt(rate)}/s</strong></div><div class="popover-line">${etaLine}</div>${extra}`;
    pop.classList.remove('hidden');
    pop.style.top = Math.min(window.innerHeight - 150, Math.max(8, anchorRect.bottom + 6)) + 'px';
    pop.style.left = Math.min(window.innerWidth - 275, Math.max(8, anchorRect.left)) + 'px';
  }
  function showResourcePopover(resId, anchorRect, neededAmt = null) {
    if (activePopover && activePopover.resId === resId && activePopover.neededAmt === neededAmt) { hidePopover(); return; }
    activePopover = { resId, anchorRect, neededAmt }; renderPopoverContent();
  }
  function hidePopover() { activePopover = null; $('popover').classList.add('hidden'); }

  function renderResourceStrip() {
    const st = ATM.getState(), reg = ATM.getRegistry(), strip = $('resource-strip');
    const list = Object.values(reg.resources).filter(r =>
      (st.discovered[r.id] || r.alwaysShow) &&
      (st.ui.resScope !== 'KEY' || r.key || r.alwaysShow || Math.abs(ATM.getRates()[r.id] || 0) > 0.01)
    );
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

    $('cap-display').textContent = `📦 ${ATM.fmt(ATM.getCap('wood'))} | 💧 ${ATM.fmt(ATM.getCap('lava'))}`;
    $('res-scope-btn').textContent = st.ui.resScope;

    const fe = ATM.getFE(), feEl = $('fe-display');
    feEl.classList.toggle('hidden', fe.genFE <= 0 && fe.useFE <= 0);
    if (fe.genFE > 0 || fe.useFE > 0) {
      const netFE = fe.genFE - fe.useFE;
      feEl.classList.toggle('err', netFE < -0.5);
      feEl.textContent = `⚡ ${netFE >= 0 ? '+' : ''}${ATM.fmt(netFE)}/s`;
    }

    const kin = ATM.getKinetic(), suEl = $('su-pill');
    suEl.classList.toggle('hidden', kin.genSU <= 0 && kin.useSU <= 0);
    if (kin.genSU > 0 || kin.useSU > 0) { suEl.classList.toggle('err', kin.overstressed); suEl.textContent = `⚙️ ${ATM.fmt(kin.useSU)}/${ATM.fmt(kin.genSU)} SU`; }

    const ae2 = ATM.getAE2(), chEl = $('ch-pill');
    chEl.classList.toggle('hidden', !st.upgrades.sandbox_unlock);
    if (st.upgrades.sandbox_unlock) { chEl.classList.toggle('err', ae2.usedCh > ae2.maxCh); chEl.textContent = `📡 ${ae2.usedCh}/${ae2.maxCh} Ch`; }

    const pnc = ATM.getPNC(), barEl = $('bar-pill');
    barEl.classList.toggle('hidden', pnc.bar <= 0);
    if (pnc.bar > 0) barEl.textContent = `💨 ${pnc.bar.toFixed(1)}/${pnc.maxBar} Bar`;

    const tiabEl = $('tiab-pill'), hasTiab = st.upgrades.jdt_time_bottle || st.upgrades.ars_source_qol;
    tiabEl.classList.toggle('hidden', !hasTiab);
    if (hasTiab) tiabEl.textContent = `⏳ ${Math.floor((st.qol.timeBottleSec || 0) / 60)}m`;

    const badge = $('chapter-badge'), name = $('chapter-name');
    if (st.discovered.atm_star) { badge.textContent = 'CH 13'; name.textContent = 'MI & Creative'; }
    else if (st.upgrades.runic_altar_unlock) { badge.textContent = 'CH 12'; name.textContent = 'Star Altar'; }
    else if (st.upgrades.act3_unlock) { badge.textContent = 'ACT III'; name.textContent = 'Ch 9–11'; }
    else if (st.upgrades.sandbox_unlock) { badge.textContent = 'ACT II'; name.textContent = 'Ch 4–8'; }
    else if (st.upgrades.flux_age_unlock) { badge.textContent = 'CH 3'; name.textContent = 'Flux'; }
    else if (st.upgrades.create_unlock) { badge.textContent = 'CH 2'; name.textContent = 'Kinetics'; }
    else { badge.textContent = 'CH 1'; name.textContent = 'Void'; }
  }

  function formatCostsHTML(costObj) {
    if (!costObj || Object.keys(costObj).length === 0) return '<span class="cost-tag ok">Free</span>';
    const reg = ATM.getRegistry();
    return Object.entries(costObj).filter(([, amt]) => amt > 0).map(([id, amt]) => {
      const r = reg.resources[id] || { icon: '', name: id };
      const overCap = amt > ATM.getCap(id);
      const cls = ATM.res(id) >= amt ? 'ok' : (overCap ? 'over-cap' : 'short');
      return `<span class="cost-tag ${cls}" data-cost-res="${id}" data-cost-amt="${amt}">${r.icon} ${ATM.fmt(amt)}${overCap ? ' (>Cap)' : ''} ${r.name}</span>`;
    }).join('');
  }

  function renderAccordion(key, title, bodyHtml) {
    const collapsed = !!ATM.getState().ui.collapsed[key];
    return `<div class="acc-group ${collapsed ? 'collapsed' : ''}" data-acc="${key}"><div class="acc-header" data-toggle-acc="${key}"><span>${title}</span><span>${collapsed ? '▸' : '▾'}</span></div><div class="acc-body">${bodyHtml}</div></div>`;
  }

  function renderChapterBar(filterProp, items) {
    const st = ATM.getState(), reg = ATM.getRegistry(), cur = st.ui[filterProp] || 'ALL';
    const chIds = Array.from(new Set(items.map(x => x.chapter)));
    if (chIds.length <= 1) return '';
    return `<div class="ch-bar" data-ch-bar="${filterProp}"><button class="ch-pill ${cur === 'ALL' ? 'active' : ''}" data-ch-filter="${filterProp}" data-ch-val="ALL">All Ch</button>${chIds.map(cid => {
      const ch = reg.chapters.find(c => c.id === cid);
      return `<button class="ch-pill ${cur === cid ? 'active' : ''}" data-ch-filter="${filterProp}" data-ch-val="${cid}">${cid.toUpperCase()}${ch ? ': ' + ch.name.split(' ')[0] : ''}</button>`;
    }).join('')}</div>`;
  }


  function renderPinBar() {
    const bar = $('pin-bar');
    if (!bar) return;
    const st = ATM.getPinnedGoalStatus();
    if (!st) { bar.classList.add('hidden'); bar.innerHTML = ''; return; }
    bar.classList.remove('hidden');
    const etaText = st.ready ? 'READY!' : (st.stalled ? 'Stalled / >Cap' : `ETA ${ATM.fmtETA(st.maxEta)}`);
    const etaCls = st.ready ? 'ready' : (st.stalled ? 'stalled' : '');
    const reg = ATM.getRegistry();
    const pills = st.missing.length
      ? st.missing.map(m => {
          const r = reg.resources[m.id] || { icon: '', name: m.id };
          return `<span class="cost-tag ${m.overCap ? 'over-cap' : 'short'}" data-cost-res="${m.id}" data-cost-amt="${m.amt}">${r.icon} ${ATM.fmt(m.have)}/${ATM.fmt(m.amt)}${m.overCap ? ' (>Cap)' : ''}</span>`;
        }).join('')
      : `<span class="cost-tag ok">All ingredients ready!</span>`;
    bar.innerHTML = `
      <div class="pin-head">
        <span>📌 <strong>${st.icon} ${st.name}</strong></span>
        <div style="display:flex;align-items:center;gap:6px;">
          <span class="pin-eta ${etaCls}">${etaText}</span>
          <button class="mini-btn" id="btn-jump-pin">Go ↗</button>
          <button class="popover-close" id="btn-unpin-goal">✕</button>
        </div>
      </div>
      <div class="card-costs" style="min-height:0;">${pills}</div>
    `;
  }

  function renderBottlenecksHTML() {
    const bns = ATM.getTopBottlenecks(3);
    if (!bns.length) {
      return `<div class="bn-panel"><div class="card-header"><span style="font-weight:700;font-size:0.8rem;">✅ Factory Health</span><span class="pill-tag ok">All active machines 100%</span></div></div>`;
    }
    return `<div class="bn-panel has-issues">
      <div class="card-header"><span style="font-weight:700;font-size:0.8rem;color:var(--danger);">⚠️ Top Bottlenecks (${bns.length})</span><span class="hint-text">Tap to fix</span></div>
      ${bns.map(b => `<div class="flow-row" data-jump-machine="${b.id}"><span>${b.icon} ${b.name} (x${b.owned})</span><span class="flow-neg">${Math.round(b.eff * 100)}% • ${b.bottleneck} ↗</span></div>`).join('')}
    </div>`;
  }

  function formatGemLabel(gemKey) {
    if (!gemKey) return '<span class="hint-text">Empty Slot — Tap to socket</span>';
    const [tid, rs] = gemKey.split(':'), r = Number(rs);
    const g = ATM.GEM_TYPES[tid], rar = ATM.GEM_RARITIES[r];
    if (!g || !rar) return gemKey;
    return `<span style="color:${rar.color};font-weight:700;">${g.icon} ${rar.name} ${g.name}</span><span class="hint-text">+${Math.round(g.vals[r] * 100)}% ${g.desc}</span>`;
  }

  function openGemSlotModal(slotId) {
    const ap = ATM.getState().systems.apoth;
    const slot = ATM.GEM_SLOTS.find(s => s.id === slotId);
    if (!slot || !ap) return;
    const cur = ap.slots[slotId];
    const entries = Object.entries(ap.inv).filter(([, c]) => c > 0).sort((a, b) => Number(b[0].split(':')[1]) - Number(a[0].split(':')[1]));
    let body = cur
      ? `<div class="card"><div class="card-desc">Currently Socketed:</div>${formatGemLabel(cur)}<button class="action-btn secondary" data-do-socket="${slotId}" data-gem-key="">Unsocket Gem</button></div>`
      : `<div class="card-desc">Select a gem from your bag to socket into <strong>${slot.icon} ${slot.name}</strong> (swapping is free).</div>`;
    if (entries.length) {
      body += entries.map(([k, cnt]) => {
        const [tid, rs] = k.split(':'), r = Number(rs), g = ATM.GEM_TYPES[tid], rar = ATM.GEM_RARITIES[r];
        return `<button class="action-btn secondary" style="text-align:left;display:flex;justify-content:space-between;align-items:center;" data-do-socket="${slotId}" data-gem-key="${k}"><span style="color:${rar.color};font-weight:700;">${g.icon} ${rar.name} ${g.name} (+${Math.round(g.vals[r] * 100)}%)</span><span class="pill-tag">x${cnt}</span></button>`;
      }).join('');
    } else {
      body += `<div class="card-desc">No spare gems in bag. Clear <strong>Apothic Gateways</strong> or <strong>Boss Raids</strong> to earn gems!</div>`;
    }
    openModal(`${slot.icon} Socket ${slot.name}`, body);
  }

  function renderMachineCard(m) {
    const st = ATM.getState(), reg = ATM.getRegistry();
    const owned = st.machines[m.id] || 0, paused = !!st.paused[m.id];
    const tel = ATM.getTelemetry()[m.id] || { eff: 1, bottleneck: null };
    const mode = st.ui.buyMode, qty = mode === 'max' ? Math.max(1, ATM.getMaxAffordable(m)) : mode;
    const cost = ATM.getBulkMachineCost(m, qty), boosted = st.qol.boosts[m.id] > 0;
    const io = [];
    if (m.suGen) io.push(`⚙️ +${m.suGen} SU`);
    if (m.suUse) io.push(`⚙️ -${m.suUse * st.systems.createRPM} SU`);
    if (m.ae2Channels) io.push(`📡 ${m.ae2Channels} Ch`);
    if (m.feGen) io.push(`⚡ +${ATM.fmt(m.feGen)} FE/s`);
    if (m.feUse) io.push(`⚡ -${ATM.fmt(m.feUse)} FE/s`);
    if (m.consumes) io.push('In: ' + Object.entries(m.consumes).map(([id, r]) => `${reg.resources[id]?.icon || ''} ${ATM.fmt(r)}/s`).join(', '));
    if (m.produces) io.push('Out: ' + Object.entries(m.produces).map(([id, r]) => `${reg.resources[id]?.icon || ''} ${ATM.fmt(r)}/s`).join(', '));
    if (m.itemCapBonus) io.push(`+${ATM.fmt(m.itemCapBonus)} Item Cap`);
    if (m.fluidCapBonus) io.push(`+${ATM.fmt(m.fluidCapBonus)} mB Fluid Cap`);

    let statusBadge = '';
    if (owned > 0 && (m.produces || m.consumes || m.feGen || m.suGen)) {
      statusBadge = paused ? `<span class="pill-tag warn">Paused</span>`
        : tel.full ? `<span class="pill-tag warn">Cap</span>`
        : tel.bottleneck ? `<span class="pill-tag err">⚠️ ${tel.bottleneck}</span>`
        : `<span class="pill-tag ok">${Math.round(tel.eff * 100)}%${m.miRamp ? ' 🔥' + (1 + 7 * (st.systems.mi.ramp[m.id] || 0)).toFixed(1) + 'x' : ''}${boosted ? ' ⏳4x' : ''}</span>`;
    }

    const utilBtns = [];
    if (st.upgrades.ae2_autocraft_qol) utilBtns.push(`<button class="action-btn secondary" data-ae2-queue="${m.id}" title="AE2 Auto-Build +1">📡+Q</button>`);
    if ((st.upgrades.jdt_time_bottle || st.upgrades.ars_source_qol) && owned > 0) utilBtns.push(`<button class="action-btn secondary" data-time-boost="${m.id}" ${st.qol.timeBottleSec >= 60 ? '' : 'disabled'}>⏳4x</button>`);
    if (owned > 0 && (m.produces || m.consumes || m.feGen || m.suGen)) utilBtns.push(`<button class="action-btn secondary" data-pause-machine="${m.id}">${paused ? '▶️ Resume' : '⏸️ Pause'}</button>`);
    if (owned > 0) utilBtns.push(`<button class="action-btn secondary" data-open-salvage="${m.id}">♻️ Salvage</button>`);

    return `<div class="card" id="machine-card-${m.id}">
      <div class="card-header"><span class="card-title">${m.icon} ${m.name}</span><div class="card-badges"><span class="mod-tag">${m.mod}</span>${statusBadge}<span class="pill-tag" data-owned-machine="${m.id}">x${owned}</span><button class="pin-btn ${st.ui.pinnedGoal?.type === 'machine' && st.ui.pinnedGoal?.id === m.id ? 'pinned' : ''}" data-pin-type="machine" data-pin-id="${m.id}" title="Pin Goal">📌</button></div></div>
      <div class="card-desc">${m.desc}</div>
      ${io.length ? `<div class="card-io">${io.join(' • ')}</div>` : ''}
      <div class="card-costs" data-cost-machine="${m.id}">${formatCostsHTML(cost)}</div>
      <div class="btn-row"><button class="action-btn" data-buy-machine="${m.id}" ${ATM.hasCost(cost) ? '' : 'disabled'}>Build +${qty}</button></div>
      ${utilBtns.length ? `<div class="util-row">${utilBtns.join('')}</div>` : ''}
    </div>`;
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
    const st = ATM.getState(), reg = ATM.getRegistry(), f = st.ui.sysActFilter || 'ALL';
    const act1 = [], act2 = [], act3 = [];

    // ACT I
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
        <div class="card-desc">Kills: <strong id="mf-kills">${ATM.fmt(mf.kills)}</strong> • Loot: <strong>${mfs.lootMult.toFixed(2)}x</strong> (Hold to upgrade)</div>
        ${upgs.map(u => { const cost = ATM.getMobFarmUpgradeCost(u.key); return `<div class="card"><div class="card-header"><span style="font-weight:700;font-size:0.82rem;" data-mf-lv="${u.key}">${u.name} (Lv ${u.lv})</span><span class="hint-text">${u.desc}</span></div><div class="card-costs" data-cost-mf="${u.key}">${formatCostsHTML(cost)}</div><button class="action-btn" data-mf-upg="${u.key}" ${ATM.hasCost(cost) ? '' : 'disabled'}>Upgrade</button></div>`; }).join('')}
        ${!mf.hopper ? (st.upgrades.xp_hopper_tech ? `<div class="card"><div class="card-costs" data-cost-mf="hopper">${formatCostsHTML(ATM.getMobFarmUpgradeCost('hopper'))}</div><button class="action-btn claim" data-mf-upg="hopper" ${ATM.hasCost(ATM.getMobFarmUpgradeCost('hopper')) ? '' : 'disabled'}>Install XP Absorption Hopper</button></div>` : `<div class="hint-text">Unlock <strong>XP Absorption Hopper Tech</strong> in ✨ Tech to collect Liquid XP!</div>`) : `<span class="pill-tag ok">✅ XP Hopper Active (Liquid XP)</span>`}
      `));
      const gwState = st.systems.gateway;
      const gwBody = gwState.activeId
        ? (() => { const gw = ATM.GATEWAYS[gwState.activeId], whp = gw.baseHp * Math.pow(1.45, gwState.wave - 1); return `<div class="card-desc"><strong>${gw.icon} ${gw.name}</strong> — Wave ${gwState.wave}/${gw.waves} (ETA: ${ATM.fmtETA((whp - gwState.progress) / Math.max(1, mfs.dps))})</div><div class="prog-wrap"><div class="prog-fill" id="gw-prog-fill" style="width:${Math.min(100, (gwState.progress / whp) * 100)}%"></div></div>`; })()
        : Object.values(ATM.GATEWAYS).map(gw => `<div class="card"><div class="card-header"><span style="font-weight:700;">${gw.icon} ${gw.name}</span><span class="pill-tag">Clears: ${gwState.clears[gw.id] || 0}</span></div><div class="card-costs" data-cost-gw="${gw.id}">${formatCostsHTML(gw.cost)}</div><button class="action-btn" data-start-gw="${gw.id}" ${ATM.hasCost(gw.cost) ? '' : 'disabled'}>Open Gateway</button></div>`).join('');
      act1.push(renderAccordion('sys_gateways', `🌀 Apothic Gateways [${gwState.activeId ? 'ACTIVE' : 'Idle'}]`, gwBody));
      const ap = st.systems.apoth;
      const totalGems = Object.values(ap.inv).reduce((a, b) => a + b, 0) + Object.values(ap.slots).filter(Boolean).length;
      const fuseable = Object.entries(ap.inv).filter(([k, cnt]) => cnt >= 3 && Number(k.split(':')[1]) < 3);
      const apothBody = `
        <div class="card-desc">Earn gems from Gateways &amp; Boss Raids. Swap loadouts freely anytime!</div>
        <div class="btn-row">
          <button class="mini-btn" data-gem-preset="warlord">⚔️ DPS Preset</button>
          <button class="mini-btn" data-gem-preset="earth">⚙️ Speed Preset</button>
          <button class="mini-btn" data-gem-preset="brawling">💀 Farm Preset</button>
          <button class="mini-btn" data-gem-preset="vault">📦 Cap Preset</button>
        </div>
        <div class="gem-grid">${ATM.GEM_SLOTS.map(s => `<div class="gem-slot" data-open-gem-slot="${s.id}"><strong>${s.icon} ${s.name}</strong>${formatGemLabel(ap.slots[s.id])}</div>`).join('')}</div>
        ${fuseable.length ? `<div class="card" style="padding:8px;"><strong style="font-size:0.78rem;">✂️ Gem Cutting Table (3x → Next Rarity)</strong><div class="btn-row" style="margin-top:4px;">${fuseable.map(([k, cnt]) => {
          const [tid, rs] = k.split(':'), r = Number(rs), g = ATM.GEM_TYPES[tid], nr = ATM.GEM_RARITIES[r + 1];
          return `<button class="action-btn" style="padding:6px;font-size:0.74rem;" data-fuse-gem="${k}">Fuse 3x ${g.icon} → ${nr.name} (${cnt})</button>`;
        }).join('')}</div></div>` : `<div class="hint-text">Collect 3 identical gems in your bag to fuse them into a higher rarity.</div>`}
      `;
      act1.push(renderAccordion('sys_apoth', `💎 Apotheosis Gem Loadout [${totalGems} gems]`, apothBody));
    }

    // ACT II
    if (st.upgrades.ae2_autocraft_qol) {
      act2.push(renderAccordion('sys_ae2q', `📡 AE2 Auto-Build Queue [${st.qol.ae2Queue.length} queued]`, st.qol.ae2Queue.length
        ? st.qol.ae2Queue.map(j => `<div>📡 Auto-building <strong>${j.id}</strong> → target x${j.targetCount}</div>`).join('') + `<button class="action-btn secondary" id="btn-clear-ae2q">Clear Queue</button>`
        : `<div class="card-desc">Tap <strong>📡+Q</strong> on any machine in ⚙️ Auto to auto-build it!</div>`));
    }
    if ((st.machines.hnn_sim_chamber || 0) > 0) {
      const hi = ATM.getHnnInfo();
      const hStatus = hi.activeCount === 0 ? 'Idle' : (hi.bottleneck ? `⚠️ ${hi.bottleneck}` : `${Math.round(hi.eff * 100)}%`);
      const hHead = `<div class="card-desc">Prediction Matrix upkeep per active model/chamber: <strong>🏺 0.8 Clay/s, 🪙 0.4 Iron/s, 🟨 0.3 Sand/s</strong>.</div>`;
      act2.push(renderAccordion('sys_hnn', `🧠 Hostile Neural Networks [${hStatus}]`, hHead + Object.values(ATM.HNN_MODELS).map(def => {
        const ms = st.systems.hnn[def.id], tier = ATM.getHnnTier(ms.xp);
        return `<div class="card"><div class="card-header"><span style="font-weight:700;">${def.icon} ${def.name}</span><span class="pill-tag ok">${tier.name} (${tier.mult}x)</span></div><div class="card-desc">XP: ${ATM.fmt(ms.xp)}${tier.next ? ' / ' + tier.next : ' (MAX)'}</div><button class="action-btn ${ms.active ? 'claim' : ''}" data-hnn-toggle="${def.id}">${ms.active ? 'Running' : 'Start Training'}</button></div>`;
      }).join('')));
    }
    if ((st.machines.bee_sim_hive || 0) > 0) {
      const b = st.systems.bees, gn = ['Normal (1x)', 'High (1.35x)', 'Very High (1.75x)', 'Omega (2.25x)'];
      const pCost = ATM.getBeeGeneCost('productivity'), mCost = ATM.getBeeGeneCost('metaturnal');
      act2.push(renderAccordion('sys_bees', `🐝 Productive Bees Gene Splicer [${gn[b.productivityGene]}]`, `
        <div class="card"><div class="card-header"><span style="font-weight:700;">Productivity Gene (${gn[b.productivityGene]})</span></div>
        ${pCost ? `<div class="card-costs" data-cost-bee="productivity">${formatCostsHTML(pCost)}</div><button class="action-btn" data-bee-gene="productivity" ${ATM.hasCost(pCost) ? '' : 'disabled'}>Splice Productivity</button>` : `<span class="pill-tag ok">✅ Max Omega Gene</span>`}</div>
        <div class="card"><div class="card-header"><span style="font-weight:700;">Metaturnal Trait (+25%)</span></div>
        ${mCost ? `<div class="card-costs" data-cost-bee="metaturnal">${formatCostsHTML(mCost)}</div><button class="action-btn" data-bee-gene="metaturnal" ${ATM.hasCost(mCost) ? '' : 'disabled'}>Splice Metaturnal</button>` : `<span class="pill-tag ok">✅ Metaturnal Active</span>`}</div>
      `));
    }
    if ((st.machines.mek_fission || 0) > 0) {
      const fis = st.systems.fission;
      act2.push(renderAccordion('sys_fission', `☢️ Mekanism Fission [${fis.scrammed ? 'SCRAM' : fis.burnRate + ' mB/t'}]`, `<div class="card-desc">Auto-scrams safely if cooling Water runs dry.</div><div class="btn-row">${[1, 5, 10, 20, 25].map(v => `<button class="action-btn secondary ${fis.burnRate === v && !fis.scrammed ? 'active-choice' : ''}" data-fission-burn="${v}">${v} mB/t</button>`).join('')}</div>`));
    }
    if ((st.machines.occult_miner || 0) > 0) {
      const occ = st.systems.occultism, canRep = occ.durability < 99.9 && ATM.hasCost(ATM.OCCULT_REPAIR_COST);
      act2.push(renderAccordion('sys_occult', `🕯️ Occultism Miner [${occ.eternalStella ? 'Unbreakable' : Math.round(occ.durability) + '%'}]`, !occ.eternalStella
        ? `<div class="card-costs" data-cost-occult="1">${formatCostsHTML(ATM.OCCULT_REPAIR_COST)}</div><button class="action-btn" id="btn-repair-occult" ${canRep ? '' : 'disabled'}>Repair Demon Miner</button>`
        : `<span class="pill-tag ok">✨ Eternal Stella Active</span>`));
    }

    // ACT III
    if (st.upgrades.hephaestus_unlock) {
      const fg = st.systems.forge, cap = fg.tier * 500, reqTier = fg.tier * 300;
      const canCrys = fg.aureal >= 150 && fg.souls >= 150 && fg.blood >= 150 && fg.xp >= 150 && ATM.hasCost(ATM.FORGE_CRYSTAL_COST);
      const canTier = fg.tier < 5 && fg.aureal >= reqTier && fg.souls >= reqTier && fg.blood >= reqTier && fg.xp >= reqTier;
      const ess = [['aureal', '✨', 'Aureal'], ['souls', '👻', 'Souls'], ['blood', '🩸', 'Blood'], ['xp', '🧪', 'XP']];
      act3.push(renderAccordion('sys_forge', `🔨 Hephaestus Forge [Tier ${fg.tier} • +${(fg.tier - 1) * 15}% All]`, `
        <div class="card-header"><span class="card-desc">Balance all 4 Essences (hold +100 to fill). ${st.upgrades.forge_autofeeder ? '<strong style="color:var(--green)">🤖 Auto-Feeder Active</strong>' : ''}</span>${st.upgrades.forge_autofeeder ? `<button class="mini-btn" id="btn-forge-autocrystal">Auto-Craft Crystals: ${fg.autoCrystal ? 'ON' : 'OFF'}</button>` : ''}</div>
        <div class="meter-grid">${ess.map(([k, ic, nm]) => {
          const c = ATM.FORGE_CHARGE_COSTS[k], ok = fg[k] < cap && ATM.hasCost(c);
          return `<div class="meter-box">${ic} ${nm}: <strong data-forge-val="${k}">${Math.floor(fg[k])}/${cap}</strong><div class="card-costs" style="margin:3px 0;" data-cost-fcharge="${k}">${formatCostsHTML(c)}</div><button class="action-btn" style="padding:5px;font-size:0.74rem;" data-forge-charge="${k}" ${ok ? '' : 'disabled'}>+100</button></div>`;
        }).join('')}</div>
        <div class="card-costs" style="margin-top:4px;" data-cost-fcrystal="1">${formatCostsHTML(ATM.FORGE_CRYSTAL_COST)}</div>
        <div class="btn-row">
          <button class="action-btn" data-forge-ritual="runic_crystal" ${canCrys ? '' : 'disabled'}>Forge Runic Crystal (150 ea)</button>
          <button class="action-btn" data-forge-ritual="upgrade_tier" ${canTier ? '' : 'disabled'}>${fg.tier >= 5 ? 'Max Tier (5)' : `Upgrade Tier (${reqTier} ea)`}</button>
        </div>
      `));
    }
    if (st.upgrades.paradox_unlock) {
      const px = st.systems.paradox, targets = ['antimatter', 'allthemodium', 'vibranium', 'unobtainium', 'piglich_heart', 'nether_star'];
      act3.push(renderAccordion('sys_paradox', `🌀 JDT Paradox Machine [${px.lockedSec > 0 ? 'COOLING ' + Math.ceil(px.lockedSec) + 's' : Math.round(px.instability) + '% Instability'}]`, `
        <div class="card-desc">Spend 2m Time-in-a-Bottle + 4 Time Crystals to duplicate +25% of a rare stock (max +25).</div>
        <div class="card-costs" data-cost-paradox="1">${formatCostsHTML({ paradox_cell: 4 })}</div>
        <div class="prog-wrap"><div class="prog-fill danger" id="px-prog-fill" style="width:${px.instability}%"></div></div>
        <div class="btn-row">${targets.map(rid => {
          const r = reg.resources[rid] || { icon: '', name: rid };
          const ok = px.lockedSec <= 0 && st.qol.timeBottleSec >= 120 && ATM.hasCost({ paradox_cell: 4 }) && ATM.res(rid) >= 1;
          return `<button class="action-btn" style="flex:1 1 45%;font-size:0.76rem;padding:7px;" data-paradox-dupe="${rid}" ${ok ? '' : 'disabled'}>Dupe ${r.icon} ${r.name}</button>`;
        }).join('')}</div>
      `));
    }
    if (st.upgrades.act3_unlock) {
      const rs = st.systems.raid, dps = ATM.getBossDPS();
      let raidBody = `<div class="card-header"><span class="card-desc">Boss Raid DPS: <strong>${ATM.fmt(dps)}</strong></span><button class="mini-btn" id="btn-raid-repeat">Auto-Repeat: ${rs.autoRepeat ? 'ON' : 'OFF'}</button></div>`;
      raidBody += rs.activeId
        ? (() => { const rd = ATM.RAIDS[rs.activeId]; return `<div class="card-desc">Active: <strong>${rd.icon} ${rd.name}</strong> (ETA: ${ATM.fmtETA((rd.hp - rs.progress) / Math.max(1, dps))})</div><div class="prog-wrap"><div class="prog-fill gold" id="raid-prog-fill" style="width:${Math.min(100, (rs.progress / rd.hp) * 100)}%"></div></div>`; })()
        : Object.values(ATM.RAIDS).filter(rd => !rd.req || st.upgrades[rd.req]).map(rd => `<div class="card"><div class="card-header"><span style="font-weight:700;">${rd.icon} ${rd.name}</span><span class="pill-tag">Clears: ${rs.clears[rd.id] || 0}</span></div><div class="card-costs" data-cost-raid="${rd.id}">${formatCostsHTML(rd.cost)}</div><button class="action-btn" data-start-raid="${rd.id}" ${ATM.hasCost(rd.cost) ? '' : 'disabled'}>Launch Raid (${ATM.fmtETA(rd.hp / Math.max(1, dps))})</button></div>`).join('');
      act3.push(renderAccordion('sys_raids', `⚔️ Dimensional Boss Raids [${rs.activeId ? 'IN COMBAT' : ATM.fmt(dps) + ' DPS'}]`, raidBody));
    }
    if (st.discovered.atm_star) {
      const hasTank = !!st.upgrades.creative_fluid_tank, hasVend = (st.machines.creative_vending || 0) > 0;
      const vt = st.systems.mi.vendingTarget;
      const itemOpts = Object.values(reg.resources).filter(r => r.type !== 'fluid' && r.id !== 'atm_star' && st.discovered[r.id]);
      const cBody = `
        <div class="card-desc">💧 <strong>Creative Fluid Tank:</strong> ${hasTank ? '<span style="color:var(--green)">ACTIVE (All fluids locked at MAX)</span>' : 'Unlock in ✨ Tech (Ch. 13)'}</div>
        ${hasVend ? `<div class="card"><div class="card-desc">♾️ <strong>Creative Vending Target:</strong> ${vt ? reg.resources[vt]?.icon + ' ' + reg.resources[vt]?.name + ' (MAX)' : 'None selected'}</div><select id="creative-vending-select" class="select-input" style="max-width:100%;"><option value="">-- Select Infinite Item --</option>${itemOpts.map(r => `<option value="${r.id}" ${vt === r.id ? 'selected' : ''}>${r.icon} ${r.name} (${r.mod})</option>`).join('')}</select></div>` : `<div class="hint-text">Build a <strong>Creative Vending Upgrade</strong> in ⚙️ Auto (Ch. 13) to lock any non-Star item at infinite MAX!</div>`}
      `;
      act3.push(renderAccordion('sys_creative', `♾️ Creative Controls [${hasTank ? '💧' : ''}${hasVend ? '♾️' : 'Locked'}]`, cBody));
    }
    if (st.upgrades.runic_altar_unlock) {
      const forged = st.systems.starAltar.forged, readyCount = ATM.STAR_COMPONENTS.filter(c => (forged[c.id] || 0) >= 1).length;
      const canForge = readyCount === ATM.STAR_COMPONENTS.length && ATM.hasCost(ATM.ATM_STAR_ALLOY_COST);
      act3.push(renderAccordion('sys_altar', `⭐ The Runic Star Altar [${readyCount}/8 • ${ATM.fmt(ATM.res('atm_star'))} Stars]`, `
        <div class="card-desc">Assemble all 8 ATM Star Components (hold to craft) + Alloys to forge <strong>The ATM Star</strong>.</div>
        <div class="star-grid">${ATM.STAR_COMPONENTS.map(c => {
          const cnt = forged[c.id] || 0;
          return `<div class="star-slot ${cnt > 0 ? 'ready' : ''}" data-star-slot="${c.id}"><div style="display:flex;justify-content:space-between;align-items:center;gap:4px;"><strong data-star-cnt="${c.id}">${c.icon} ${c.name} (x${cnt})</strong><button class="pin-btn ${st.ui.pinnedGoal?.type === 'starComp' && st.ui.pinnedGoal?.id === c.id ? 'pinned' : ''}" data-pin-type="starComp" data-pin-id="${c.id}" title="Pin Goal">📌</button></div><div class="card-costs" data-cost-scomp="${c.id}">${formatCostsHTML(c.cost)}</div><button class="action-btn" style="padding:6px;font-size:0.76rem;" data-craft-star-comp="${c.id}" ${ATM.hasCost(c.cost) ? '' : 'disabled'}>Craft</button></div>`;
        }).join('')}</div>
        <div class="card-costs" style="margin-top:6px;" data-cost-astar="1">${formatCostsHTML(ATM.ATM_STAR_ALLOY_COST)}</div>
        <button class="action-btn claim" id="btn-forge-star" ${canForge ? '' : 'disabled'}>⭐ FORGE THE ATM STAR (${readyCount}/8)</button>
      `));
    }

    const toolbar = `<div class="toolbar"><span class="hint-text">Filter Systems:</span><div class="seg-group">${['ALL', 'ACT1', 'ACT2', 'ACT3'].map(v => `<button class="seg-btn ${f === v ? 'active' : ''}" data-sys-filter="${v}">${v === 'ALL' ? 'All' : v.replace('ACT', 'Act ')}</button>`).join('')}</div></div>`;
    const combined = [...(f === 'ALL' || f === 'ACT1' ? act1 : []), ...(f === 'ALL' || f === 'ACT2' ? act2 : []), ...(f === 'ALL' || f === 'ACT3' ? act3 : [])];
    return toolbar + (combined.length ? combined.join('') : `<div class="card"><div class="card-desc">No interactive systems unlocked in this Act yet. Progress in ✨ Tech!</div></div>`);
  }

  function renderAutoListHTML() {
    const st = ATM.getState(), reg = ATM.getRegistry(), q = (st.ui.autoSearch || '').toLowerCase().trim(), chF = st.ui.autoChapterFilter || 'ALL';
    const filtered = reg.machines.filter(m => {
      if (!ATM.isUnlocked(m) || (chF !== 'ALL' && m.chapter !== chF) || (st.ui.autoModFilter !== 'ALL' && m.mod !== st.ui.autoModFilter)) return false;
      if (!q || m.name.toLowerCase().includes(q) || m.mod.toLowerCase().includes(q)) return true;
      return (m.produces && Object.keys(m.produces).some(id => (reg.resources[id]?.name || id).toLowerCase().includes(q))) ||
             (m.consumes && Object.keys(m.consumes).some(id => (reg.resources[id]?.name || id).toLowerCase().includes(q)));
    });
    if (!filtered.length) return `<div class="card"><div class="card-desc">No matching automations unlocked yet.</div></div>`;
    if (chF !== 'ALL') return filtered.map(renderMachineCard).join('');
    const groups = {};
    filtered.forEach(m => {
      let lbl;
      if (st.ui.autoView === 'chapter') { const ch = reg.chapters.find(c => c.id === m.chapter); lbl = ch ? `${ch.id.toUpperCase()}: ${ch.name}` : m.chapter; }
      else if (st.ui.autoView === 'mod') lbl = `🧩 ${m.mod}`;
      else {
        lbl = m.feGen ? '⚡ Power Generation (FE/s)' : m.suGen ? '⚙️ Kinetic Stress (SU)'
          : m.produces ? (() => { const r = reg.resources[Object.keys(m.produces)[0]]; return r ? `${r.icon} ${r.name} Producers` : 'Producers'; })() : '📦 Storage & Utility';
      }
      (groups[lbl] = groups[lbl] || []).push(m);
    });
    const pref = st.ui.autoView === 'chapter' ? 'ch_' : st.ui.autoView === 'mod' ? 'mod_' : 'fn_';
    return Object.entries(groups).map(([lbl, list]) => renderAccordion(pref + lbl, `${lbl} (${list.length})`, list.map(renderMachineCard).join(''))).join('');
  }

  function renderFlowListHTML() {
    const st = ATM.getState(), reg = ATM.getRegistry(), tel = ATM.getTelemetry(), subTel = ATM.getSubsystemTelemetry(), rates = ATM.getRates();
    const q = (st.ui.flowSearch || '').toLowerCase().trim();
    const chF = st.ui.flowChapterFilter || 'ALL', modF = st.ui.flowModFilter || 'ALL', signF = st.ui.flowSignFilter || 'ALL';
    const cards = Object.values(reg.resources).filter(r => {
      if (!st.discovered[r.id]) return false;
      if (chF !== 'ALL' && r.chapter !== chF) return false;
      if (modF !== 'ALL' && r.mod !== modF) return false;
      if (q && !r.name.toLowerCase().includes(q) && !r.mod.toLowerCase().includes(q) && !r.id.toLowerCase().includes(q)) return false;
      return true;
    }).map(r => {
      const rows = [];
      reg.machines.forEach(m => {
        const owned = st.machines[m.id] || 0; if (owned <= 0) return;
        const t = tel[m.id] || { prod: {}, cons: {} };
        if (m.produces && m.produces[r.id]) rows.push(`<div class="flow-row" data-jump-machine="${m.id}"><span>${m.icon} ${m.name} (x${owned}) ${st.paused[m.id] ? '⏸️' : ''}</span><span class="flow-pos">+${ATM.fmt(t.prod[r.id] || 0)}/s ↗</span></div>`);
        if (m.consumes && m.consumes[r.id]) rows.push(`<div class="flow-row" data-jump-machine="${m.id}"><span>${m.icon} ${m.name} (x${owned}) ${st.paused[m.id] ? '⏸️' : ''}</span><span class="flow-neg">-${ATM.fmt(t.cons[r.id] || 0)}/s ↗</span></div>`);
      });
      if (subTel.mobFarm?.[r.id] > 0) rows.push(`<div class="flow-row" data-jump-sys="ACT1"><span>💀 Dark-Room Mob Farm (🎛️ Systems)</span><span class="flow-pos">+${ATM.fmt(subTel.mobFarm[r.id])}/s ↗</span></div>`);
      if (subTel.hnn?.[r.id] > 0) rows.push(`<div class="flow-row" data-jump-sys="ACT2"><span>🧠 HNN Simulation Chamber (🎛️ Systems)</span><span class="flow-pos">+${ATM.fmt(subTel.hnn[r.id])}/s ↗</span></div>`);
      if (subTel.hnnCons?.[r.id] > 0) rows.push(`<div class="flow-row" data-jump-sys="ACT2"><span>🧠 HNN Prediction Matrix Upkeep</span><span class="flow-neg">-${ATM.fmt(subTel.hnnCons[r.id])}/s ↗</span></div>`);
      if (!rows.length) return '';
      const net = rates[r.id] || 0;
      if (signF === 'NEG' && net >= -0.005) return '';
      if (signF === 'POS' && net <= 0.005) return '';
      return renderAccordion('flow_' + r.id, `${r.icon} ${r.name} — ${ATM.fmt(ATM.res(r.id))}/${ATM.fmt(ATM.getCap(r.id))} (${net >= 0 ? '+' : ''}${ATM.fmt(net)}/s)`, rows.join(''));
    }).filter(Boolean);
    return cards.length ? cards.join('') : `<div class="card"><div class="card-desc">No matching active resource flows.</div></div>`;
  }

  function renderMain() {
    const st = ATM.getState(), reg = ATM.getRegistry(), main = $('main-content'), tab = st.ui.activeTab;
    document.querySelectorAll('.ch-bar[data-ch-bar]').forEach(el => { chBarScroll[el.dataset.chBar] = el.scrollLeft; });
    $('dev-bar').classList.toggle('hidden', !st.ui.showDevBar);
    $('quest-dot').classList.toggle('hidden', !reg.quests.some(q => ATM.isUnlocked(q) && ATM.isQuestReady(q)));

    if (tab === 'actions') {
      const unlockedA = reg.actions.filter(ATM.isUnlocked), wf = st.ui.workChapterFilter || 'ALL';
      const shownA = wf === 'ALL' ? unlockedA : unlockedA.filter(a => a.chapter === wf);
      main.innerHTML = renderChapterBar('workChapterFilter', unlockedA) + shownA.map(a => `<div class="card"><div class="card-header"><span class="card-title">${a.icon} ${a.name}</span><span class="mod-tag">${a.mod}</span></div><div class="card-desc">${a.desc}</div><div class="card-costs" data-cost-action="${a.id}">${formatCostsHTML(a.cost)}</div><button class="action-btn" data-action="${a.id}" ${ATM.hasCost(a.cost) ? '' : 'disabled'}>${a.btnText || 'Perform'}</button></div>`).join('');
    } else if (tab === 'machines') {
      const allU = reg.machines.filter(ATM.isUnlocked), mods = ['ALL', ...Array.from(new Set(allU.map(m => m.mod)))];
      const toolbar = `<div class="toolbar"><div class="search-wrap"><input id="auto-search-input" class="search-input" type="text" placeholder="Search machine, mod, input/output..." value="${st.ui.autoSearch || ''}" /><button class="search-clear ${st.ui.autoSearch ? '' : 'hidden'}" data-clear-search="auto" title="Clear">✕</button></div><select id="auto-mod-select" class="select-input">${mods.map(md => `<option value="${md}" ${st.ui.autoModFilter === md ? 'selected' : ''}>Mod: ${md}</option>`).join('')}</select><div class="seg-group">${[['chapter','By Ch'],['mod','By Mod'],['function','By Func']].map(([v,l]) => `<button class="seg-btn ${st.ui.autoView === v ? 'active' : ''}" data-auto-view="${v}">${l}</button>`).join('')}</div><div class="seg-group">${[[1,'1x'],[5,'5x'],['max','Max']].map(([v,l]) => `<button class="seg-btn ${st.ui.buyMode === v ? 'active' : ''}" data-buy-mode="${v}">${l}</button>`).join('')}</div></div>`;
      main.innerHTML = renderChapterBar('autoChapterFilter', allU) + toolbar + `<div id="auto-list" style="display:flex;flex-direction:column;gap:10px;">${renderAutoListHTML()}</div>`;
    } else if (tab === 'systems') {
      main.innerHTML = renderSystemsTab();
    } else if (tab === 'flow') {
      const discRes = Object.values(reg.resources).filter(r => st.discovered[r.id]);
      const fMods = ['ALL', ...Array.from(new Set(discRes.map(r => r.mod)))];
      const fSign = st.ui.flowSignFilter || 'ALL';
      const fBar = `<div class="toolbar"><div class="search-wrap"><input id="flow-search-input" class="search-input" type="text" placeholder="Search resource or mod..." value="${st.ui.flowSearch || ''}" /><button class="search-clear ${st.ui.flowSearch ? '' : 'hidden'}" data-clear-search="flow" title="Clear">✕</button></div><select id="flow-mod-select" class="select-input">${fMods.map(md => `<option value="${md}" ${st.ui.flowModFilter === md ? 'selected' : ''}>Mod: ${md}</option>`).join('')}</select><div class="seg-group">${[['ALL','All'],['NEG','Deficit -'],['POS','Surplus +']].map(([v,l]) => `<button class="seg-btn ${fSign === v ? 'active' : ''}" data-flow-sign="${v}">${l}</button>`).join('')}</div></div>`;
      main.innerHTML = `<div id="flow-bottlenecks">${renderBottlenecksHTML()}</div>${renderChapterBar('flowChapterFilter', discRes)}${fBar}<div class="card-desc" style="padding:0 4px;">Tap any row to jump straight to it.</div><div id="flow-list" style="display:flex;flex-direction:column;gap:10px;">${renderFlowListHTML()}</div>`;
    } else if (tab === 'upgrades') {
      const allAvail = reg.upgrades.filter(u => ATM.isUnlocked(u) && !st.upgrades[u.id]), mods = ['ALL', ...Array.from(new Set(allAvail.map(u => u.mod)))];
      const tf = st.ui.techChapterFilter || 'ALL';
      const avail = allAvail.filter(u => (tf === 'ALL' || u.chapter === tf) && (st.ui.techModFilter === 'ALL' || u.mod === st.ui.techModFilter));
      const bought = reg.upgrades.filter(u => st.upgrades[u.id]);
      let html = renderChapterBar('techChapterFilter', allAvail) + `<div class="toolbar"><span class="hint-text">Filter Tech by Mod:</span><select id="tech-mod-select" class="select-input">${mods.map(md => `<option value="${md}" ${st.ui.techModFilter === md ? 'selected' : ''}>${md}</option>`).join('')}</select></div>`;
      html += avail.map(u => `<div class="card"><div class="card-header"><span class="card-title">${u.icon} ${u.name}</span><div class="card-badges"><span class="mod-tag">${u.mod}</span><button class="pin-btn ${st.ui.pinnedGoal?.type === 'upgrade' && st.ui.pinnedGoal?.id === u.id ? 'pinned' : ''}" data-pin-type="upgrade" data-pin-id="${u.id}" title="Pin Goal">📌</button></div></div><div class="card-desc">${u.desc}</div><div class="card-costs" data-cost-upgrade="${u.id}">${formatCostsHTML(u.cost)}</div><button class="action-btn" data-buy-upgrade="${u.id}" ${ATM.hasCost(u.cost) ? '' : 'disabled'}>Craft / Unlock</button></div>`).join('');
      if (bought.length) html += renderAccordion('unlocked_tech', `✅ Unlocked Tech (${bought.length})`, `<div class="card-desc">${bought.map(u => `${u.icon} ${u.name}`).join(' • ')}</div>`);
      main.innerHTML = html;
    } else if (tab === 'quests') {
      const allQ = reg.quests.filter(ATM.isUnlocked), qf = st.ui.questChapterFilter || 'ALL';
      const visible = allQ.filter(q => (qf === 'ALL' || q.chapter === qf) && (!st.ui.hideClaimedQuests || !st.quests[q.id]));
      const bar = renderChapterBar('questChapterFilter', allQ) + `<div class="toolbar"><span class="hint-text">Quests: <strong>${Object.keys(st.quests).length}/${reg.quests.length}</strong></span><button class="mini-btn" id="btn-hide-claimed">${st.ui.hideClaimedQuests ? 'Show Claimed' : 'Hide Claimed'}</button></div>`;
      main.innerHTML = bar + visible.map(q => {
        const done = !!st.quests[q.id], ready = ATM.isQuestReady(q);
        return `<div class="card ${done ? 'completed' : ''}"><div class="card-header"><span class="card-title">${done ? '✅' : '📘'} ${q.title}</span><div class="card-badges"><span class="mod-tag">${q.mod}</span><span class="pill-tag ${done || ready ? 'ok' : ''}" data-q-badge="${q.id}">${done ? 'Claimed' : ready ? 'Ready!' : 'Active'}</span></div></div><div class="card-desc">${q.desc}</div>${!done ? `<button class="action-btn ${ready ? 'claim' : ''}" data-claim-quest="${q.id}" ${ready ? '' : 'disabled'}>${ready ? 'Claim Reward' : 'In Progress'}</button>` : ''}</div>`;
      }).join('');
    } else if (tab === 'settings') {
      main.innerHTML = `
        <div class="card"><div class="card-title">Save &amp; Backup (v15 • Economy Overhaul & UX Polish)</div>
          <div class="card-desc">Autosaves every 15s. Backwards-compatible with v1–v15 Base64 saves.</div>
          <button class="action-btn" id="btn-export-b64">📋 Copy Base64 Save</button>
          <button class="action-btn" id="btn-import-b64">📥 Import Save Code</button>
          <button class="action-btn secondary" id="btn-toggle-dev">⏱️ Time-Warp Bar: ${st.ui.showDevBar ? 'ON' : 'OFF'}</button>
          <button class="action-btn secondary" id="btn-self-test">🧪 Run Self-Test (14 Checks)</button>
          <button class="action-btn danger" id="btn-hard-reset">🗑️ Hard Reset Save</button>
        </div>
        <div class="card"><div class="card-title">Factory Stats</div><div class="card-desc">Playtime: ${ATM.fmt(st.stats.totalPlaySec / 60)} min • Kills: ${ATM.fmt(st.systems.mobFarm.kills)} • Salvaged: ${ATM.fmt(st.stats.salvaged)} • ATM Stars: ${ATM.fmt(ATM.res('atm_star'))} • Quests: ${Object.keys(st.quests).length}/${reg.quests.length}</div></div>
      `;
    }
    document.querySelectorAll('.ch-bar[data-ch-bar]').forEach(el => { if (chBarScroll[el.dataset.chBar]) el.scrollLeft = chBarScroll[el.dataset.chBar]; });
    renderPinBar();
    dirty = false;
  }

  function updateLiveValues() {
    renderResourceStrip();
    renderPinBar();
    if (activePopover) renderPopoverContent();
    const st = ATM.getState(), reg = ATM.getRegistry(), tab = st.ui.activeTab;
    $('quest-dot').classList.toggle('hidden', !reg.quests.some(q => ATM.isUnlocked(q) && ATM.isQuestReady(q)));

    if (tab === 'actions') {
      reg.actions.filter(ATM.isUnlocked).forEach(a => {
        const btn = document.querySelector(`[data-action="${a.id}"]`), cEl = document.querySelector(`[data-cost-action="${a.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(a.cost); if (cEl) cEl.innerHTML = formatCostsHTML(a.cost);
      });
    } else if (tab === 'machines') {
      reg.machines.filter(ATM.isUnlocked).forEach(m => {
        const mode = st.ui.buyMode, qty = mode === 'max' ? Math.max(1, ATM.getMaxAffordable(m)) : mode, cost = ATM.getBulkMachineCost(m, qty);
        const btn = document.querySelector(`[data-buy-machine="${m.id}"]`), cEl = document.querySelector(`[data-cost-machine="${m.id}"]`), ownEl = document.querySelector(`[data-owned-machine="${m.id}"]`);
        if (ownEl) ownEl.textContent = `x${st.machines[m.id] || 0}`;
        if (btn) { btn.disabled = !ATM.hasCost(cost); btn.textContent = `Build +${qty}`; }
        if (cEl) cEl.innerHTML = formatCostsHTML(cost);
      });
    } else if (tab === 'systems') {
      const mf = st.systems.mobFarm, killsEl = $('mf-kills');
      if (killsEl) killsEl.textContent = ATM.fmt(mf.kills);
      ['dreadfulDirt', 'fans', 'masherSharpness', 'masherLooting', 'masherBeheading', 'hopper'].forEach(k => {
        const btn = document.querySelector(`[data-mf-upg="${k}"]`), cEl = document.querySelector(`[data-cost-mf="${k}"]`), lvEl = document.querySelector(`[data-mf-lv="${k}"]`);
        if (!btn && !cEl) return;
        const cost = ATM.getMobFarmUpgradeCost(k);
        if (btn) btn.disabled = !ATM.hasCost(cost);
        if (cEl) cEl.innerHTML = formatCostsHTML(cost);
        if (lvEl) lvEl.textContent = lvEl.textContent.replace(/\(Lv \d+\)/, `(Lv ${mf[k] || 0})`);
      });
      Object.values(ATM.GATEWAYS).forEach(gw => {
        const btn = document.querySelector(`[data-start-gw="${gw.id}"]`), cEl = document.querySelector(`[data-cost-gw="${gw.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(gw.cost); if (cEl) cEl.innerHTML = formatCostsHTML(gw.cost);
      });
      const gwFill = $('gw-prog-fill'), gwS = st.systems.gateway;
      if (gwFill && gwS.activeId) { const gw = ATM.GATEWAYS[gwS.activeId]; gwFill.style.width = Math.min(100, (gwS.progress / (gw.baseHp * Math.pow(1.45, gwS.wave - 1))) * 100) + '%'; }
      const rFill = $('raid-prog-fill'), rS = st.systems.raid;
      if (rFill && rS.activeId) { const rd = ATM.RAIDS[rS.activeId]; rFill.style.width = Math.min(100, (rS.progress / rd.hp) * 100) + '%'; }
      const pxFill = $('px-prog-fill'); if (pxFill) pxFill.style.width = st.systems.paradox.instability + '%';
      ['productivity', 'metaturnal'].forEach(k => {
        const btn = document.querySelector(`[data-bee-gene="${k}"]`), cEl = document.querySelector(`[data-cost-bee="${k}"]`), c = ATM.getBeeGeneCost(k);
        if (btn && c) btn.disabled = !ATM.hasCost(c); if (cEl && c) cEl.innerHTML = formatCostsHTML(c);
      });
      const repBtn = $('btn-repair-occult'), repC = document.querySelector('[data-cost-occult]');
      if (repBtn) repBtn.disabled = st.systems.occultism.durability >= 99.9 || !ATM.hasCost(ATM.OCCULT_REPAIR_COST);
      if (repC) repC.innerHTML = formatCostsHTML(ATM.OCCULT_REPAIR_COST);
      const fg = st.systems.forge, cap = fg.tier * 500, reqTier = fg.tier * 300;
      ['aureal', 'souls', 'blood', 'xp'].forEach(k => {
        const vEl = document.querySelector(`[data-forge-val="${k}"]`), btn = document.querySelector(`[data-forge-charge="${k}"]`), cEl = document.querySelector(`[data-cost-fcharge="${k}"]`);
        if (vEl) vEl.textContent = `${Math.floor(fg[k])}/${cap}`;
        if (btn) btn.disabled = fg[k] >= cap || !ATM.hasCost(ATM.FORGE_CHARGE_COSTS[k]);
        if (cEl) cEl.innerHTML = formatCostsHTML(ATM.FORGE_CHARGE_COSTS[k]);
      });
      const fcBtn = document.querySelector('[data-forge-ritual="runic_crystal"]'), ftBtn = document.querySelector('[data-forge-ritual="upgrade_tier"]'), fcC = document.querySelector('[data-cost-fcrystal]');
      if (fcBtn) fcBtn.disabled = !(fg.aureal >= 150 && fg.souls >= 150 && fg.blood >= 150 && fg.xp >= 150 && ATM.hasCost(ATM.FORGE_CRYSTAL_COST));
      if (ftBtn) ftBtn.disabled = !(fg.tier < 5 && fg.aureal >= reqTier && fg.souls >= reqTier && fg.blood >= reqTier && fg.xp >= reqTier);
      if (fcC) fcC.innerHTML = formatCostsHTML(ATM.FORGE_CRYSTAL_COST);
      ATM.STAR_COMPONENTS.forEach(c => {
        const cnt = st.systems.starAltar.forged[c.id] || 0;
        const btn = document.querySelector(`[data-craft-star-comp="${c.id}"]`), cEl = document.querySelector(`[data-cost-scomp="${c.id}"]`), cntEl = document.querySelector(`[data-star-cnt="${c.id}"]`), slot = document.querySelector(`[data-star-slot="${c.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(c.cost); if (cEl) cEl.innerHTML = formatCostsHTML(c.cost);
        if (cntEl) cntEl.textContent = `${c.icon} ${c.name} (x${cnt})`; if (slot) slot.classList.toggle('ready', cnt > 0);
      });
      const fStarBtn = $('btn-forge-star'), aStarC = document.querySelector('[data-cost-astar]');
      if (fStarBtn) {
        const rc = ATM.STAR_COMPONENTS.filter(c => (st.systems.starAltar.forged[c.id] || 0) >= 1).length;
        fStarBtn.disabled = !(rc === ATM.STAR_COMPONENTS.length && ATM.hasCost(ATM.ATM_STAR_ALLOY_COST));
        fStarBtn.textContent = `⭐ FORGE THE ATM STAR (${rc}/8)`;
      }
      if (aStarC) aStarC.innerHTML = formatCostsHTML(ATM.ATM_STAR_ALLOY_COST);
    } else if (tab === 'flow') {
      const bn = $('flow-bottlenecks'); if (bn) bn.innerHTML = renderBottlenecksHTML();
      const fl = $('flow-list'); if (fl) fl.innerHTML = renderFlowListHTML();
    } else if (tab === 'upgrades') {
      reg.upgrades.filter(u => ATM.isUnlocked(u) && !st.upgrades[u.id]).forEach(u => {
        const btn = document.querySelector(`[data-buy-upgrade="${u.id}"]`), cEl = document.querySelector(`[data-cost-upgrade="${u.id}"]`);
        if (btn) btn.disabled = !ATM.hasCost(u.cost); if (cEl) cEl.innerHTML = formatCostsHTML(u.cost);
      });
    } else if (tab === 'quests') {
      reg.quests.filter(q => ATM.isUnlocked(q) && !st.quests[q.id]).forEach(q => {
        const ready = ATM.isQuestReady(q), btn = document.querySelector(`[data-claim-quest="${q.id}"]`), bdg = document.querySelector(`[data-q-badge="${q.id}"]`);
        if (btn) { btn.disabled = !ready; btn.classList.toggle('claim', ready); btn.textContent = ready ? 'Claim Reward' : 'In Progress'; }
        if (bdg) { bdg.textContent = ready ? 'Ready!' : 'Active'; bdg.classList.toggle('ok', ready); }
      });
    }
  }

  function switchTab(newTab, pushHist = true) {
    const st = ATM.getState(), scroller = $('main-scroll'), prev = st.ui.activeTab;
    if (prev !== newTab && pushHist) {
      tabHistory.push(prev); if (tabHistory.length > 25) tabHistory.shift();
      try { history.pushState({ tab: newTab }, ''); } catch (_) {}
    }
    tabScrollPositions[prev] = scroller.scrollTop; st.ui.activeTab = newTab;
    const backBtn = $('btn-tab-back'); if (backBtn) backBtn.classList.toggle('hidden', tabHistory.length === 0);
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === newTab));
    renderMain(); scroller.scrollTop = tabScrollPositions[newTab] || 0;
  }

  function jumpToMachine(machineId) {
    const st = ATM.getState(); st.ui.autoSearch = ''; st.ui.autoModFilter = 'ALL'; st.ui.autoChapterFilter = 'ALL';
    Object.keys(st.ui.collapsed).forEach(k => { if (k.startsWith('ch_') || k.startsWith('mod_') || k.startsWith('fn_')) st.ui.collapsed[k] = false; });
    switchTab('machines');
    setTimeout(() => {
      const card = $('machine-card-' + machineId);
      if (card) { card.scrollIntoView({ behavior: 'smooth', block: 'center' }); card.classList.add('highlight-flash'); setTimeout(() => card.classList.remove('highlight-flash'), 1600); }
    }, 50);
  }

  function stopHold() { clearInterval(holdTimer); holdTimer = null; if (holdBtn) { holdBtn.classList.remove('holding'); holdBtn = null; } }

  function startHold(btn, selector, fn, intervalMs = 220) {
    const run = () => {
      const resText = fn();
      if (!resText) return false;
      const liveBtn = document.querySelector(selector) || btn;
      liveBtn.classList.add('holding'); holdBtn = liveBtn;
      liveBtn.classList.remove('tapped'); void liveBtn.offsetWidth; liveBtn.classList.add('tapped');
      setTimeout(() => liveBtn.classList.remove('tapped'), 110);
      spawnFloat(liveBtn, resText, resText === 'MAX' ? 'var(--gold)' : 'var(--green)');
      if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
      return true;
    };
    stopHold();
    if (run()) holdTimer = setInterval(() => { if (!run()) stopHold(); }, intervalMs);
  }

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
      if (t.closest('[data-jump-sys]')) { ATM.getState().ui.sysActFilter = t.closest('[data-jump-sys]').dataset.jumpSys; switchTab('systems'); return; }
      if (t.closest('[data-mesh-mode]')) { ATM.setMeshMode(t.closest('[data-mesh-mode]').dataset.meshMode); return; }
      if (t.closest('[data-create-rpm]')) { ATM.setCreateRPM(Number(t.closest('[data-create-rpm]').dataset.createRpm)); return; }
      if (t.closest('[data-start-gw]')) { ATM.startGateway(t.closest('[data-start-gw]').dataset.startGw); return; }
      if (t.closest('[data-hnn-toggle]')) { ATM.toggleHnnModel(t.closest('[data-hnn-toggle]').dataset.hnnToggle); return; }
      if (t.closest('[data-bee-gene]')) { ATM.spliceBeeGene(t.closest('[data-bee-gene]').dataset.beeGene); return; }
      if (t.closest('[data-fission-burn]')) { ATM.setFissionBurn(t.closest('[data-fission-burn]').dataset.fissionBurn); return; }
      if (t.closest('[data-forge-ritual]')) { ATM.runForgeRitual(t.closest('[data-forge-ritual]').dataset.forgeRitual); return; }
      if (t.closest('[data-paradox-dupe]')) { ATM.triggerParadoxDupe(t.closest('[data-paradox-dupe]').dataset.paradoxDupe); return; }
      if (t.closest('[data-start-raid]')) { ATM.startRaid(t.closest('[data-start-raid]').dataset.startRaid); return; }
      if (t.closest('[data-ae2-queue]')) { ATM.addAe2Queue(t.closest('[data-ae2-queue]').dataset.ae2Queue, 1); return; }
      if (t.closest('[data-time-boost]')) { ATM.applyTimeBoost(t.closest('[data-time-boost]').dataset.timeBoost); return; }
      if (t.closest('[data-ch-filter]')) { const el = t.closest('[data-ch-filter]'); const bar = el.closest('.ch-bar'); if (bar) chBarScroll[bar.dataset.chBar] = bar.scrollLeft; ATM.getState().ui[el.dataset.chFilter] = el.dataset.chVal; markDirty(); return; }
      if (t.closest('[data-flow-sign]')) { ATM.getState().ui.flowSignFilter = t.closest('[data-flow-sign]').dataset.flowSign; markDirty(); return; }
      if (t.closest('[data-clear-search]')) {
        const which = t.closest('[data-clear-search]').dataset.clearSearch;
        if (which === 'auto') { ATM.getState().ui.autoSearch = ''; const inp = $('auto-search-input'); if (inp) { inp.value = ''; inp.focus(); } const el = $('auto-list'); if (el) el.innerHTML = renderAutoListHTML(); }
        else if (which === 'flow') { ATM.getState().ui.flowSearch = ''; const inp = $('flow-search-input'); if (inp) { inp.value = ''; inp.focus(); } const el = $('flow-list'); if (el) el.innerHTML = renderFlowListHTML(); }
        t.closest('[data-clear-search]').classList.add('hidden');
        return;
      }
      if (t.closest('[data-res-pill]')) { const el = t.closest('[data-res-pill]'); showResourcePopover(el.dataset.resPill, el.getBoundingClientRect(), null); return; }
      if (t.closest('[data-cost-res]')) { const el = t.closest('[data-cost-res]'); showResourcePopover(el.dataset.costRes, el.getBoundingClientRect(), Number(el.dataset.costAmt)); return; }
      if (t.id === 'btn-close-pop') { hidePopover(); return; }
      if (t.id === 'btn-tab-back') { if (tabHistory.length) switchTab(tabHistory.pop(), false); return; }
      if (activePopover && !t.closest('.popover')) hidePopover();

      if (t.id === 'btn-raid-repeat') { ATM.toggleRaidRepeat(); return; }
      if (t.id === 'btn-forge-autocrystal') { ATM.toggleForgeAutoCrystal(); return; }
      if (t.id === 'btn-unpin-goal') { ATM.setPinnedGoal(null); return; }
      if (t.id === 'btn-jump-pin') {
        const pg = ATM.getState().ui.pinnedGoal;
        if (!pg) return;
        if (pg.type === 'machine') jumpToMachine(pg.id);
        else if (pg.type === 'upgrade') switchTab('upgrades');
        else if (pg.type === 'starComp') { ATM.getState().ui.sysActFilter = 'ACT3'; switchTab('systems'); }
        return;
      }
      if (t.closest('[data-pin-type]')) { const el = t.closest('[data-pin-type]'); ATM.setPinnedGoal({ type: el.dataset.pinType, id: el.dataset.pinId }); return; }
      if (t.closest('[data-open-gem-slot]')) { openGemSlotModal(t.closest('[data-open-gem-slot]').dataset.openGemSlot); return; }
      if (t.closest('[data-do-socket]')) { const el = t.closest('[data-do-socket]'); ATM.socketGem(el.dataset.doSocket, el.dataset.gemKey || null); closeModal(); return; }
      if (t.closest('[data-fuse-gem]')) { ATM.fuseGem(t.closest('[data-fuse-gem]').dataset.fuseGem); return; }
      if (t.closest('[data-gem-preset]')) { ATM.applyGemPreset(t.closest('[data-gem-preset]').dataset.gemPreset); return; }
      if (t.id === 'btn-forge-star') { ATM.forgeAtmStar(); return; }
      if (t.id === 'btn-hide-claimed') { ATM.getState().ui.hideClaimedQuests = !ATM.getState().ui.hideClaimedQuests; markDirty(); return; }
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
      if (t.id === 'btn-import-b64') { openModal('Import Save', `<p class="card-desc">Paste v1–v15 Base64 save string:</p><textarea id="import-box"></textarea><button class="action-btn claim" id="btn-apply-import">Load Save</button>`); return; }
      if (t.id === 'btn-apply-import') { try { ATM.importBase64($('import-box').value); closeModal(); } catch (err) { showToast('Invalid Save Code'); } return; }
      if (t.id === 'btn-toggle-dev') { ATM.getState().ui.showDevBar = !ATM.getState().ui.showDevBar; markDirty(); return; }
      if (t.id === 'btn-self-test') { const res = ATM.runSelfTest(); openModal('🧪 Self-Test Results', res.map(r => `<div>${r.pass ? '✅' : '❌'} <strong>${r.name}</strong> ${r.detail || ''}</div>`).join('')); return; }
      if (t.id === 'btn-hard-reset') { if (confirm('Erase all progress?')) ATM.hardReset(); return; }
    });

    document.addEventListener('change', (e) => {
      if (e.target.id === 'auto-mod-select') { ATM.getState().ui.autoModFilter = e.target.value; markDirty(); }
      if (e.target.id === 'flow-mod-select') { ATM.getState().ui.flowModFilter = e.target.value; markDirty(); }
      if (e.target.id === 'tech-mod-select') { ATM.getState().ui.techModFilter = e.target.value; markDirty(); }
      if (e.target.id === 'creative-vending-select') { ATM.setCreativeVendingTarget(e.target.value || null); }
    });
    document.addEventListener('input', (e) => {
      if (e.target.id === 'auto-search-input') {
        ATM.getState().ui.autoSearch = e.target.value;
        const clr = document.querySelector('[data-clear-search="auto"]'); if (clr) clr.classList.toggle('hidden', !e.target.value);
        const el = $('auto-list'); if (el) el.innerHTML = renderAutoListHTML();
      } else if (e.target.id === 'flow-search-input') {
        ATM.getState().ui.flowSearch = e.target.value;
        const clr = document.querySelector('[data-clear-search="flow"]'); if (clr) clr.classList.toggle('hidden', !e.target.value);
        const el = $('flow-list'); if (el) el.innerHTML = renderFlowListHTML();
      }
    });
    window.addEventListener('popstate', () => { if (tabHistory.length) switchTab(tabHistory.pop(), false); });
    document.addEventListener('contextmenu', (e) => {
      if (e.target.closest('[data-action],[data-buy-machine],[data-mf-upg],[data-forge-charge],[data-craft-star-comp],[data-res-pill]')) e.preventDefault();
    });

    // Unified Hold-to-Repeat for Work, Auto Build, Mob Farm Upgrades, Forge Charging & Star Component Crafting
    document.addEventListener('pointerdown', (e) => {
      const actBtn = e.target.closest('[data-action]');
      if (actBtn && !actBtn.disabled) {
        const id = actBtn.dataset.action, reg = ATM.getRegistry();
        startHold(actBtn, `[data-action="${id}"]`, () => {
          const gained = ATM.doAction(id); if (!gained) return false;
          const parts = Object.entries(gained).map(([rid, amt]) => `+${ATM.fmt(amt)} ${reg.resources[rid]?.icon || ''}`);
          return parts.length ? parts.join(' ') : 'MAX';
        }, 250);
        return;
      }
      const buyBtn = e.target.closest('[data-buy-machine]');
      if (buyBtn && !buyBtn.disabled) {
        const id = buyBtn.dataset.buyMachine, m = ATM.getRegistry().machines.find(x => x.id === id);
        startHold(buyBtn, `[data-buy-machine="${id}"]`, () => { const q = ATM.buyMachine(id); return q ? `+${q} ${m ? m.icon : '⚙️'}` : false; }, 220);
        return;
      }
      const mfBtn = e.target.closest('[data-mf-upg]');
      if (mfBtn && !mfBtn.disabled) {
        const k = mfBtn.dataset.mfUpg;
        startHold(mfBtn, `[data-mf-upg="${k}"]`, () => ATM.buyMobFarmUpgrade(k) ? '+1 Lv 💀' : false, 220);
        return;
      }
      const fgBtn = e.target.closest('[data-forge-charge]');
      if (fgBtn && !fgBtn.disabled) {
        const k = fgBtn.dataset.forgeCharge;
        startHold(fgBtn, `[data-forge-charge="${k}"]`, () => ATM.chargeForgeEssence(k) ? '+100 🔨' : false, 200);
        return;
      }
      const scBtn = e.target.closest('[data-craft-star-comp]');
      if (scBtn && !scBtn.disabled) {
        const cid = scBtn.dataset.craftStarComp;
        startHold(scBtn, `[data-craft-star-comp="${cid}"]`, () => ATM.craftStarComponent(cid) ? '+1 ⭐' : false, 240);
        return;
      }
    });

    ['pointerup', 'pointercancel', 'blur'].forEach(ev => window.addEventListener(ev, stopHold));
    $('main-scroll').addEventListener('scroll', stopHold, { passive: true });
    renderMain(); renderResourceStrip();
  }

  function tick(now) {
    if (dirty) { renderMain(); renderResourceStrip(); }
    else if (now - lastLiveUpdate > 200) { updateLiveValues(); lastLiveUpdate = now; }
  }

  return { init, tick, markDirty, updateLiveValues, flashResourceGains, showToast, openModal, closeModal };
})();