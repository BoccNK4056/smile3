/* ============================================================
   EVENTS — halloween + newyear + blackfriday + advent +
   daily-shop + ranks + boosts + stuff
============================================================ */

/* ============================================================
   HALLOWEEN (изолированный)
============================================================ */
(function () {
  if (!ENABLE_HALLOWEEN) return;

  window.renderEvent = function renderEvent() {
    if (!content || !state.halloween) return;
    const h = state.halloween;
    const items = Object.keys(h.items).filter(k => h.items[k]);
    const html = [];

    html.push(`<div class="section-title">🎃 Хэллоуин-ивент</div><div class="candy-display">🍬 Конфеты: <b>${fmt(h.candy)}</b>${h.candyFrac > 0 ? ` (+${h.candyFrac.toFixed(2)})` : ''}</div>`);

    html.push(`<div class="section-title" style="margin-top:6px">🎟️ Хэллоуин-пасс · ${h.passLevel}/5</div>`);
    const passPct = (h.passLevel / PASS_LEVELS.length) * 100;
    html.push(`<div class="pass-bar"><div class="pass-fill" style="width:${passPct}%"></div></div>`);

    for (const lv of PASS_LEVELS) {
      const claimed = h.passClaimed.includes(lv.lvl);
      const locked = lv.lvl > 1 && !h.passClaimed.includes(lv.lvl - 1);
      const canBuy = !claimed && !locked && h.candy >= lv.price;
      const cls = claimed ? 'claimed' : (locked ? 'locked' : '');
      const icon = claimed ? '✅' : (locked ? '🔒' : '🎁');
      html.push(`
        <div class="pass-level ${cls}">
          <div class="lvl-num">${icon}<br><span style="font-size:11px">${lv.lvl}</span></div>
          <div class="lvl-info">
            <div class="lvl-title">${lv.title}</div>
            <div class="lvl-reward">${lv.reward}</div>
            <div class="lvl-price">${fmt(lv.price)} 🍬</div>
          </div>
          ${claimed ? '<div style="font-size:12px;font-weight:800;color:#9cff9c">Куплено</div>' : (locked ? '<div style="font-size:12px;opacity:0.6">🔒</div>' : `<button class="btn" data-pass="${lv.lvl}" ${!canBuy ? 'disabled' : ''}>Купить</button>`)}
        </div>
      `);
    }

    html.push(`<div class="section-title" style="margin-top:14px">🚪 Стук в дверь</div>`);
    html.push(`<div class="door-wrap"><div class="door-visual" id="doorVisual">🚪</div></div>`);
    html.push(`<button class="btn big" id="knockBtn" style="width:100%;margin-bottom:14px">Постучать (${DOOR_COST} 🍬)</button>`);

    html.push(`<div class="section-title">🍬 Обменник</div>`);
    html.push(`<div class="card"><div class="card-info"><div class="card-title">1 конфета</div><div class="card-sub">за ${fmt(CANDY_EXCHANGE)}</div></div><button class="btn" id="exchBtn">Обменять</button></div>`);
    html.push(`<div class="card"><div class="card-info"><div class="card-title">×10 конфет</div><div class="card-sub">за ${fmt(CANDY_EXCHANGE * 10)}</div></div><button class="btn" id="exch10Btn">Обменять</button></div>`);

    html.push(`<div class="section-title" style="margin-top:14px">⬆️ Конфетные улучшения</div>`);
    for (const u of HALLOWEEN_UPGRADES) {
      const lvl = h.halUpgrades[u.id] || 0;
      const price = getHalloweenUpgradePrice(u);
      html.push(`<div class="card"><div class="card-info"><div class="card-title">${u.name} ${lvl ? `<span style="opacity:0.7">(ур. ${lvl})</span>` : ''}</div><div class="card-sub">${u.desc}</div></div><button class="btn" data-halupg="${u.id}" ${h.candy < price ? 'disabled' : ''}>${fmt(price)} 🍬</button></div>`);
    }

    html.push(`<div class="section-title" style="margin-top:14px">🎃 Предметы (${items.length}/${HALLOWEEN_LIST.length})</div><div class="hal-grid">`);
    for (const s of HALLOWEEN_LIST) {
      if (h.items[s]) html.push(`<div class="hal-item active">${s}<div class="buff-badge">${HALLOWEEN_ITEMS[s].label}</div></div>`);
      else html.push(`<div class="hal-item" style="opacity:0.3">❓</div>`);
    }
    html.push(`</div>`);

    content.innerHTML = html.join('');

    document.getElementById('knockBtn').addEventListener('click', knockDoor);
    document.getElementById('exchBtn').addEventListener('click', () => exchangeCandy(1));
    document.getElementById('exch10Btn').addEventListener('click', () => exchangeCandy(10));
    content.querySelectorAll('[data-halupg]').forEach(b => b.addEventListener('click', () => buyHalloweenUpgrade(b.dataset.halupg)));
    content.querySelectorAll('[data-pass]').forEach(b => b.addEventListener('click', () => buyPassLevel(+b.dataset.pass)));
  };

  function buyPassLevel(lvl) {
    const h = state.halloween;
    const level = PASS_LEVELS.find(l => l.lvl === lvl);
    if (!level) return;
    if (h.passClaimed.includes(lvl)) return;
    if (lvl > 1 && !h.passClaimed.includes(lvl - 1)) { toast('Сначала предыдущий уровень'); return; }
    if (h.candy < level.price) { toast('Недостаточно конфет'); return; }

    h.candy -= level.price;
    h.passClaimed.push(lvl);
    h.passLevel = Math.max(h.passLevel, lvl);

    if (lvl === 1) { if (!h.items['🎭']) h.items['🎭'] = true; if (!state.inventory.includes('🎭')) state.inventory.push('🎭'); }
    if (lvl === 2) h.clickBonusFlat = (h.clickBonusFlat || 0) + 100;
    if (lvl === 3) h.clickBonusFlat = (h.clickBonusFlat || 0) + 500;
    if (lvl === 4) { if (!state.themesOwned.includes('halloween')) state.themesOwned.push('halloween'); }
    if (lvl === 5) { if (!state.animationsOwned.includes('spiders')) state.animationsOwned.push('spiders'); state.clickAnimation = 'spiders'; }

    toast(`🎟️ Пасс уровень ${lvl}: ${level.title}`);
    renderEvent(); renderHeader(); saveState();
  }

  function buyHalloweenUpgrade(id) {
    const u = HALLOWEEN_UPGRADES.find(x => x.id === id);
    if (!u) return;
    const price = getHalloweenUpgradePrice(u);
    if (state.halloween.candy < price) return;
    state.halloween.candy -= price;
    state.halloween.halUpgrades[id] = (state.halloween.halUpgrades[id] || 0) + 1;
    toast(`Куплено: ${u.name}`);
    renderEvent(); saveState();
  }

  function exchangeCandy(n) {
    const cost = CANDY_EXCHANGE * n;
    if (state.balance < cost) { toast('Недостаточно средств'); return; }
    state.balance -= cost;
    state.halloween.candy += n;
    toast(`+${n} 🍬`);
    renderEvent(); renderHeader(); saveState();
  }

  let doorBusy = false;

  function knockDoor() {
    if (doorBusy) return;
    if (state.halloween.candy < DOOR_COST) { toast(`Нужно ${DOOR_COST} 🍬`); return; }
    doorBusy = true;
    state.halloween.candy -= DOOR_COST;
    bumpDaily('dKnocks');
    renderHeader();
    vibrate('heavy');

    const cd = content.querySelector('.candy-display');
    if (cd) cd.innerHTML = `🍬 Конфеты: <b>${fmt(state.halloween.candy)}</b>`;

    const door = document.getElementById('doorVisual');
    if (!door) { doorBusy = false; return; }

    const vw = window.innerWidth, vh = window.innerHeight;
    [{ x: vw*0.3, y: vh*0.3, r: -15 }, { x: vw*0.7, y: vh*0.35, r: 12 }, { x: vw*0.5, y: vh*0.45, r: -8 }].forEach((p, i) => {
      setTimeout(() => {
        const el = document.createElement('div');
        el.className = 'knock-anim';
        el.textContent = 'тук';
        el.style.left = p.x + 'px'; el.style.top = p.y + 'px';
        el.style.setProperty('--r', p.r + 'deg');
        document.body.appendChild(el);
        setTimeout(() => el.remove(), 1000);
      }, i * 400);
    });

    setTimeout(() => {
      if (door) door.classList.add('opening');
      setTimeout(() => {
        const roll = pickByWeight(HALLOWEEN_LIST.map(s => ({ s, w: 1 })));
        const isDup = !!state.halloween.items[roll];
        if (isDup) { showGadost(); toast(`Повторка: ${roll}`); }
        else { state.halloween.items[roll] = true; toast(`🎁 ${roll} (${HALLOWEEN_ITEMS[roll].name})`); }
        state.halloween.doorOpenedCount = (state.halloween.doorOpenedCount || 0) + 1;
        saveState();
        doorBusy = false;
        showDropResult(roll, isDup);
      }, 900);
    }, 1600);
  }

  function showDropResult(roll, isDup) {
    showModal({
      emoji: roll,
      title: isDup ? 'Повторка!' : 'Новый предмет!',
      desc: `<b>${HALLOWEEN_ITEMS[roll].name}</b><br>${HALLOWEEN_ITEMS[roll].label}`,
      buttons: [{ label: 'Ок', onClick: () => { renderEvent(); renderHeader(); } }],
    });
  }

  function showGadost() {
    const ov = document.createElement('div');
    ov.className = 'gadost-overlay';
    ov.innerHTML = `<div class="gadost-text">ГАДОСТЬ</div>`;
    document.body.appendChild(ov);
    setTimeout(() => ov.remove(), 5000);
  }
})();

