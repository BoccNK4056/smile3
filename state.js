/* ============================================================
   STATE — состояние игры, сохранение, миграция, бэкап
   ⚠️ КЛЮЧ СОХРАНЕНИЯ: 'smileyClickerSave_v5' — НЕ МЕНЯТЬ!
============================================================ */

const SAVE_KEY = 'smileyClickerSave_v5';
const BACKUP_KEY = 'smileyClickerSave_v5_backup';

/* ============================================================
   DEFAULT STATE
============================================================ */
function defaultState() {
  const upgrades = {};
  ALL_UPGRADES.forEach(u => upgrades[u.id] = 0);

  const halUpg = {};
  HALLOWEEN_UPGRADES.forEach(u => halUpg[u.id] = 0);

  return {
    version: CURRENT_VERSION,
    balance: 0,
    shards: 0,
    upgrades,
    shelfLevel: 0,
    inventory: [],
    shelf: [],
    usedCodes: [],
    rewardDay: 0,
    lastVisit: 0,
    lastRewardClaim: 0,
    lastOnline: Date.now(),
    pendingOffline: 0,
    crashHistory: [],
    quickBets: [100, 1000, 10000, 100000, 1000000],
    adminFree: false,
    introSeen: true,
    compensationClaimed: false,
    compensationAmount: 0,
    compensationShown: false,
    soundEnabled: true,
    activeSound: 'click',
    soundsOwned: ['sound_click'],

    stats: {
      clicks: 0, upgrades: 0, cases: 0,
      crashBest: 0, maxBalance: 0, smileysCount: 0,
    },
    achievements: {},

    daily: {
      date: '',
      scale: 1,
      quests: [],
      progress: {},
      claimed: {},
      rewards: [],
    },

    themesOwned: [],
    activeTheme: 'default',
    freezeUntil: 0,

    vibrateEnabled: true,
    clickAnimation: 'default',
    animationsOwned: ['default'],

    elo: 0,
    rank: 'bronze',

    fireStreak: 0,
    lastFireDate: '',

    dailyShop: { date: '', items: [] },

    gifts: 0,
    totalGiftsReceived: 0,
    newyearMilestones: [],
    giftOnScreen: 0,
    elfEnabled: true,
    stuffs: {},
    activeStuff: 'elf',
    newyearSeen: false,

    boosts: {},
    boostInventory: {},

    advent: { claimed: {} },

    /* ===== DARKNESS ===== */
    secretAchievements: {},
    darknessProgress: {
      clicks: 0,
      crashes: 0,
      crashBetOk: false,
      infoClicks: 0,
      codeEntered: false,
      date: '',
    },

    /* ===== ЗВЕЗДА ★ ===== */
    hasStar: false,

    /* ===== КАСТОМНЫЕ СМАЙЛЫ ИЗ МИНИ-ИГР ===== */
    customSmileys: {},
    customItems: {},

    /* ===== HALLOWEEN ===== */
    halloween: {
      candy: 0,
      candyFrac: 0,
      items: {},
      halUpgrades: halUpg,
      lastOnline: Date.now(),
      pendingCandy: 0,
      doorOpenedCount: 0,
      passLevel: 0,
      passClaimed: [],
      clickBonusFlat: 0,
    },
  };
}

/* ============================================================
   FIX SHELF
============================================================ */
function fixShelf(s) {
  const total = 3 + (s.shelfLevel || 0);
  const shelf = Array.isArray(s.shelf) ? s.shelf.slice(0, total) : [];
  while (shelf.length < total) shelf.push(null);
  s.shelf = shelf;
}

/* ============================================================
   INIT NEW
============================================================ */
function initNew() {
  const s = defaultState();
  fixShelf(s);
  s.lastOnline = Date.now();
  s.halloween.lastOnline = Date.now();
  return s;
}

