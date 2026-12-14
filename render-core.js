/* ============================================================
   RENDER CORE — header, tabs, main, shop, shelf, bank,
   info, stats, newyear, cases
============================================================ */

const content = document.getElementById('content');
const balanceEl = document.getElementById('balance');
const statClickEl = document.getElementById('statClick');
const statCpsEl = document.getElementById('statCps');
const buffLineEl = document.getElementById('buffLine');
const tabsEl = document.getElementById('tabs');

let currentTab = 'main';
let caseAnimating = false;

/* ============================================================
   HEADER
============================================================ */
function renderHeader() {
  if (balanceEl) {
    const val = (typeof isAprilFools === 'function' && isAprilFools()) ? '99999' : fmt(state.balance);
    balanceEl.innerHTML = val + ' ' + coinIcon() + (state.hasStar ? ' <span class="acc-star">★</span>' : '');
  }
  if (statClickEl) {
    const val = (typeof isAprilFools === 'function' && isAprilFools()) ? '99999' : fmt(totalClickPower());
    statClickEl.textContent = val;
  }
  if (statCpsEl) {
    const val = (typeof isAprilFools === 'function' && isAprilFools()) ? '99999' : fmt(totalCps());
    statCpsEl.textContent = val;
  }

  const b = shelfBuffs();
  const parts = [];
  if (b.clickMul !== 0) parts.push(`${b.clickMul > 0 ? '+' : ''}${Math.round(b.clickMul * 100)}% клик`);
  if (b.cpsMul !== 0) parts.push(`${b.cpsMul > 0 ? '+' : ''}${Math.round(b.cpsMul * 100)}% CPS`);
  if (b.cpsExtra) parts.push(`+${Math.round(b.cpsExtra * 100)}% CPS (спец)`);

  const ab = getActiveBoosts();
  for (const id of Object.keys(ab)) {
    const left = Math.ceil(ab[id] / 60000);
    parts.push(`⚡ ${BOOSTS[id].name} (${left}м)`);
  }

  if (state.shelf.includes('🔥') && state.fireStreak > 0) parts.push(`🔥 серия: ${state.fireStreak} дн.`);
  if (state.hasStar) parts.push('★ ×4 ко всему');

  const r = getRank(state.elo);
  parts.push(`${r.emoji} ${r.name}`);

  if (typeof isBlackFriday === 'function' && isBlackFriday()) parts.push('🖤 −30%');
  if (typeof isNewYear === 'function' && isNewYear()) parts.push('🎄 Новый год');

  const offMul = offlineMulTotal();
  if (offMul > 0 && !b.hasGhost) parts.push(`оффлайн ×${offMul.toFixed(2)}`);

  if (buffLineEl) buffLineEl.textContent = parts.length ? ('✨ ' + parts.join(' · ')) : '';

  setStatMax('maxBalance', Math.floor(state.balance));
  setStatMax('smileysCount', state.inventory.length);
  setStatMax('crashBest', state.stats.crashBest || 0);
}

/* ============================================================
   TABS
============================================================ */
function buildTabs() {
  const tabs = [
    { id: 'main', label: '😃 Кликер' },
    { id: 'shop', label: '🛒 Магазин' },
    { id: 'shelf', label: '🗄️ Полка' },
    { id: 'bank', label: '🏦 Банк' },
    { id: 'games', label: '🎮 Игры' },
    { id: 'cases', label: '📦 Кейсы' },
    { id: 'boosts', label: '⚡ Бусты' },
    { id: 'stuff', label: '🧸 Stuff' },
    { id: 'advent', label: '🎄 Адвент' },
    { id: 'daily-shop', label: '🛍️ Ежедневный' },
    { id: 'rank', label: '💎 Ранг' },
    { id: 'stats', label: '📊 Статистика' },
    { id: 'info', label: 'ℹ️ Инфо' },
  ];
  if (ENABLE_HALLOWEEN && SHOW_HALLOWEEN_TAB) tabs.push({ id: 'event', label: '🎃 Ивент' });
  if (ENABLE_NEWYEAR && SHOW_NEWYEAR_TAB) tabs.push({ id: 'newyear', label: '🎄 Новый год' });
  tabs.push({ id: 'settings', label: '⚙️ Настройки' });

  if (tabsEl) tabsEl.innerHTML = tabs.map(t => `<button class="tab" data-tab="${t.id}">${t.label}</button>`).join('');
}

function renderTabs() {
  if (!tabsEl) return;
  [...tabsEl.children].forEach(btn => btn.classList.toggle('active', btn.dataset.tab === currentTab));
}

/* ============================================================
   RENDER
============================================================ */
function render() {
  applyTheme();
  renderHeader();
  renderTabs();

  switch (currentTab) {
    case 'main':       renderMain(); break;
    case 'shop':       renderShop(); break;
    case 'shelf':      renderShelf(); break;
    case 'bank':       renderBank(); break;
    case 'games':      renderGames(); break;
    case 'cases':      renderCases(); break;
    case 'boosts':     renderBoosts(); break;
    case 'stuff':      renderStuff(); break;
    case 'advent':     renderAdvent(); break;
    case 'daily-shop': renderDailyShop(); break;
    case 'rank':       renderRank(); break;
    case 'stats':      renderStats(); break;
    case 'info':       renderInfo(); break;
    case 'event':      if (ENABLE_HALLOWEEN && SHOW_HALLOWEEN_TAB && typeof renderEvent === 'function') renderEvent(); else renderMain(); break;
    case 'newyear':    if (ENABLE_NEWYEAR && SHOW_NEWYEAR_TAB && typeof renderNewYear === 'function') renderNewYear(); else renderMain(); break;
    case 'settings':   renderSettings(); break;
    default:           renderMain(); break;
  }

  saveState();
}

/* ============================================================
   MAIN
============================================================ */
function renderMain() {
  if (!content) return;
  content.innerHTML = `
    <div class="main-centered">
      <button id="smiley" class="smiley-emoji">😃</button>
      <div class="click-hint">Тапай по смайлику!</div>
      ${typeof renderNewYearBlock === 'function' && isNewYear() ? renderNewYearBlock() : ''}
    </div>
  `;
  const s = document.getElementById('smiley');
  if (s) s.addEventListener('click', onSmileyClick);
  if (typeof bindNewYearBlock === 'function') bindNewYearBlock();
}