/* ============================================================
   NEWYEAR (изолированный)
============================================================ */
(function () {
  if (!ENABLE_NEWYEAR) return;

  let giftSpawnTimer = null;
  let giftIdCounter = 0;

  window.spawnGift = function () {
    if (!isNewYear()) return;
    const existing = document.querySelectorAll('.newyear-gift').length;
    if (existing >= NEWYEAR_GIFT_LIMIT) return;

    const gift = document.createElement('div');
    gift.className = 'newyear-gift';
    gift.id = 'gift_' + (giftIdCounter++);
    gift.textContent = '🎁';
    gift.style.cssText = `
      position: fixed;
      left: ${10 + Math.random() * 80}vw;
      top: ${10 + Math.random() * 70}vh;
      font-size: ${28 + Math.random() * 16}px;
      z-index: 60;
      cursor: pointer;
      filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
      pointer-events: auto;
    `;
    gift.addEventListener('click', () => collectGift(gift));
    document.body.appendChild(gift);
    setTimeout(() => { if (gift.parentNode) gift.remove(); }, 30000);
  };

  function collectGift(giftEl) {
    if (!giftEl || !giftEl.parentNode) return;
    const rect = giftEl.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    giftEl.style.transition = 'transform 0.3s, opacity 0.3s';
    giftEl.style.transform = 'scale(1.5)';
    giftEl.style.opacity = '0';
    setTimeout(() => { if (giftEl.parentNode) giftEl.remove(); }, 300);
    state.gifts = (state.gifts || 0) + 1;
    if (typeof currentTab !== 'undefined') {
  if (currentTab === 'main') renderMain();
  else if (currentTab === 'stuff') renderStuff();
  else if (currentTab === 'newyear') renderNewYear();
    //renderNewYear()
}
    vibrate('light');
    if (typeof spawnFloat === 'function') spawnFloat(x, y, '+🎁');
    if (typeof renderHeader === 'function') renderHeader();
    saveState();
  }



  window.startGiftSpawner = function () {
    if (giftSpawnTimer) clearInterval(giftSpawnTimer);
    giftSpawnTimer = setInterval(() => {
      if (!isNewYear()) return;
      if (Math.random() < NEWYEAR_GIFT_CHANCE) window.spawnGift();
    }, NEWYEAR_GIFT_SPAWN_MS);
  };

  window.stopGiftSpawner = function () {
    if (giftSpawnTimer) { clearInterval(giftSpawnTimer); giftSpawnTimer = null; }
    document.querySelectorAll('.newyear-gift').forEach(g => g.remove());
  };

  window.renderNewYearBlock = function () {
    if (!isNewYear()) return '';
    if (!state.elfEnabled) return '';
    return `
      <div class="card column" style="margin-top:10px">
        <div class="card-title" style="text-align:center">🎁 Подарки: ${state.gifts || 0}</div>
        <div class="card-sub" style="text-align:center;margin-bottom:8px">Ищи 🎁 на экране!</div>
        <button class="btn big" id="giveGiftsBtn" style="width:100%" ${(!state.gifts) ? 'disabled' : ''}>Сдать Эльфу</button>
      </div>
    `;
  };

  window.bindNewYearBlock = function () {
    const btn = document.getElementById('giveGiftsBtn');
    if (btn) btn.addEventListener('click', window.giveGiftsToElf);
  };
})();