/* ============================================================
   MIGRATE
============================================================ */
function migrate(s) {
  if (!s || typeof s !== 'object') return initNew();

  const def = defaultState();
  const merged = { ...def, ...s };

  merged.upgrades = { ...def.upgrades, ...(s.upgrades || {}) };
  merged.stats = { ...def.stats, ...(s.stats || {}) };
  merged.achievements = { ...(s.achievements || {}) };

  merged.daily = { ...def.daily, ...(s.daily || {}) };
  merged.daily.progress = { ...(s.daily?.progress || {}) };
  merged.daily.claimed = { ...(s.daily?.claimed || {}) };
  if (!Array.isArray(merged.daily.quests)) merged.daily.quests = [];
  if (!Array.isArray(merged.daily.rewards)) merged.daily.rewards = [];
  if (typeof merged.daily.scale !== 'number' || merged.daily.scale <= 0) merged.daily.scale = 1;

  merged.halloween = { ...def.halloween, ...(s.halloween || {}) };
  merged.halloween.halUpgrades = { ...def.halloween.halUpgrades, ...(s.halloween?.halUpgrades || {}) };
  merged.halloween.items = { ...(s.halloween?.items || {}) };
  merged.halloween.passClaimed = Array.isArray(s.halloween?.passClaimed) ? s.halloween.passClaimed : [];

  merged.animationsOwned = Array.isArray(s.animationsOwned) ? s.animationsOwned : ['default'];
  merged.themesOwned = Array.isArray(s.themesOwned) ? s.themesOwned : [];
  merged.crashHistory = Array.isArray(s.crashHistory) ? s.crashHistory : [];
  merged.quickBets = Array.isArray(s.quickBets) && s.quickBets.length ? s.quickBets : def.quickBets;
  merged.usedCodes = Array.isArray(s.usedCodes) ? s.usedCodes : [];
  merged.inventory = Array.isArray(s.inventory) ? s.inventory : [];
  merged.shelf = Array.isArray(s.shelf) ? s.shelf : [];

  if (typeof merged.elo !== 'number') merged.elo = 0;
  if (typeof merged.rank !== 'string') merged.rank = 'bronze';
  if (typeof merged.fireStreak !== 'number') merged.fireStreak = 0;
  if (typeof merged.lastFireDate !== 'string') merged.lastFireDate = '';

  merged.dailyShop = { ...def.dailyShop, ...(s.dailyShop || {}) };
  if (!Array.isArray(merged.dailyShop.items)) merged.dailyShop.items = [];

  merged.advent = { ...def.advent, ...(s.advent || {}) };
  if (!merged.advent.claimed) merged.advent.claimed = {};

  merged.boosts = (s.boosts && typeof s.boosts === 'object') ? s.boosts : {};
  merged.boostInventory = (s.boostInventory && typeof s.boostInventory === 'object') ? s.boostInventory : {};
  if (typeof merged.gifts !== 'number') merged.gifts = 0;
  if (typeof merged.totalGiftsReceived !== 'number') merged.totalGiftsReceived = 0;
  if (!Array.isArray(merged.newyearMilestones)) merged.newyearMilestones = [];
  if (typeof merged.giftOnScreen !== 'number') merged.giftOnScreen = 0;
  if (typeof merged.elfEnabled !== 'boolean') merged.elfEnabled = true;
  merged.stuffs = (s.stuffs && typeof s.stuffs === 'object') ? s.stuffs : {};
  if (typeof merged.activeStuff !== 'string') merged.activeStuff = 'elf';
  if (typeof merged.newyearSeen !== 'boolean') merged.newyearSeen = false;

  merged.secretAchievements = (s.secretAchievements && typeof s.secretAchievements === 'object') ? s.secretAchievements : {};
  merged.darknessProgress = {
    clicks: 0, crashes: 0, crashBetOk: false, infoClicks: 0, codeEntered: false, date: '',
    ...(s.darknessProgress || {}),
  };

  if (typeof merged.hasStar !== 'boolean') merged.hasStar = false;

  /* ===== КАСТОМНЫЕ СМАЙЛЫ И ПРЕДМЕТЫ ===== */
  merged.customSmileys = (s.customSmileys && typeof s.customSmileys === 'object') ? s.customSmileys : {};
  merged.customItems = (s.customItems && typeof s.customItems === 'object') ? s.customItems : {};

  if (Array.isArray(merged.halloween.passClaimed) && merged.halloween.passClaimed.includes(4)) {
    if (!merged.themesOwned.includes('halloween')) merged.themesOwned.push('halloween');
  }

  if (typeof merged.vibrateEnabled !== 'boolean') merged.vibrateEnabled = true;
  if (typeof merged.soundEnabled !== 'boolean') merged.soundEnabled = true;
  if (typeof merged.activeSound !== 'string') merged.activeSound = 'click';
  if (!Array.isArray(merged.soundsOwned)) merged.soundsOwned = ['sound_click'];
  if (typeof merged.introSeen !== 'boolean') merged.introSeen = true;
  if (typeof merged.compensationClaimed !== 'boolean') merged.compensationClaimed = false;
  if (typeof merged.compensationAmount !== 'number') merged.compensationAmount = 0;
  if (typeof merged.adminFree !== 'boolean') merged.adminFree = false;
  if (typeof merged.balance !== 'number' || !isFinite(merged.balance)) merged.balance = 0;
  if (typeof merged.shards !== 'number' || !isFinite(merged.shards)) merged.shards = 0;
  if (typeof merged.pendingOffline !== 'number' || !isFinite(merged.pendingOffline)) merged.pendingOffline = 0;

  /* ===== НОВЫЙ ГОД: сброс подарков при выключенном ивенте ===== */
  if (!ENABLE_NEWYEAR) {
    merged.gifts = 0;
    merged.giftOnScreen = 0;
  }

  merged.version = CURRENT_VERSION;
  fixShelf(merged);
  return merged;
}