function onSmileyClick(e) {
  playClickSound()
  // Подарок из кнопки
  if (typeof isNewYear === 'function' && isNewYear() && Math.random() < NEWYEAR_BUTTON_CHANCE) {
    if (typeof spawnGift === 'function') spawnGift();
  }

  const gain = totalClickPower();
  state.balance += gain;
  bumpStat('clicks');
  bumpDaily('dClicks');
  addElo(ELO_REWARDS.click);
  vibrate('light');

  // Darkness-клики
  if (typeof onDarknessClick === 'function') onDarknessClick();

  if (ENABLE_HALLOWEEN) {
    const cc = candyClickPower();
    if (cc > 0) {
      const roll = cc * (0.1 + Math.random() * 0.9);
      state.halloween.candyFrac += roll;
      if (state.halloween.candyFrac >= 1) {
        const whole = Math.floor(state.halloween.candyFrac);
        state.halloween.candy += whole;
        state.halloween.candyFrac -= whole;
      }
    }
  }

  renderHeader();

  const s = document.getElementById('smiley');
  if (s) { s.classList.remove('pop'); void s.offsetWidth; s.classList.add('pop'); }

  const rect = s ? s.getBoundingClientRect() : { left: 0, top: 0, width: 0, height: 0 };
  const t = (e && e.touches && e.touches[0]) || e;
  const x = (t && t.clientX) || (rect.left + rect.width / 2);
  const y = (t && t.clientY) || (rect.top + rect.height / 2);

  spawnFloat(x, y, '+' + fmt(gain));

  if (state.clickAnimation === 'spiders' && state.animationsOwned.includes('spiders')) {
    spawnSpiderBurst(x, y);
  }

  saveState();
}

/* ============================================================
   SHOP
============================================================ */
function renderShop() {
  if (!content) return;
  const html = [];

  if (typeof isBlackFriday === 'function' && isBlackFriday()) {
    html.push(`<div class="blackfriday-banner">🖤 ЧЁРНАЯ ПЯТНИЦА −30% (кроме улучшений)</div>`);
  }

  html.push(`<div class="section-title">💪 За клик</div>`);
  for (const u of CLICK_UPGRADES) html.push(upgradeCardHTML(u));

  html.push(`<div class="section-title" style="margin-top:14px">⚡ В секунду</div>`);
  for (const u of CPS_UPGRADES) html.push(upgradeCardHTML(u));

  html.push(`<div class="section-title" style="margin-top:14px">🗄️ Полка</div>`);
  const shelfPrice = getShelfPrice();
  html.push(`<div class="card"><div class="card-info"><div class="card-title">Доп. место на полке</div><div class="card-sub">Всего слотов: ${3 + state.shelfLevel} → ${4 + state.shelfLevel}</div></div><button class="btn" data-shelf="1" ${state.balance < shelfPrice ? 'disabled' : ''}>${fmt(shelfPrice)} ${coinIcon()}</button></div>`);

  if (isFrozen()) {
    const left = Math.ceil((state.freezeUntil - Date.now()) / 60000);
    html.push(`<div class="card-sub" style="text-align:center;color:#9cf">❄️ Цены заморожены (осталось ${left} мин)</div>`);
  }

  content.innerHTML = html.join('');

  content.querySelectorAll('[data-buy]').forEach(btn => {
    btn.addEventListener('click', () => buyUpgradeN(btn.dataset.buy, parseInt(btn.dataset.n) || 1));
  });

  content.querySelectorAll('[data-upg-input]').forEach(input => {
    input.addEventListener('input', () => updateBuyRow(input));
  });
  content.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.upgId;
      const preset = btn.dataset.preset;
      const input = content.querySelector(`[data-upg-input="${id}"]`);
      if (!input) return;
      const u = [...CLICK_UPGRADES, ...CPS_UPGRADES].find(x => x.id === id);
      if (!u) return;
      input.value = preset === 'max' ? getMaxAffordable(u) : (parseInt(preset) || 1);
      updateBuyRow(input);
    });
  });

  const sb = content.querySelector('[data-shelf]');
  if (sb) sb.addEventListener('click', buyShelfSlot);
}

function upgradeCardHTML(u) {
  const lvl = state.upgrades[u.id] || 0;
  const price = getUpgradePrice(u);
  const canBuy = state.balance >= price;
  return `
    <div class="card">
      <div class="card-info">
        <div class="card-title">${u.name} ${lvl ? `<span style="opacity:0.7">(ур. ${lvl})</span>` : ''}</div>
        <div class="card-sub">${u.desc} · <span data-price-label="${u.id}">${fmt(price)}</span> ${coinIcon()}</div>
      </div>
      <div class="buy-row">
        <button class="btn preset" data-preset="1" data-upg-id="${u.id}">1</button>
        <button class="btn preset" data-preset="10" data-upg-id="${u.id}">10</button>
        <button class="btn preset" data-preset="max" data-upg-id="${u.id}">Max</button>
        <input type="number" min="1" value="1" data-upg-input="${u.id}">
        <button class="btn" data-buy="${u.id}" data-n="1" ${!canBuy ? 'disabled' : ''}>Купить</button>
      </div>
    </div>
  `;
}

function updateBuyRow(input) {
  const id = input.dataset.upgInput;
  const u = [...CLICK_UPGRADES, ...CPS_UPGRADES].find(x => x.id === id);
  if (!u) return;
  const n = Math.max(1, parseInt(input.value) || 1);
  const price = getUpgradePriceForN(u, n);
  const label = content.querySelector(`[data-price-label="${id}"]`);
  if (label) label.textContent = fmt(price);
  const btn = content.querySelector(`[data-buy="${id}"]`);
  if (btn) { btn.dataset.n = n; btn.disabled = state.balance < price; }
}

function buyUpgradeN(id, n) {
  const u = [...CLICK_UPGRADES, ...CPS_UPGRADES].find(x => x.id === id);
  if (!u) return;
  n = Math.max(1, Math.floor(n));
  const price = getUpgradePriceForN(u, n);
  if (state.balance < price) return;
  state.balance -= price;
  state.upgrades[id] = (state.upgrades[id] || 0) + n;
  bumpStat('upgrades');
  bumpDaily('dUpgrades');
  vibrate('medium');
  toast(`Куплено: ${u.name} ×${n}`);
  render();
}