/* ============================================================
   BLACK FRIDAY (изолированный)
============================================================ */
(function () {
  if (!ENABLE_BLACKFRIDAY) return;

  window.renderBlackFridayBanner = function () {
    if (!isBlackFriday()) return '';
    return `<div class="blackfriday-banner">🖤 ЧЁРНАЯ ПЯТНИЦА −${Math.round(BLACKFRIDAY_DISCOUNT * 100)}% (кроме улучшений)</div>`;
  };
})();

/* ============================================================
   ADVENT — утилиты
============================================================ */
function getAdventStatus() {
  if (!isAdvent()) return { active: false, today: 0, total: ADVENT_DAYS, claimed: 0 };
  const today = getAdventDay();
  const claimed = Object.keys(state.advent.claimed || {}).length;
  return { active: true, today, total: ADVENT_DAYS, claimed };
}

function getAdventDaysLeft() {
  if (!isAdvent()) return 0;
  return Math.max(0, Math.ceil((ADVENT_END - Date.now()) / (24 * 60 * 60 * 1000)));
}

function isAdventExpired() {
  return Date.now() > ADVENT_END;
}

/* ============================================================
   DAILY SHOP — покупка
============================================================ */
function buyDailyShopItem(index) {
  const item = state.dailyShop.items[index];
  if (!item || item.bought) return false;
  if (state.balance < item.price) { toast('Недостаточно средств'); return false; }

  state.balance -= item.price;
  item.bought = true;

  if (item.type === 'boost') {
    state.boostInventory[item.boostId] = (state.boostInventory[item.boostId] || 0) + 1;
  } else if (item.type === 'case') {
    toast(`📦 Кейс ${item.caseKind}`);
    if (typeof openCase === 'function') setTimeout(() => openCase(item.caseKind), 100);
  } else if (item.type === 'smiley') {
    if (!state.inventory.includes(item.smiley)) state.inventory.push(item.smiley);
    else state.balance += item.price;
  } else if (item.type === 'smiles') {
    state.balance += item.amount;
  } else if (item.type === 'stuff') {
    if (!state.stuffs[item.stuffId]) state.stuffs[item.stuffId] = true;
    else state.balance += item.price;
  } else if (item.type === 'sound') {
  if (!state.soundsOwned.includes(item.soundId)) {
    state.soundsOwned.push(item.soundId);
  }
  const snd = SOUNDS_SHOP.find(s => s.id === item.soundId);
  if (snd) state.activeSound = snd.file;
  if (typeof playClickSound === 'function') playClickSound();
}

  vibrateNotification('success');
  if (typeof currentTab !== 'undefined' && currentTab === 'daily-shop') renderDailyShop();
  renderHeader();
  saveState();
  return true;
}