/* ============================================================
   КОМПЕНСАЦИЯ ХЭЛЛОУИНА
============================================================ */
function calcHalloweenCompensation(h) {
  if (!h) return 0;
  let total = 0;
  total += (h.candy || 0) * 100;
  total += (h.doorOpenedCount || 0) * 10000;
  const passClaimed = Array.isArray(h.passClaimed) ? h.passClaimed : [];
  total += passClaimed.length * 10000000;
  return Math.min(Math.floor(total), 500000000);
}

function migrateHalloweenCompensation(s) {
  if (s.compensationClaimed) return s;
  const h = s.halloween;
  if (!h) { s.compensationClaimed = true; return s; }

  const hadProgress =
    (h.candy || 0) > 0 ||
    (Array.isArray(h.passClaimed) && h.passClaimed.length > 0) ||
    (h.doorOpenedCount || 0) > 0;

  if (!hadProgress) { s.compensationClaimed = true; return s; }

  const amount = calcHalloweenCompensation(h);
  if (amount > 0) {
    s.balance = (s.balance || 0) + amount;
    s.compensationAmount = amount;
  }

  if (Array.isArray(h.passClaimed) && h.passClaimed.includes(5)) {
    if (!Array.isArray(s.animationsOwned)) s.animationsOwned = ['default'];
    if (!s.animationsOwned.includes('spiders')) s.animationsOwned.push('spiders');
  }
  if (Array.isArray(h.passClaimed) && h.passClaimed.includes(4)) {
    if (!Array.isArray(s.themesOwned)) s.themesOwned = [];
    if (!s.themesOwned.includes('halloween')) s.themesOwned.push('halloween');
  }

  s.compensationClaimed = true;
  return s;
}

/* ============================================================
   LOAD STATE
============================================================ */
function loadState() {
  let raw = null;
  try { raw = localStorage.getItem(SAVE_KEY); } catch (e) {}

  if (!raw) {
    try { raw = localStorage.getItem(BACKUP_KEY); } catch (e) {}
    if (raw) console.warn('[state] Основное пусто, загружен бэкап');
  }

  if (!raw) {
    const fresh = initNew();
    return migrateHalloweenCompensation(fresh);
  }

  let parsed = null;
  try {
    parsed = JSON.parse(raw);
  } catch (e) {
    console.error('[state] Битый JSON, пробуем бэкап', e);
    try {
      const bak = localStorage.getItem(BACKUP_KEY);
      if (bak) parsed = JSON.parse(bak);
    } catch (e2) {}
    if (!parsed) {
      const fresh = initNew();
      return migrateHalloweenCompensation(fresh);
    }
  }

  let migrated;
  try {
    migrated = migrate(parsed);
  } catch (e) {
    console.error('[state] Ошибка миграции', e);
    migrated = initNew();
  }

  try {
    migrated = migrateHalloweenCompensation(migrated);
  } catch (e) {}

  /* ===== ВОССТАНОВЛЕНИЕ КАСТОМНЫХ СМАЙЛОВ ===== */
  if (migrated.customSmileys) {
    for (const char in migrated.customSmileys) {
      if (!SMILEYS[char]) {
        SMILEYS[char] = {
          tier: 'thematic',
          buff: migrated.customSmileys[char].buff || { clickMul: 0.5, cpsMul: 0.5 },
          label: migrated.customSmileys[char].label || 'Смайл из мини-игры'
        };
        if (!THEMATIC_SMILEYS.includes(char)) THEMATIC_SMILEYS.push(char);
        if (!ALL_SMILEYS.includes(char)) ALL_SMILEYS.push(char);
      }
    }
  }

  return migrated;
}