function buyShelfSlot() {
  const price = getShelfPrice();
  if (state.balance < price) return;
  state.balance -= price;
  state.shelfLevel += 1;
  state.shelf.push(null);
  vibrate('medium');
  toast(`Полка расширена! Слотов: ${3 + state.shelfLevel}`);
  render();
}

/* ============================================================
   SHELF
============================================================ */
function itemMeta(s) { return SMILEYS[s]; }

function itemTierCls(s) {
  const m = SMILEYS[s];
  if (!m) return '';
  if (m.tier === 'gold') return 'gold';
  if (m.tier === 'legendary') return 'legendary';
  if (m.tier === 'darkness') return 'darkness';
  if (m.tier === 'people') return 'people';
  return '';
}

function renderShelf() {
  if (!content) return;
  const html = [];

  html.push(`<div class="section-title">🗄️ Полка (${state.shelf.filter(Boolean).length}/${state.shelf.length})</div><div class="slots" id="slots">`);
  state.shelf.forEach((slot, i) => {
    if (slot) {
      const meta = itemMeta(slot);
      html.push(`<div class="slot filled" data-slot="${i}">${slot}<div class="buff-badge">${meta ? meta.label : ''}</div></div>`);
    } else {
      html.push(`<div class="slot" data-slot="${i}"><span class="empty-label">пусто</span></div>`);
    }
  });
  html.push(`</div>`);

  if (state.shelf.includes('🔥') && state.fireStreak > 0) {
    html.push(`<div class="card-sub" style="text-align:center;margin:8px 0;color:#ffb347">🔥 Серия заходов: ${state.fireStreak} дн.</div>`);
  }

  html.push(`<div class="section-title" style="margin-top:14px">🎒 Смайлы (${state.inventory.length}) · долгий тап = статы</div>`);
  if (state.inventory.length === 0) {
    html.push(`<div class="empty-msg">Пока пусто.<br>Открой кейс во вкладке «Кейсы»!</div>`);
  } else {
    html.push(`<div class="inventory">`);
    state.inventory.forEach(s => {
      const onShelf = state.shelf.includes(s);
      const meta = SMILEYS[s];
      html.push(`<div class="inv-item ${onShelf ? 'on-shelf' : ''} ${itemTierCls(s)}" data-inv="${s}">${s}<div class="buff-badge">${meta ? meta.label : ''}</div></div>`);
    });
    html.push(`</div>`);
  }

  content.innerHTML = html.join('');

  content.querySelectorAll('[data-slot]').forEach(el => {
    el.addEventListener('click', () => {
      const i = +el.dataset.slot;
      if (state.shelf[i]) {
        const removed = state.shelf[i];
        if (removed === '🔥' && state.fireStreak > 0) {
          if (!confirm(`Снять 🔥? Серия (${state.fireStreak} дн.) сохранится, но перестанет расти.`)) return;
        }
        state.shelf[i] = null;
        vibrate('light');
        toast(`Снято с полки: ${removed}`);
        renderShelf(); renderHeader(); saveState();
      }
    });
  });

  content.querySelectorAll('[data-inv]').forEach(el => {
    const s = el.dataset.inv;
    let longPressTimer = null, longPressed = false;
    const startPress = () => { longPressed = false; longPressTimer = setTimeout(() => { longPressed = true; vibrate('medium'); openSmileyModal(s); }, 600); };
    const cancelPress = () => { if (longPressTimer) { clearTimeout(longPressTimer); longPressTimer = null; } };
    const endPress = () => {
      cancelPress();
      if (longPressed) return;
      const idx = state.shelf.indexOf(s);
      if (idx !== -1) {
        if (s === '🔥' && state.fireStreak > 0) {
          if (!confirm(`Снять 🔥? Серия (${state.fireStreak} дн.) сохранится.`)) return;
        }
        state.shelf[idx] = null;
        vibrate('light');
        toast(`Снято: ${s}`);
      } else {
        const free = state.shelf.indexOf(null);
        if (free === -1) { toast('Нет свободных мест!'); return; }
        state.shelf[free] = s;
        vibrate('light');
        toast(`Поставлено: ${s}`);
      }
      renderShelf(); renderHeader(); saveState();
    };
    el.addEventListener('mousedown', startPress);
    el.addEventListener('mouseup', endPress);
    el.addEventListener('mouseleave', cancelPress);
    el.addEventListener('touchstart', startPress, { passive: true });
    el.addEventListener('touchend', (e) => { e.preventDefault(); endPress(); });
    el.addEventListener('touchcancel', cancelPress);
    el.addEventListener('contextmenu', e => e.preventDefault());
  });
}

function openSmileyModal(s) {
  const onShelf = state.shelf.includes(s);
  const sm = SMILEYS[s];
  let price = 0;
  if (sm) {
    if (sm.tier === 'normal') price = CASE_REFUND;
    else if (sm.tier === 'gold') price = GOLD_CASE_REFUND;
    else if (sm.tier === 'legendary') price = LEGENDARY_CASE_REFUND;
    else if (sm.tier === 'darkness') price = DARKNESS_CASE_REFUND;
    else if (sm.tier === 'people') price = PEOPLE_CASE_REFUND;
    else price = THEMATIC_CASE_REFUND;
    if (state.shelf.includes('🪙')) price = Math.floor(price * 1.5);
  }

  let buffHTML = '';
  if (sm) {
    buffHTML = `<b>Баф:</b> ${sm.label}<br>`;
    if (sm.offline) buffHTML += `💤 Оффлайн ×${sm.offline.mul.toFixed(2)}, кап ${fmt(sm.offline.cap)}<br>`;
    if (sm.tier === 'gold') buffHTML += '<span style="color:#ffd700">⭐ Золотой</span><br>';
    if (sm.tier === 'legendary') buffHTML += '<span style="color:#d97aff">🌟 Легендарный</span><br>';
    if (sm.tier === 'thematic') buffHTML += '<span style="color:#9cf">🎭 Тематический</span><br>';
    if (sm.tier === 'darkness') buffHTML += '<span style="color:#b464ff">🌑 Тьма</span><br>';
    if (sm.tier === 'people') buffHTML += '<span style="color:#6ec6ff">👤 Люди</span><br>';
  }

  const buttons = [{
    label: onShelf ? 'Снять с полки' : 'Поставить на полку',
    onClick: () => {
      if (onShelf) {
        if (s === '🔥' && state.fireStreak > 0) {
          if (!confirm(`Снять 🔥? Серия (${state.fireStreak} дн.) сохранится.`)) return;
        }
        state.shelf[state.shelf.indexOf(s)] = null;
        toast(`Снято: ${s}`);
      } else {
        const free = state.shelf.indexOf(null);
        if (free === -1) { toast('Нет свободных мест!'); return; }
        state.shelf[free] = s;
        toast(`Поставлено: ${s}`);
      }
      renderShelf(); renderHeader(); saveState();
    },
  }];

  if (sm) {
    buttons.push({
      label: `Продать за ${fmt(price)} ${coinIcon()}`,
      cls: 'danger',
      onClick: () => {
        if (onShelf) { toast('Сначала сними с полки!'); return; }
        const idx = state.inventory.indexOf(s);
        if (idx === -1) return;
        state.inventory.splice(idx, 1);
        state.balance += price;
        toast(`Продано: ${s} за ${fmt(price)}`);
        renderShelf(); renderHeader(); saveState();
      },
    });
  }

  buttons.push({ label: 'Закрыть' });

  showModal({ emoji: s, title: onShelf ? 'На полке' : 'В инвентаре', desc: buffHTML, buttons });
}

