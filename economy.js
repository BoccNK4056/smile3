/* ============================================================
   ECONOMY — расчёты: клик, CPS, баффы, цены, оффлайн, бусты,
   звезда, чёрная пятница, новые кейсы
============================================================ */

/* ============================================================
   БУСТЫ — множители
============================================================ */
function getBoostMultipliers() {
  const active = (typeof getActiveBoosts === 'function') ? getActiveBoosts() : {};
  let clickMul = 1, cpsMul = 1, crashLuck = 1, dropBonus = 0;
  if (active['click5']) clickMul *= 5;
  if (active['cps2']) cpsMul *= 2;
  if (active['crash3']) crashLuck *= 3;
  if (active['drop50']) dropBonus += 0.5;
  return { clickMul, cpsMul, crashLuck, dropBonus };
}

/* ============================================================
   БАЗОВЫЕ
============================================================ */
function baseClickPower() {
  let p = 1;
  for (const u of CLICK_UPGRADES) p += (state.upgrades[u.id] || 0) * u.power;
  if (ENABLE_HALLOWEEN && state.halloween) p += (state.halloween.clickBonusFlat || 0);
  return p;
}

function baseCps() {
  let p = 0;
  for (const u of CPS_UPGRADES) p += (state.upgrades[u.id] || 0) * u.power;
  return p;
}

/* ============================================================
   БАФФЫ ПОЛКИ
============================================================ */
function shelfBuffs() {
  let clickMul = 0, cpsMul = 0, candyMul = 0;
  let hasGhost = false, hasBlood = false, hasZombie = false, hasVampire = false, hasMask = false;
  let clickExtra = 0, cpsExtra = 0, offlineExtra = 0;

  for (const slot of state.shelf) {
    if (!slot) continue;

    if (ENABLE_HALLOWEEN && HALLOWEEN_ITEMS[slot]) {
      if (slot === '🎭') {
        hasMask = true;
        clickMul += 3.0; cpsMul += 3.0; candyMul += 3.0;
        continue;
      }
      const it = HALLOWEEN_ITEMS[slot];
      clickMul += it.buff.clickMul || 0;
      cpsMul += it.buff.cpsMul || 0;
      if (it.buff.noOffline) hasGhost = true;
      if (it.buff.doubleRefund) hasBlood = true;
      if (it.buff.priceUp) hasZombie = true;
      if (it.buff.offlineMul) hasVampire = true;
      continue;
    }

    const meta = SMILEYS[slot];
    if (!meta) continue;

    clickMul += meta.buff.clickMul || 0;
    cpsMul += meta.buff.cpsMul || 0;

    if (meta.special === 'fire') {
      const totalUpg = Object.values(state.upgrades).reduce((a, b) => a + b, 0);
      cpsExtra += totalUpg * 0.05;
    }
    if (meta.special === 'diamond') cpsExtra += state.inventory.length * 0.01;
    if (meta.special === 'hourglass') offlineExtra += 60 * 60 * 1000;
  }

  return { clickMul, cpsMul, candyMul, hasGhost, hasBlood, hasZombie, hasVampire, hasMask, clickExtra, cpsExtra, offlineExtra };
}

/* ============================================================
   ИТОГОВЫЕ ЗНАЧЕНИЯ (с бустами и звездой)
============================================================ */
function starMultiplier() {
  return (state.hasStar) ? STAR_EFFECT_MULT : 1;
}

function totalClickPower() {
  const b = shelfBuffs();
  const boost = getBoostMultipliers();
  const star = starMultiplier();
  return Math.max(0, baseClickPower() * (1 + b.clickMul + b.clickExtra) * boost.clickMul * star);
}

function totalCps() {
  const b = shelfBuffs();
  const boost = getBoostMultipliers();
  const star = starMultiplier();
  return Math.max(0, baseCps() * (1 + b.cpsMul + b.cpsExtra) * boost.cpsMul * star);
}

/* ============================================================
   HALLOWEEN: конфеты
============================================================ */
function candyClickPower() {
  if (!ENABLE_HALLOWEEN || !state.halloween) return 0;
  let p = 0;
  for (const u of HALLOWEEN_UPGRADES) {
    if (u.kind === 'click') p += (state.halloween.halUpgrades[u.id] || 0) * u.power;
  }
  if (state.shelf.includes('🌈')) p *= 2;
  if (shelfBuffs().hasMask) p *= 4.2;
  p *= starMultiplier();
  return p;
}

function candyCps() {
  if (!ENABLE_HALLOWEEN || !state.halloween) return 0;
  let p = 0;
  for (const u of HALLOWEEN_UPGRADES) {
    if (u.kind === 'cps') p += (state.halloween.halUpgrades[u.id] || 0) * u.power;
  }
  if (state.shelf.includes('🌈')) p *= 2;
  if (shelfBuffs().hasMask) p *= 4.2;
  p *= starMultiplier();
  return p;
}

/* ============================================================
   ЗАМОРОЗКА
============================================================ */
function isFrozen() {
  return state.freezeUntil > Date.now();
}

/* ============================================================
   ЦЕНЫ (с чёрной пятницей)
============================================================ */
function blackFridayMultiplier(kind) {
  if (typeof isBlackFriday !== 'function' || !isBlackFriday()) return 1;
  // Скидка НЕ на улучшения и адвент
  if (kind === 'upgrade' || kind === 'advent') return 1;
  return 1 - BLACKFRIDAY_DISCOUNT;
}