function refreshDailyShop() {
  state.dailyShop.date = '';
  generateDailyShop();
  saveState();
  if (typeof currentTab !== 'undefined' && currentTab === 'daily-shop') renderDailyShop();
}

function getDailyShopInfo() {
  const bought = (state.dailyShop.items || []).filter(i => i.bought).length;
  const total = (state.dailyShop.items || []).length;
  return { bought, total, date: state.dailyShop.date };
}

/* ============================================================
   RANKS — утилиты
============================================================ */
function getRankProgress() {
  const elo = state.elo || 0;
  const current = getRank(elo);
  const idx = RANKS.findIndex(r => r.id === current.id);
  if (idx === -1 || idx >= RANKS.length - 1) {
    return { current, next: null, progress: 1, needed: 0 };
  }
  const next = RANKS[idx + 1];
  const span = next.min - current.min;
  const done = elo - current.min;
  const progress = span > 0 ? Math.min(1, done / span) : 1;
  return { current, next, progress, needed: Math.max(0, next.min - elo) };
}

function renderRankLine() {
  const r = getRank(state.elo || 0);
  return `${r.emoji} ${r.name} · Elo: ${fmt(state.elo || 0)}`;
}

/* ============================================================
   BOOSTS — UI-тик
============================================================ */
function tickBoostsUI() {
  if (typeof tickBoosts !== 'function') return;
  const changed = tickBoosts();
  if (changed) {
    if (typeof renderHeader === 'function') renderHeader();
    if (typeof currentTab !== 'undefined' && currentTab === 'boosts') {
      if (typeof renderBoosts === 'function') renderBoosts();
    }
  }
}