/* ============================================================
   BANK
============================================================ */
function renderBank() {
  if (!content) return;
  const html = [];

  html.push(`<div class="section-title">🏦 Банк</div>`);

  /* Копилка */
  html.push(`<div class="section-title">🐷 Копилка оффлайна</div>`);
  const capTotal = offlineCapTotal();
  const hasGhost = shelfBuffs().hasGhost;
  const filled = state.pendingOffline;
  const pct = capTotal > 0 ? Math.min(100, (filled / capTotal) * 100) : 0;

  let sourcesHTML = '';
  if (capTotal > 0) {
    const sources = [];
    const seen = {};
    for (const slot of state.shelf) {
      if (!slot) continue;
      const meta = SMILEYS[slot];
      if (meta && meta.offline && !seen[slot]) {
        seen[slot] = true;
        sources.push(`${slot} ×${meta.offline.mul.toFixed(1)} CPS, кап ${fmt(meta.offline.cap)}`);
      }
    }
    sourcesHTML = sources.map(s => '· ' + s).join('<br>');
  } else {
    sourcesHTML = `<span style="opacity:0.7">Поставь 😎/🏆/🦄 на полку</span>`;
  }

  html.push(`
    <div class="piggy-card">
      <div class="piggy-counter">${fmt(filled)} <small>/ ${capTotal > 0 ? fmt(capTotal) : '—'}</small></div>
      <div class="piggy-bar"><div class="piggy-fill" style="width:${pct}%"></div></div>
      <div class="piggy-sources">${sourcesHTML}${hasGhost ? '<br><span style="color:#ff9c9c">👻 Призрак блокирует оффлайн!</span>' : ''}</div>
      <button class="btn big" id="piggyClaim" style="width:100%" ${filled <= 0 ? 'disabled' : ''}>Забрать ${fmt(filled)} ${coinIcon()}</button>
    </div>
  `);

  /* Ежедневные награды */
  html.push(`<div class="section-title" style="margin-top:14px">🎁 Ежедневные награды · серия: ${state.rewardDay}/7</div>`);
  const now = Date.now();
  const DAY = 24 * 60 * 60 * 1000;
  const startOfToday = new Date(); startOfToday.setHours(0, 0, 0, 0);
  const lastVisitDay = state.lastVisit ? (() => { const d = new Date(state.lastVisit); d.setHours(0, 0, 0, 0); return d.getTime(); })() : 0;
  const today = startOfToday.getTime();
  if (lastVisitDay && today - lastVisitDay > DAY) state.rewardDay = 0;
  if (today !== lastVisitDay) state.lastVisit = today;
  const lastClaimDay = state.lastRewardClaim ? (() => { const d = new Date(state.lastRewardClaim); d.setHours(0, 0, 0, 0); return d.getTime(); })() : 0;
  const rewards = (state.daily.rewards && state.daily.rewards.length) ? state.daily.rewards : REWARDS;
  const canClaim = lastClaimDay !== today && state.rewardDay < rewards.length;

  html.push(`<div class="reward-grid">`);
  for (let i = 0; i < rewards.length; i++) {
    const cls = [];
    if (i < state.rewardDay) cls.push('claimed');
    if (i === state.rewardDay && canClaim) cls.push('today');
    if (i === 6) html.push(`<div class="reward-day ${cls.join(' ')}"><div class="day">День 7</div><div class="amt">⏳ Время</div></div>`);
    else html.push(`<div class="reward-day ${cls.join(' ')}"><div class="day">День ${i + 1}</div><div class="amt">${fmt(rewards[i])}</div></div>`);
  }
  html.push(`</div>`);

  if (state.rewardDay >= rewards.length) {
    html.push(`<div class="empty-msg">Все награды получены! 🎉</div>`);
  } else if (canClaim) {
    const isDay7 = state.rewardDay === 6;
    html.push(`<button class="btn big" id="claimBtn" style="width:100%;margin-bottom:14px">${isDay7 ? 'Забрать тему «Время»' : `Забрать день ${state.rewardDay + 1}: ${fmt(rewards[state.rewardDay])} ${coinIcon()}`}</button>`);
  } else {
    const msLeft = startOfToday.getTime() + DAY - now;
    const h = Math.floor(msLeft / 3600000);
    const m = Math.floor((msLeft % 3600000) / 60000);
    html.push(`<div class="empty-msg" style="margin-bottom:14px">Уже получено.<br>Следующая через ${h}ч ${m}м.</div>`);
  }

  /* Ежедневные задания */
  html.push(`<div class="section-title" style="margin-top:14px">📅 Ежедневные задания</div>`);
  for (const q of state.daily.quests) {
    const prog = state.daily.progress[q.id] || 0;
    const done = prog >= q.goal;
    const claimed = state.daily.claimed[q.id];
    let rewardStr = `${fmt(q.reward.smiles)} ${coinIcon()}`;
    if (q.reward.candy) rewardStr += ` +${q.reward.candy} 🍬`;
    html.push(`<div class="quest-item ${done ? 'done' : ''}"><div class="quest-info"><div class="quest-title">${q.title}</div><div class="quest-progress">${Math.min(prog, q.goal)} / ${q.goal}</div><div class="quest-reward">Награда: ${rewardStr}</div></div>${claimed ? '<div style="font-size:20px">✓</div>' : (done ? `<button class="btn" data-qclaim="${q.id}">Забрать</button>` : '')}</div>`);
  }

  /* Достижения */
  html.push(`<div class="section-title" style="margin-top:14px">🏅 Достижения (${Object.keys(state.achievements).length}/${ACHIEVEMENTS.length})</div>`);
  for (const a of ACHIEVEMENTS) {
    const done = !!state.achievements[a.id];
    const cur = state.stats[a.stat] || 0;
    let rw = '';
    if (a.reward.smilesBase) rw += `${fmt(a.reward.smilesBase)}+ ${coinIcon()}`;
    if (a.reward.smiley) rw += ` ${a.reward.smiley}`;
    html.push(`<div class="ach-item ${done ? 'done' : ''}"><div class="ach-icon">${a.icon}</div><div class="ach-info"><div class="ach-title">${a.title}</div><div class="ach-desc">${a.desc}</div><div class="ach-progress">${done ? '✓' : `${Math.min(cur, a.goal)} / ${a.goal}`} · ${rw}</div></div></div>`);
  }

  /* Секретная ачивка — показываем только после получения */
  if (state.secretAchievements.darkness) {
    const sa = SECRET_ACHIEVEMENT;
    html.push(`<div class="ach-item done secret"><div class="ach-icon">${sa.icon}</div><div class="ach-info"><div class="ach-title">${sa.title}</div><div class="ach-desc">${sa.desc}</div><div class="ach-progress">✓ Получено · тема «Тьма»</div></div></div>`);
  }

  /* Коды */
  html.push(`<div class="section-title" style="margin-top:14px">🔑 Коды</div>`);
  html.push(`<div class="codes-row"><input id="codeInput" type="text" placeholder="код..." autocomplete="off"><button class="btn" id="codeBtn">Активировать</button></div>`);

  content.innerHTML = html.join('');

  const pc = document.getElementById('piggyClaim');
  if (pc) pc.addEventListener('click', () => {
    if (state.pendingOffline <= 0) return;
    state.balance += state.pendingOffline;
    toast(`+${fmt(state.pendingOffline)} из копилки`);
    state.pendingOffline = 0;
    render();
  });

  const cb = document.getElementById('claimBtn');
  if (cb) cb.addEventListener('click', claimReward);

  content.querySelectorAll('[data-qclaim]').forEach(b => {
    b.addEventListener('click', () => {
      const qid = b.dataset.qclaim;
      const q = state.daily.quests.find(x => x.id === qid);
      if (!q || state.daily.claimed[qid]) return;
      state.daily.claimed[qid] = true;
      grantReward(q.reward, `✅ ${q.title}`);
      addElo(ELO_REWARDS.dailyQuest);
      renderBank(); saveState();
    });
  });

  const input = document.getElementById('codeInput');
  const btn = document.getElementById('codeBtn');
  if (btn) btn.addEventListener('click', tryCode);
  if (input) input.addEventListener('keydown', e => { if (e.key === 'Enter') tryCode(); });
}