function getUpgradePrice(u) {
  if (state.adminFree) return 0;
  const lvl = state.upgrades[u.id] || 0;
  let price = isFrozen() ? Math.ceil(u.base) : Math.ceil(u.base * Math.pow(1.15, lvl));
  if (shelfBuffs().hasZombie) price = Math.ceil(price * 1.25);
  price = Math.ceil(price * blackFridayMultiplier('upgrade'));  // улучшения — без скидки
  return price;
}

function getUpgradePriceForN(u, n) {
  if (state.adminFree) return 0;
  n = Math.max(1, Math.floor(n));
  const lvl = state.upgrades[u.id] || 0;
  let total;
  if (isFrozen()) {
    total = Math.ceil(u.base * n);
  } else {
    const first = u.base * Math.pow(1.15, lvl);
    total = Math.ceil(first * (Math.pow(1.15, n) - 1) / 0.15);
  }
  if (shelfBuffs().hasZombie) total = Math.ceil(total * 1.25);
  total = Math.ceil(total * blackFridayMultiplier('upgrade'));
  return total;
}

function getMaxAffordable(u) {
  if (state.adminFree) return 999;
  const lvl = state.upgrades[u.id] || 0;
  if (isFrozen()) {
    const price = Math.ceil(u.base);
    if (price <= 0) return 0;
    return Math.floor(state.balance / price);
  }
  const first = u.base * Math.pow(1.15, lvl);
  if (first <= 0) return 0;
  const factor = 1 + (state.balance * 0.15) / first;
  if (factor < 1) return 0;
  return Math.max(0, Math.floor(Math.log(factor) / Math.log(1.15)));
}

function getShelfPrice() {
  if (state.adminFree) return 0;
  let price = Math.ceil(SHELF_UPGRADE.base * Math.pow(SHELF_UPGRADE.mult, state.shelfLevel));
  if (shelfBuffs().hasZombie) price = Math.ceil(price * 1.25);
  price = Math.ceil(price * blackFridayMultiplier('shelf'));
  return price;
}

function getCasePrice(kind) {
  if (state.adminFree) return 0;
  let base;
  switch (kind) {
    case 'normal': base = CASE_PRICE; break;
    case 'gold': base = GOLD_CASE_PRICE; break;
    case 'legendary': base = LEGENDARY_CASE_PRICE; break;
    case 'thematic': base = THEMATIC_CASE_PRICE; break;
    case 'theme': base = THEME_CASE_PRICE; break;
    case 'darkness': base = DARKNESS_CASE_PRICE; break;
    case 'people': base = PEOPLE_CASE_PRICE; break;
    default: base = CASE_PRICE;
  }
  return Math.ceil(base * blackFridayMultiplier('case'));
}

function getCaseRefund(kind) {
  switch (kind) {
    case 'normal': return CASE_REFUND;
    case 'gold': return GOLD_CASE_REFUND;
    case 'legendary': return LEGENDARY_CASE_REFUND;
    case 'thematic': return THEMATIC_CASE_REFUND;
    case 'theme': return THEME_CASE_REFUND;
    case 'darkness': return DARKNESS_CASE_REFUND;
    case 'people': return PEOPLE_CASE_REFUND;
  }
  return CASE_REFUND;
}

function getHalloweenUpgradePrice(u) {
  if (state.adminFree) return 0;
  if (!state.halloween) return 0;
  const lvl = state.halloween.halUpgrades[u.id] || 0;
  return Math.ceil(u.base * Math.pow(1.15, lvl));
}

/* ============================================================
   ОФФЛАЙН
============================================================ */
function offlineCapTotal() {
  let cap = 0;
  for (const slot of state.shelf) {
    if (!slot) continue;
    if (ENABLE_HALLOWEEN && HALLOWEEN_ITEMS[slot]) continue;
    const meta = SMILEYS[slot];
    if (meta && meta.offline) cap += meta.offline.cap;
  }
  if (shelfBuffs().hasVampire) cap *= 2;
  cap *= starMultiplier();
  return cap;
}

function offlineMulTotal() {
  let mul = 0;
  for (const slot of state.shelf) {
    if (!slot) continue;
    if (ENABLE_HALLOWEEN && HALLOWEEN_ITEMS[slot]) {
      const it = HALLOWEEN_ITEMS[slot];
      if (it.buff.offlineMul) mul += it.buff.offlineMul;
      continue;
    }
    const meta = SMILEYS[slot];
    if (meta && meta.offline) mul += meta.offline.mul;
  }
  return mul;
}

function computeOffline() {
  const now = Date.now();
  const last = state.lastOnline || now;
  const b = shelfBuffs();
  const maxMs = OFFLINE_MAX_MS + b.offlineExtra;
  const dt = Math.min(now - last, maxMs);

  if (dt < 10 * 1000) return;
  if (b.hasGhost) return;

  const cps = baseCps() * (1 + b.cpsMul + b.cpsExtra);
  if (cps <= 0) return;

  const mul = offlineMulTotal();
  const cap = offlineCapTotal();
  if (mul <= 0 || cap <= 0) return;

  let earned = cps * (dt / 1000) * mul;
  earned = Math.min(earned, cap);
  earned = Math.floor(earned);

  if (earned > 0) state.pendingOffline += earned;
}

/* ============================================================
   СЕРИЯ 🔥
============================================================ */
function getFireStreakInfo() {
  return {
    streak: state.fireStreak || 0,
    active: state.shelf.includes('🔥'),
    lastDate: state.lastFireDate || '',
  };
                                  }