function formatBoostTime(ms) {
  if (ms <= 0) return '0с';
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  if (m > 0) return `${m}м ${s}с`;
  return `${s}с`;
}

function renderActiveBoostsLine() {
  const active = getActiveBoosts();
  const parts = [];
  for (const id of Object.keys(active)) {
    const b = BOOSTS[id];
    if (!b) continue;
    parts.push(`${b.emoji} ${b.name} (${formatBoostTime(active[id])})`);
  }
  return parts.join(' · ');
}

/* ============================================================
   STUFF — персонажи
============================================================ */
let stuffElement = null;
let stuffWalkTimer = null;
let stuffJumpTimer = null;
let stuffTipTimer = null;

function renderStuffOnScreen() {
  if (stuffElement && stuffElement.parentNode) stuffElement.remove();
  stuffElement = null;
  clearTimeout(stuffWalkTimer);
  clearTimeout(stuffJumpTimer);
  clearTimeout(stuffTipTimer);

  if (!state.elfEnabled) return;
  if (!isNewYear()) return;

  const activeId = state.activeStuff || 'elf';
  const stuff = STUFFS[activeId];
  if (!stuff) return;
  if (!state.stuffs[activeId]) return;

  stuffElement = document.createElement('div');
  stuffElement.className = 'stuff-character';
  stuffElement.textContent = stuff.emoji;
  stuffElement.style.cssText = `
    position: fixed;
    left: 20px;
    bottom: 120px;
    font-size: 40px;
    z-index: 50;
    pointer-events: none;
    transition: left 2s ease-in-out, bottom 2s ease-in-out;
    filter: drop-shadow(0 4px 8px rgba(0,0,0,0.3));
  `;
  document.body.appendChild(stuffElement);

  function walk() {
    if (!stuffElement) return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const x = 20 + Math.random() * (vw - 80);
    const y = 120 + Math.random() * (vh - 300);
    stuffElement.style.left = x + 'px';
    stuffElement.style.bottom = y + 'px';
    stuffWalkTimer = setTimeout(walk, 3000 + Math.random() * 2000);
  }
  walk();

  function jump() {
    if (!stuffElement) return;
    if (typeof currentTab !== 'undefined' && currentTab === 'main') {
      const s = document.getElementById('smiley');
      if (s) {
        const rect = s.getBoundingClientRect();
        stuffElement.style.left = (rect.left + rect.width / 2) + 'px';
        stuffElement.style.bottom = (window.innerHeight - rect.top + 20) + 'px';
        stuffElement.style.transform = 'translateY(-20px) scale(1.2)';
        setTimeout(() => { if (stuffElement) stuffElement.style.transform = ''; }, 300);
        if (typeof onSmileyClick === 'function') {
          try { onSmileyClick({ clientX: rect.left + rect.width / 2, clientY: rect.top + rect.height / 2 }); } catch (e) {}
        }
        vibrate('light');
      }
    }
    stuffJumpTimer = setTimeout(jump, stuff.jumpInterval || 3000);
  }
  stuffJumpTimer = setTimeout(jump, stuff.jumpInterval || 3000);

  function tip() {
    if (!stuffElement) return;
    const tips = stuff.tips || [];
    if (tips.length > 0) {
      const text = tips[Math.floor(Math.random() * tips.length)];
      if (typeof toast === 'function') toast(`${stuff.emoji} ${text}`);
    }
    stuffTipTimer = setTimeout(tip, 30000 + Math.random() * 30000);
  }
  stuffTipTimer = setTimeout(tip, 15000);
}

function removeStuff() {
  if (stuffElement && stuffElement.parentNode) stuffElement.remove();
  stuffElement = null;
  clearTimeout(stuffWalkTimer);
  clearTimeout(stuffJumpTimer);
  clearTimeout(stuffTipTimer);
        }