function claimReward() {
  const rewards = (state.daily.rewards && state.daily.rewards.length) ? state.daily.rewards : REWARDS;
  if (state.rewardDay >= rewards.length) return;

  if (state.rewardDay === 6) {
    if (!state.themesOwned.includes('time')) state.themesOwned.push('time');
    state.activeTheme = 'time';
    state.rewardDay += 1;
    state.lastRewardClaim = Date.now();
    toast('⏳ Тема «Время» получена!');
    render();
    return;
  }

  const amount = rewards[state.rewardDay];
  state.balance += amount;
  state.rewardDay += 1;
  state.lastRewardClaim = Date.now();
  toast(`+${fmt(amount)} за день ${state.rewardDay}!`);
  render();
}

function tryCode() {
  const input = document.getElementById('codeInput');
  if (!input) return;
  const code = (input.value || '').trim();
  if (!code) return;
  const key = code.toLowerCase();

  const found = Object.keys(CODES).find(k => k.toLowerCase() === key);
  if (!found) { toast('❌ Неверный код'); input.value = ''; return; }
  if (state.usedCodes.includes(found)) { toast('⚠️ Код уже использован'); input.value = ''; return; }

  // Секретный код 4056 — Darkness
  if (CODES[found].secret) {
    state.usedCodes.push(found);
    input.value = '';
    if (typeof state.darknessProgress !== 'undefined') {
      state.darknessProgress.codeEntered = true;
      if (typeof checkDarkness === 'function') checkDarkness();
    }
    toast('🌑 Ты знал об этом?');
    renderBank();
    return;
  }

  state.usedCodes.push(found);
  state.balance += CODES[found].amount;
  toast(`✅ +${fmt(CODES[found].amount)}`);
  input.value = '';
  render();
}

/* ============================================================
   BOOSTS
============================================================ */
function renderBoosts() {
  if (!content) return;
  const active = getActiveBoosts();
  const html = [];
  html.push(`<div class="section-title">⚡ Бусты</div>`);
  html.push(`<div class="card-sub" style="text-align:center;margin-bottom:12px">Активация — вручную. Источник: подарки, адвент, магазин.</div>`);

  for (const id of Object.keys(BOOSTS)) {
    const b = BOOSTS[id];
    const have = state.boostInventory[id] || 0;
    const isActive = active[id] > 0;
    const left = isActive ? Math.ceil(active[id] / 60000) : 0;
    html.push(`
      <div class="card">
        <div class="card-info">
          <div class="card-title">${b.emoji} ${b.name}</div>
          <div class="card-sub">${b.desc}</div>
          <div class="card-sub">В запасе: <b>${have}</b></div>
          ${isActive ? `<div class="card-sub" style="color:#4cd964">⏱ Активен: ${left} мин</div>` : ''}
        </div>
        <button class="btn" data-boost="${id}" ${(!have || isActive) ? 'disabled' : ''}>${isActive ? 'Активен' : (have ? 'Активировать' : 'Нет')}</button>
      </div>
    `);
  }
  content.innerHTML = html.join('');
  content.querySelectorAll('[data-boost]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (activateBoost(btn.dataset.boost)) { renderBoosts(); renderHeader(); }
    });
  });
}