/* ============================================================
   SAVE STATE
============================================================ */
function saveState() {
  try {
    state.lastOnline = Date.now();
    if (state.halloween) state.halloween.lastOnline = Date.now();
    const raw = JSON.stringify(state);
    try {
      const prev = localStorage.getItem(SAVE_KEY);
      if (prev) localStorage.setItem(BACKUP_KEY, prev);
    } catch (e) {}
    localStorage.setItem(SAVE_KEY, raw);
    return true;
  } catch (e) {
    console.error('[state] Save failed', e);
    try {
      if (Array.isArray(state.crashHistory)) state.crashHistory = state.crashHistory.slice(-10);
      localStorage.setItem(SAVE_KEY, JSON.stringify(state));
      return true;
    } catch (e2) {
      console.error('[state] Save failed twice', e2);
      return false;
    }
  }
}

/* ============================================================
   ГЛОБАЛЬНОЕ СОСТОЯНИЕ
============================================================ */
let state = loadState();

/* ============================================================
   РАНГИ / ELO
============================================================ */
function getRank(elo) {
  if (typeof RANKS === 'undefined' || !RANKS.length) return { id: 'bronze', name: 'Бронза', emoji: '🥉', min: 0 };
  let current = RANKS[0];
  for (const r of RANKS) {
    if (elo >= r.min) current = r;
    else break;
  }
  return current;
}

function addElo(amount) {
  if (!amount || amount <= 0) return;
  state.elo = (state.elo || 0) + Math.floor(amount);
  const newRank = getRank(state.elo);
  if (newRank.id !== state.rank) {
    state.rank = newRank.id;
    if (typeof toast === 'function') toast(`💎 Новый ранг: ${newRank.name}!`);
    if (typeof vibrateNotification === 'function') vibrateNotification('success');
  }
}