/* ============================================================
   STUFF
============================================================ */
function renderStuff() {
  if (!content) return;
  const html = [];
  html.push(`<div class="section-title">🧸 Stuff</div>`);
  html.push(`<div class="card-sub" style="text-align:center;margin-bottom:12px">Персонажи ходят по экрану.</div>`);

  for (const id of Object.keys(STUFFS)) {
    const s = STUFFS[id];
    const owned = !!state.stuffs[id];
    const active = state.activeStuff === id;
    html.push(`
      <div class="card">
        <div class="card-info">
          <div class="card-title">${s.emoji} ${s.name} ${active ? '· активен' : ''}</div>
          <div class="card-sub">${s.desc}</div>
          <div class="card-sub">${owned ? '✅ Есть' : '🔒 Не получен'}</div>
        </div>
        <button class="btn" data-stuff="${id}" ${!owned ? 'disabled' : ''} ${active ? 'disabled' : ''}>${active ? 'Активен' : 'Выбрать'}</button>
      </div>
    `);
  }

  html.push(`<div class="toggle-row" style="margin-top:12px"><div><div class="card-title">Эльф на экране</div></div><div class="toggle ${state.elfEnabled ? 'on' : ''}" id="elfToggle"></div></div>`);

  if (isNewYear()) {
    html.push(`
      <div class="card column" style="margin-top:10px">
        <div class="card-title" style="text-align:center">🎁 Подарки: ${state.gifts || 0}</div>
        <button class="btn big" id="giveGiftsBtn" style="width:100%" ${(!state.gifts) ? 'disabled' : ''}>Сдать Эльфу</button>
      </div>
    `);
  }

  content.innerHTML = html.join('');

  content.querySelectorAll('[data-stuff]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.stuff;
      if (!state.stuffs[id]) return;
      state.activeStuff = id;
      toast(`Активен: ${STUFFS[id].name}`);
      renderStuff();
      if (typeof renderStuffOnScreen === 'function') renderStuffOnScreen();
      saveState();
    });
  });

  const elfT = document.getElementById('elfToggle');
  if (elfT) elfT.addEventListener('click', () => {
    state.elfEnabled = !state.elfEnabled;
    elfT.classList.toggle('on', state.elfEnabled);
    if (typeof renderStuffOnScreen === 'function') renderStuffOnScreen();
    saveState();
  });

  const gb = document.getElementById('giveGiftsBtn');
  if (gb) gb.addEventListener('click', () => { if (typeof giveGiftsToElf === 'function') giveGiftsToElf(); });
}

/* ============================================================
   ADVENT
============================================================ */
function renderAdvent() {
  if (!content) return;
  const html = [];
  html.push(`<div class="section-title">🎄 Адвент-календарь</div>`);
  html.push(`<div class="card-sub" style="text-align:center;margin-bottom:12px">25.12.2026 – 07.01.2027 · 14 дней</div>`);

  const today = getAdventDay();
  html.push(`<div class="reward-grid" style="grid-template-columns: repeat(2, 1fr);">`);
  for (const r of ADVENT_REWARDS) {
    const claimed = state.advent.claimed[r.day];
    const available = canClaimAdvent(r.day);
    const locked = r.day > today;
    const cls = claimed ? 'claimed' : (available ? 'today' : '');
    html.push(`
      <div class="reward-day ${cls}" style="padding:14px 8px">
        <div class="day">День ${r.day}</div>
        <div class="amt" style="font-size:12px">${r.label}</div>
        ${claimed ? '<div style="font-size:11px">✓</div>' : (available ? `<button class="btn" data-advent="${r.day}" style="margin-top:6px;padding:6px 10px;font-size:12px">Забрать</button>` : (locked ? '<div style="font-size:11px;opacity:0.5">🔒</div>' : ''))}
      </div>
    `);
  }
  html.push(`</div>`);

  content.innerHTML = html.join('');
  content.querySelectorAll('[data-advent]').forEach(btn => {
    btn.addEventListener('click', () => {
      const day = +btn.dataset.advent;
      if (claimAdvent(day)) { toast(`🎄 День ${day}: получено!`); renderAdvent(); renderHeader(); }
    });
  });
}

/* ============================================================
   DAILY SHOP
============================================================ */
function renderDailyShop() {
  if (!content) return;
  const html = [];
  html.push(`<div class="section-title">🛍️ Ежедневный магазин</div>`);
  html.push(`<div class="card-sub" style="text-align:center;margin-bottom:12px">3 предмета · обновляется каждый день</div>`);

  for (const item of state.dailyShop.items) {
    let label = '';
    if (item.type === 'boost') label = `${BOOSTS[item.boostId].emoji} ${BOOSTS[item.boostId].name}`;
    else if (item.type === 'case') label = `📦 Кейс: ${item.caseKind}`;
    else if (item.type === 'smiley') label = `Смайл ${item.smiley}`;
    else if (item.type === 'smiles') label = `${fmt(item.amount)} ${coinIcon()}`;
    else if (item.type === 'stuff') label = `${STUFFS[item.stuffId]?.emoji || ''} ${STUFFS[item.stuffId]?.name || ''}`;
    else if (item.type === 'sound') {
  const snd = SOUNDS_SHOP.find(s => s.id === item.soundId);
  label = `🔊 ${snd ? snd.name : 'Звук'}`;
    }

    const isOwned = (item.type === 'sound' && state.soundsOwned.includes(item.soundId));
html.push(`
  <div class="card">
    <div class="card-info">
      <div class="card-title">${label}</div>
      <div class="card-sub">Цена: ${fmt(item.price)} ${coinIcon()}</div>
    </div>
    <button class="btn" data-shop="${item.type}" ${(item.bought || isOwned) ? 'disabled' : ''}>
      ${(item.bought || isOwned) ? 'Куплено' : 'Купить'}
    </button>
  </div>
`);
  }

  content.innerHTML = html.join('');
  content.querySelectorAll('[data-shop]').forEach((btn, i) => {
    btn.addEventListener('click', () => { if (typeof buyDailyShopItem === 'function') buyDailyShopItem(i); });
  });
}

/* ============================================================
   RANK
============================================================ */
function renderRank() {
  if (!content) return;
  const current = getRank(state.elo);
  const html = [];
  html.push(`<div class="section-title">💎 Ранг</div>`);
  html.push(`
    <div class="card column" style="text-align:center;padding:20px">
      <div style="font-size:60px">${current.emoji}</div>
      <div class="card-title" style="font-size:22px;color:${current.color}">${current.name}</div>
      <div class="card-sub">Elo: ${fmt(state.elo)}</div>
      ${state.hasStar ? '<div style="font-size:24px;color:#ffd700">★ Звезда +300%</div>' : ''}
    </div>
  `);

  html.push(`<div class="section-title">📊 Все ранги</div>`);
  for (const r of RANKS) {
    const isCurrent = r.id === current.id;
    html.push(`
      <div class="card ${isCurrent ? 'done' : ''}" style="${isCurrent ? 'border-color:' + r.color : ''}">
        <div class="card-info"><div class="card-title">${r.emoji} ${r.name}</div><div class="card-sub">от ${fmt(r.min)} Elo</div></div>
        ${isCurrent ? '<div style="color:#9cff9c;font-weight:800">✓</div>' : ''}
      </div>
    `);
  }

  html.push(`<div class="section-title" style="margin-top:14px">📈 Как получать Elo</div>`);
  html.push(`<div class="card-sub" style="line-height:1.8;padding:0 4px">
    · Клик: +${ELO_REWARDS.click}<br>
    · Серия 🔥: +${ELO_REWARDS.fireStreakDay} в день<br>
    · Достижение: +${ELO_REWARDS.achievement}<br>
    · Ежедневка: +${ELO_REWARDS.dailyQuest}<br>
    · Кейс: +${ELO_REWARDS.caseOpen}<br>
    · Крафт: +${ELO_REWARDS.craft}<br>
    · Ивент: +${ELO_REWARDS.eventAction}
  </div>`);

  content.innerHTML = html.join('');
}

/* ============================================================
   STATS
============================================================ */
function renderStats() {
  if (!content) return;
  const r = getRank(state.elo);
  const stats = [
    { icon: '👆', value: fmt(state.stats.clicks), label: 'Кликов' },
    { icon: '🎒', value: state.inventory.length, label: 'Смайлов' },
    { icon: '🛒', value: fmt(state.stats.upgrades), label: 'Апгрейдов' },
    { icon: '📦', value: fmt(state.stats.cases), label: 'Кейсов' },
    { icon: '⚒️', value: fmt(state.stats.crafts), label: 'Крафтов' },
    { icon: '🚀', value: (state.stats.crashBest || 0).toFixed(2) + 'x', label: 'Лучший краш' },
    { icon: '🏅', value: Object.keys(state.achievements).length + '/' + ACHIEVEMENTS.length, label: 'Достижений' },
    { icon: '🔥', value: state.fireStreak || 0, label: 'Серия дней' },
    { icon: r.emoji, value: fmt(state.elo), label: 'Elo' },
    { icon: '⚡', value: fmt(totalClickPower()), label: 'Сила клика' },
    { icon: '⏱', value: fmt(totalCps()), label: 'CPS' },
    { icon: '💰', value: fmt(state.balance), label: 'Баланс' },
  ];

  content.innerHTML = `
    <div class="section-title">📊 Статистика</div>
    <div class="stats-grid">
      ${stats.map(s => `<div class="stat-card"><div class="stat-icon">${s.icon}</div><div class="stat-value">${s.value}</div><div class="stat-label">${s.label}</div></div>`).join('')}
    </div>
  `;
}

/* ============================================================
   INFO
============================================================ */
function renderInfo() {
  if (!content) return;
  content.innerHTML = `
    <div class="section-title">ℹ️ Инфо</div>
    <div class="info-block">
      <div class="info-title" id="infoTitle">ℹ️ Инфо</div>
      <div class="info-text">${INFO_TEXT.replace(/\n/g, '<br>')}</div>
    </div>
    <div class="card-sub" style="text-align:center;opacity:0.7">Версия ${INFO_VERSION}</div>
  `;
  const title = document.getElementById('infoTitle');
  if (title) title.addEventListener('click', () => {
    if (typeof onDarknessInfoClick === 'function') onDarknessInfoClick();
  });
}

/* ============================================================
   NEWYEAR (вкладка)
============================================================ */
function renderNewYear() {
  if (!content) return;

  const html = [];
  html.push(`<div class="section-title">🎄 Новый год</div>`);
  
  // Счётчик и сдача
  html.push(`
    <div class="card column" style="text-align:center; margin-bottom: 14px;">
      <div class="card-title" style="font-size: 18px;">🎁 Подарки в кармане: ${state.gifts || 0}</div>
      <div class="card-sub" style="margin-bottom: 10px;">Всего сдано: ${state.totalGiftsReceived || 0} 🎁</div>
      <button class="btn big" id="giveGiftsBtn" style="width:100%" ${(!state.gifts) ? 'disabled' : ''}>Сдать Эльфу</button>
    </div>
  `);

  // Магазин
  html.push(`<div class="section-title">🛍️ Магазин подарков</div>`);
  for (const item of NEWYEAR_SHOP) {
    const canBuy = (state.totalGiftsReceived || 0) >= item.price;
    html.push(`
      <div class="card">
        <div class="card-info">
          <div class="card-title">${item.label}</div>
          <div class="card-sub">Цена: ${item.price} 🎁</div>
        </div>
        <button class="btn" data-ny-buy="${item.id}" ${!canBuy ? 'disabled' : ''}>Купить</button>
      </div>
    `);
  }

  content.innerHTML = html.join('');

  // Обработчики
  const gb = document.getElementById('giveGiftsBtn');
  if (gb) gb.addEventListener('click', () => { if (typeof giveGiftsToElf === 'function') giveGiftsToElf(); });
  
  content.querySelectorAll('[data-ny-buy]').forEach(btn => {
    btn.addEventListener('click', () => buyNewYearShopItem(btn.dataset.nyBuy));
  });
}