/* ============================================================
   СЕРИЯ 🔥
============================================================ */
function updateFireStreak() {
  const today = todayStr();
  const last = state.lastFireDate || '';
  if (last === today) return;
  if (!state.shelf.includes('🔥')) return;

  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yStr = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, '0')}-${String(yesterday.getDate()).padStart(2, '0')}`;

  if (last === yStr) state.fireStreak = (state.fireStreak || 0) + 1;
  else state.fireStreak = 1;

  state.lastFireDate = today;
  addElo(ELO_REWARDS.fireStreakDay);
  if (typeof toast === 'function') toast(`🔥 Серия: ${state.fireStreak} дн.`);
}

/* ============================================================
   ЗВЕЗДА ★
============================================================ */
function checkStar() {
  if (state.hasStar) return;
  const allDone = ACHIEVEMENTS.every(a => state.achievements[a.id]);
  if (!allDone) return;
  state.hasStar = true;
  if (typeof toast === 'function') toast('⭐ Ты получил Звезду! +300% ко всему!');
  if (typeof vibrateNotification === 'function') vibrateNotification('success');
}

/* ============================================================
   ИВЕНТЫ: проверки
============================================================ */
function isNewYear() {
  if (!ENABLE_NEWYEAR) return false;
  if (window.FORCE_NEWYEAR) return true;
  const now = Date.now();
  return now >= NEWYEAR_START && now <= NEWYEAR_END;
}

function isAdvent() {
  const now = Date.now();
  return now >= ADVENT_START && now <= ADVENT_END;
}

function isBlackFriday() {
  if (!ENABLE_BLACKFRIDAY) return false;
  const today = todayStr();
  return BLACKFRIDAY_DATES.includes(today);
}

function isAprilFools() {
  if (!ENABLE_APRILFOOLS) return false;
  const d = new Date();
  return d.getMonth() === 3 && d.getDate() === 1;
}

/* ============================================================
   БУСТЫ
============================================================ */
function activateBoost(boostId) {
  if (!BOOSTS[boostId]) return false;
  const have = state.boostInventory[boostId] || 0;
  if (have <= 0) {
    if (typeof toast === 'function') toast(`Нет бустов ${BOOSTS[boostId].name}`);
    return false;
  }
  state.boostInventory[boostId] = have - 1;
  const boost = BOOSTS[boostId];
  state.boosts[boostId] = Date.now() + boost.duration;
  if (typeof toast === 'function') toast(`${boost.emoji} ${boost.name} активирован!`);
  if (typeof vibrateNotification === 'function') vibrateNotification('success');
  saveState();
  return true;
}

function tickBoosts() {
  if (!ENABLE_NEWYEAR) return false;
  const now = Date.now();
  let changed = false;
  for (const id of Object.keys(state.boosts || {})) {
    if (state.boosts[id] <= now) {
      delete state.boosts[id];
      changed = true;
      if (typeof toast === 'function') toast(`⏱ Буст ${BOOSTS[id]?.name || id} закончился`);
    }
  }
  if (changed) saveState();
  return changed;
}

function getActiveBoosts() {
  const now = Date.now();
  const result = {};
  for (const id of Object.keys(state.boosts || {})) {
    if (state.boosts[id] > now && BOOSTS[id]) {
      result[id] = state.boosts[id] - now;
    }
  }
  return result;
}

/* ============================================================
   DARKNESS
============================================================ */
function checkDarkness() {
  if (state.secretAchievements.darkness) return false;
  const d = new Date();
  if (d.getDate() !== DARKNESS_REQ.dayOfMonth) return false;
  if (!state.shelf.includes('🧊')) return false;

  const p = state.darknessProgress;
  if (p.clicks < DARKNESS_REQ.clicks) return false;
  if (p.crashes < DARKNESS_REQ.crashes) return false;
  if (!p.crashBetOk) return false;
  if (p.infoClicks < DARKNESS_REQ.infoClicks) return false;
  if (!p.codeEntered) return false;

  state.secretAchievements.darkness = true;
  if (!state.themesOwned.includes('darkness')) state.themesOwned.push('darkness');

  const reward = SECRET_ACHIEVEMENT.reward;
  if (reward.smilesBase) state.balance += reward.smilesBase;

  if (typeof toast === 'function') toast('🌑 Ты знал об этом?');
  if (typeof vibrateNotification === 'function') vibrateNotification('success');
  saveState();
  return true;
}

function onDarknessClick() {
  if (state.secretAchievements.darkness) return;
  const d = new Date();
  if (d.getDate() !== DARKNESS_REQ.dayOfMonth) return;
  if (!state.shelf.includes('🧊')) return;
  state.darknessProgress.clicks++;
  checkDarkness();
}

function onDarknessCrash(bet, won) {
  if (state.secretAchievements.darkness) return;
  const d = new Date();
  if (d.getDate() !== DARKNESS_REQ.dayOfMonth) return;
  if (!state.shelf.includes('🧊')) return;
  if (!won && bet === DARKNESS_REQ.crashBet) {
    state.darknessProgress.crashes++;
    state.darknessProgress.crashBetOk = true;
    checkDarkness();
  }
}

function onDarknessInfoClick() {
  if (state.secretAchievements.darkness) return;
  const d = new Date();
  if (d.getDate() !== DARKNESS_REQ.dayOfMonth) return;
  if (!state.shelf.includes('🧊')) return;
  state.darknessProgress.infoClicks++;
  checkDarkness();
}

/* ============================================================
   ENSURE DAILY
============================================================ */
function ensureDaily() {
  const today = todayStr();

  if (state.daily.date !== today || !Array.isArray(state.daily.quests) || state.daily.quests.length === 0) {
    const clickP = (typeof totalClickPower === 'function') ? totalClickPower() : 1;
    const cpsP = (typeof totalCps === 'function') ? totalCps() : 0;
    const avg = (clickP + cpsP) / 2;
    const scale = Math.max(1, Math.floor(avg * 60));

    state.daily.date = today;
    state.daily.scale = scale;
    state.daily.progress = {};
    state.daily.claimed = {};

    const pool = [...DAILY_QUESTS_POOL];
    const chosen = [];
    while (chosen.length < 3 && pool.length > 0) {
      const idx = Math.floor(Math.random() * pool.length);
      chosen.push(pool.splice(idx, 1)[0]);
    }

    state.daily.quests = chosen.map(q => {
      let goal;
      if (q.mode === 'click') {
        goal = Math.max(q.goalBase, Math.floor(scale * 0.5));
        if (goal > q.goalMax) goal = q.goalMax;
      } else {
        goal = q.goalBase;
      }
      return {
        id: q.id,
        title: q.title.replace('{goal}', formatNumber(goal)),
        goal,
        stat: q.stat,
        reward: { smiles: Math.floor(scale * 5), candy: Math.floor(scale / 1000) },
      };
    });

    const rewardMults = [1, 2, 3, 5, 8, 12, 20];
    state.daily.rewards = rewardMults.map(m => Math.floor(scale * m));
  }

  generateDailyShop();
  tickBoosts();
  updateFireStreak();
  checkStar();
  saveState();
}

/* ============================================================
   DAILY SHOP
============================================================ */
function generateDailyShop() {
  const today = todayStr();
  if (state.dailyShop.date === today && Array.isArray(state.dailyShop.items) && state.dailyShop.items.length === DAILY_SHOP_ITEMS) return;

  const pool = [...DAILY_SHOP_POOL];
  const items = [];
  while (items.length < DAILY_SHOP_ITEMS && pool.length > 0) {
    const idx = Math.floor(Math.random() * pool.length);
    const item = pool.splice(idx, 1)[0];
    items.push({ ...item, bought: false });
  }

  state.dailyShop.date = today;
  state.dailyShop.items = items;
}

/* ============================================================
   ADVENT
============================================================ */
function getAdventDay() {
  if (!isAdvent()) return 0;
  const now = Date.now();
  const diff = now - ADVENT_START;
  return Math.floor(diff / (24 * 60 * 60 * 1000)) + 1;
}

function canClaimAdvent(day) {
  if (!isAdvent()) return false;
  if (day < 1 || day > ADVENT_DAYS) return false;
  if (day > getAdventDay()) return false;
  if (state.advent.claimed[day]) return false;
  return true;
}

function claimAdvent(day) {
  if (!canClaimAdvent(day)) return false;
  const reward = ADVENT_REWARDS.find(r => r.day === day);
  if (!reward) return false;

  state.advent.claimed[day] = true;

  if (reward.type === 'smiles') {
    state.balance += reward.amount;
  } else if (reward.type === 'boost') {
    state.boostInventory[reward.boostId] = (state.boostInventory[reward.boostId] || 0) + 1;
  } else if (reward.type === 'smiley') {
    if (!state.inventory.includes(reward.smiley)) state.inventory.push(reward.smiley);
    else state.balance += 500000;
  } else if (reward.type === 'special') {
    if (reward.stuff && !state.stuffs[reward.stuff]) state.stuffs[reward.stuff] = true;
    if (reward.boostId) state.boostInventory[reward.boostId] = (state.boostInventory[reward.boostId] || 0) + 1;
  }

  addElo(ELO_REWARDS.eventAction);
  saveState();
  return true;
}

/* ============================================================
   NEWYEAR: награды и магазин
============================================================ */
function giveGiftsToElf() {
  if (!state.gifts || state.gifts <= 0) {
    if (typeof toast === 'function') toast('Нет подарков!');
    return;
  }

  const count = state.gifts;
  state.gifts = 0;
  state.totalGiftsReceived = (state.totalGiftsReceived || 0) + count;

  if (typeof toast === 'function') toast(`🎁 Сдано: ${count}. Всего: ${state.totalGiftsReceived}`);
  if (typeof vibrateNotification === 'function') vibrateNotification('success');
  addElo(ELO_REWARDS.eventAction);

  if (typeof renderNewYear === 'function') renderNewYear();
  if (typeof currentTab !== 'undefined' && currentTab === 'stuff') renderStuff();
  if (typeof renderHeader === 'function') renderHeader();
  saveState();
}

function buyNewYearShopItem(itemId) {
  if (typeof NEWYEAR_SHOP === 'undefined') return;
  const item = NEWYEAR_SHOP.find(i => i.id === itemId);
  if (!item) return;

  if ((state.totalGiftsReceived || 0) < item.price) {
    if (typeof toast === 'function') toast('Недостаточно сданных подарков!');
    return;
  }

  state.totalGiftsReceived -= item.price;

  if (item.type === 'boost') {
    state.boostInventory[item.boostId] = (state.boostInventory[item.boostId] || 0) + 1;
  } else if (item.type === 'stuff') {
    if (!state.stuffs[item.stuffId]) state.stuffs[item.stuffId] = true;
    else state.balance += 50000;
  } else if (item.type === 'case') {
    if (typeof openCase === 'function') setTimeout(() => openCase(item.caseKind), 100);
  } else if (item.type === 'smiles') {
    state.balance += item.amount;
  }

  if (typeof vibrateNotification === 'function') vibrateNotification('success');
  if (typeof toast === 'function') toast(`✅ Куплено: ${item.label}`);
  if (typeof renderNewYear === 'function') renderNewYear();
  if (typeof renderHeader === 'function') renderHeader();
  saveState();
}

/* ============================================================
   BUMP
============================================================ */
function bumpDaily(statKey, amount = 1) {
  if (!state.daily || !Array.isArray(state.daily.quests)) return;
  for (const q of state.daily.quests) {
    if (q.stat === statKey) state.daily.progress[q.id] = (state.daily.progress[q.id] || 0) + amount;
  }
}

function bumpStat(key, value = 1) {
  state.stats[key] = (state.stats[key] || 0) + value;
  if (typeof checkAchievements === 'function') checkAchievements();
}

function setStatMax(key, value) {
  state.stats[key] = Math.max(state.stats[key] || 0, value);
  if (typeof checkAchievements === 'function') checkAchievements();
}

/* ============================================================
   ACHIEVEMENTS
============================================================ */
function checkAchievements() {
  if (!Array.isArray(ACHIEVEMENTS)) return;
  const scale = state.daily?.scale || 1;

  for (const a of ACHIEVEMENTS) {
    if (state.achievements[a.id]) continue;
    if ((state.stats[a.stat] || 0) >= a.goal) {
      state.achievements[a.id] = true;

      const reward = {};
      if (a.reward.smilesBase) reward.smiles = Math.max(a.reward.smilesBase, Math.floor(scale * 5));
      if (a.reward.smiley) reward.smiley = a.reward.smiley;

      if (typeof grantReward === 'function') grantReward(reward, `🏅 Достижение: ${a.title}`);
      addElo(ELO_REWARDS.achievement);
    }
  }

  if (typeof checkStar === 'function') checkStar();
}

/* ============================================================
   GRANT REWARD
============================================================ */
function grantReward(reward, msg) {
  if (!reward) return;
  if (reward.smiles) state.balance += reward.smiles;
  if (reward.candy && state.halloween) state.halloween.candy += reward.candy;
  if (reward.smiley) {
    if (!state.inventory.includes(reward.smiley)) state.inventory.push(reward.smiley);
  }
  if (reward.boostId && BOOSTS[reward.boostId]) {
    state.boostInventory[reward.boostId] = (state.boostInventory[reward.boostId] || 0) + 1;
  }
  if (reward.stuffId && !state.stuffs[reward.stuffId]) {
    state.stuffs[reward.stuffId] = true;
  }
  if (msg && typeof toast === 'function') toast(msg);
  if (typeof renderHeader === 'function') renderHeader();
}
function buyShardsShopItem(itemId) {
  const item = SHARDS_SHOP.find(i => i.id === itemId);
  if (!item) return;

  if (state.shards < item.price) {
    if (typeof toast === 'function') toast('Недостаточно осколков!');
    return;
  }

  state.shards -= item.price;

  if (item.type === 'boost') {
    state.boostInventory[item.boostId] = (state.boostInventory[item.boostId] || 0) + 1;
  } else if (item.type === 'smiley') {
    if (!state.inventory.includes(item.smiley)) state.inventory.push(item.smiley);
    else state.balance += 50000;
  } else if (item.type === 'smiles') {
    state.balance += item.amount;
  }

  if (typeof toast === 'function') toast(`✅ Куплено: ${item.label}`);
  if (typeof render === 'function') render();
  saveState();
}


/* ============================================================
   УТИЛИТЫ
============================================================ */
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function formatNumber(n) {
  n = Math.floor(n);
  if (typeof fmt === 'function') return fmt(n);
  return n.toString();
}