/* ============================================================
   CASES — с новыми кейсами
============================================================ */
function renderCases() {
  if (!content) return;
  const caseCard = (title, emoji, drops, refund, kind, cls = '') => `
    <div class="section-title" style="margin-top:14px">${title}</div>
    <div class="card column">
      <div class="case-visual ${cls}">${emoji}</div>
      <div class="drop-pool">${drops.map(d => `<span>${d.s}${d.w ? `<span class="chance">${d.w}%</span>` : ''}</span>`).join('')}</div>
      <div class="card-sub" style="text-align:center;margin-bottom:10px">Повторка → возврат ${fmt(refund)} ${coinIcon()}</div>
      <button class="btn big" data-open="${kind}" style="width:100%">Открыть за ${fmt(getCasePrice(kind))} ${coinIcon()}</button>
    </div>
  `;

  let html = '';
  if (typeof isBlackFriday === 'function' && isBlackFriday()) {
    html += `<div class="blackfriday-banner">🖤 ЧЁРНАЯ ПЯТНИЦА −30%</div>`;
  }
  html += caseCard('📦 Обычный кейс', '🎁', NORMAL_DROPS, CASE_REFUND, 'normal');
  html += caseCard('🏆 Золотой кейс', '💎', GOLD_DROPS, GOLD_CASE_REFUND, 'gold', 'gold-visual');
  html += caseCard('🐉 Легендарный кейс', '🌟', LEGENDARY_DROPS, LEGENDARY_CASE_REFUND, 'legendary', 'legendary-visual');
  html += caseCard('🎭 Тематический кейс', '🎭', THEMATIC_DROPS, THEMATIC_CASE_REFUND, 'thematic');
  html += caseCard('🎨 Кейс с темами', '🎨', [{ s: '❄️', w: 33 }, { s: '🍁', w: 33 }, { s: '🌙', w: 34 }], THEME_CASE_REFUND, 'theme');

  // Кейс «Тьма» — только после Darkness
  if (state.secretAchievements.darkness) {
    html += caseCard('🌑 Кейс «Тьма»', '🌑', DARKNESS_DROPS, DARKNESS_CASE_REFUND, 'darkness', 'darkness-visual');
  } else {
    html += `<div class="section-title" style="margin-top:14px">🌑 Кейс «Тьма»</div><div class="empty-msg">🔒 Секретный кейс</div>`;
  }

  // Кейс «Люди»
  html += caseCard('👤 Кейс «Люди»', '👤', PEOPLE_DROPS, PEOPLE_CASE_REFUND, 'people', 'people-visual');

  content.innerHTML = html;
  content.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => openCase(b.dataset.open)));
}

function pickByWeight(drops) {
  const total = drops.reduce((a, d) => a + d.w, 0);
  let r = Math.random() * total;
  for (const d of drops) { if (r < d.w) return d.s; r -= d.w; }
  return drops[drops.length - 1].s;
}

function openCase(kind) {
  if (caseAnimating) return;
  const price = getCasePrice(kind);
  if (state.balance < price) { toast('Недостаточно средств'); return; }

  caseAnimating = true;
  state.balance -= price;
  renderHeader();
  vibrate('rigid');

  const visualMap = { normal: '🎁', gold: '💎', legendary: '🌟', thematic: '🎭', theme: '🎨', darkness: '🌑', people: '👤' };
  content.innerHTML = `<div class="section-title">📦 Открываем...</div><div class="case-opening">${visualMap[kind]}</div>`;

  setTimeout(() => {
    let resultHTML = '';
    let iceWhisper = '';

    if (kind === 'theme') {
      const notOwned = THEMES.filter(t => !state.themesOwned.includes(t));
      if (notOwned.length === 0) {
        state.balance += getCaseRefund('theme');
        resultHTML = `<div class="case-opening">🎨</div><div class="card column"><div class="card-title" style="text-align:center">Все темы есть!</div><div class="card-sub" style="text-align:center">Возврат: +${fmt(getCaseRefund('theme'))} ${coinIcon()}</div></div>`;
      } else {
        const theme = notOwned[Math.floor(Math.random() * notOwned.length)];
        state.themesOwned.push(theme);
        resultHTML = `<div class="case-opening">🎨</div><div class="card column"><div class="card-title" style="text-align:center">Тема: ${THEME_NAMES[theme]}</div></div>`;
        toast(`🎨 Тема: ${THEME_NAMES[theme]}`);
      }
    } else {
      const drops = { normal: NORMAL_DROPS, gold: GOLD_DROPS, legendary: LEGENDARY_DROPS, thematic: THEMATIC_DROPS, darkness: DARKNESS_DROPS, people: PEOPLE_DROPS }[kind];
      let roll = pickByWeight(drops);

      const active = getActiveBoosts();
      if (active['drop50'] && Math.random() < 0.5) {
        if (kind === 'normal') roll = pickByWeight(GOLD_DROPS);
        else if (kind === 'gold') roll = pickByWeight(LEGENDARY_DROPS);
      }

      const isDup = state.inventory.includes(roll);
      let refund = getCaseRefund(kind);
      if (shelfBuffs().hasBlood) refund *= 2;

      if (roll === '🧊') {
        const whisper = ICE_WHISPERS[Math.floor(Math.random() * ICE_WHISPERS.length)];
        iceWhisper = `<div class="ice-whisper">"${whisper}"</div>`;
      }

      if (isDup) {
        state.balance += refund;
        resultHTML = `<div class="case-opening">${roll}</div><div class="card column"><div class="card-title" style="text-align:center">Повторка! ${roll}</div><div class="card-sub" style="text-align:center">Возврат: +${fmt(refund)} ${coinIcon()}</div>${iceWhisper}</div>`;
      } else {
        state.inventory.push(roll);
        const meta = SMILEYS[roll];
        resultHTML = `<div class="case-opening">${roll}</div><div class="card column"><div class="card-title" style="text-align:center">Новый смайл: ${roll}</div><div class="card-sub" style="text-align:center">Баф: ${meta.label}</div>${iceWhisper}</div>`;
        toast(`Новый смайл ${roll}!`);
      }
    }

    bumpStat('cases');
    bumpDaily('dCases');
    addElo(ELO_REWARDS.caseOpen);

    content.innerHTML = `<div class="section-title">📦 Результат</div>${resultHTML}<button class="btn big" id="againBtn" style="width:100%;margin-top:10px">Ещё раз</button><button class="btn" id="backBtn" style="width:100%;margin-top:8px">Назад</button>`;
    document.getElementById('againBtn').addEventListener('click', () => { caseAnimating = false; openCase(kind); });
    document.getElementById('backBtn').addEventListener('click', () => { caseAnimating = false; renderCases(); });

    renderHeader();
    saveState();
    caseAnimating = false;
  }, 700);
}
