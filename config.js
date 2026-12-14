/* ============================================================
   CONFIG — все константы и данные игры
   ⚠️ КЛЮЧ СОХРАНЕНИЯ: 'smileyClickerSave_v5' (НЕ МЕНЯТЬ!)
============================================================ */

/* ===== ФЛАГИ ===== */
const ENABLE_HALLOWEEN = true;       // баффы работают, вкладка скрыта
const SHOW_HALLOWEEN_TAB = false;    // вкладка «Ивент» скрыта
const ENABLE_NEWYEAR = true;         // новогодний ивент работает
const SHOW_NEWYEAR_TAB = true;       // вкладка «🎄 Новый год» есть
const ENABLE_BLACKFRIDAY = true;     // чёрная пятница
const ENABLE_APRILFOOLS = true;      // 1 апреля
const CAN_BE_ADMINED = true;         // IAMADMIN = true в консоли
const ENABLE_ADMIN = true;
const ADMIN_USERNAMES = ['bocck4056'];
const ADMIN_IDS = [];

const CURRENT_VERSION = 7;

/* ============================================================
   АПГРЕЙДЫ
============================================================ */
const CLICK_UPGRADES = [
  { id: 'c1', name: 'Крепкий палец',  desc: '+1 за клик',  base: 15,    power: 1 },
  { id: 'c2', name: 'Двойной тап',     desc: '+3 за клик',  base: 100,   power: 3 },
  { id: 'c3', name: 'Мега-клик',       desc: '+10 за клик', base: 800,   power: 10 },
  { id: 'c4', name: 'Ультра-клик',     desc: '+50 за клик', base: 6000,  power: 50 },
];
const CPS_UPGRADES = [
  { id: 's1', name: 'Бот-помощник',   desc: '+1/сек',   base: 50,    power: 1 },
  { id: 's2', name: 'Ферма смайлов',  desc: '+5/сек',   base: 500,   power: 5 },
  { id: 's3', name: 'Фабрика',        desc: '+20/сек',  base: 4000,  power: 20 },
  { id: 's4', name: 'Смайл-завод',    desc: '+100/сек', base: 30000, power: 100 },
];
const ALL_UPGRADES = [
  ...CLICK_UPGRADES.map(u => ({ ...u, kind: 'click' })),
  ...CPS_UPGRADES.map(u => ({ ...u, kind: 'cps' })),
];
const SHELF_UPGRADE = { base: 1000000, mult: 10 };

/* ============================================================
   СМАЙЛЫ
============================================================ */
const SMILEYS = {
  /* Обычные */
  '😆': { tier: 'normal', buff: { clickMul: 0.25, cpsMul: 0 },    label: '+25% клик' },
  '😄': { tier: 'normal', buff: { clickMul: 0,    cpsMul: 0.50 }, label: '+50% CPS' },
  '🙂': { tier: 'normal', buff: { clickMul: 0.10, cpsMul: 0.10 }, label: '+10% всё' },
  /* Золотые */
  '😇': { tier: 'gold', buff: { clickMul: 0,    cpsMul: 1.00 }, label: '+100% CPS' },
  '🤑': { tier: 'gold', buff: { clickMul: 0.75, cpsMul: 0.75 }, label: '+75% всё' },
  '🧐': { tier: 'gold', buff: { clickMul: 2.00, cpsMul: 0 },    label: '+200% клик' },
  '😎': { tier: 'gold', buff: { clickMul: 0.25, cpsMul: 0.25 }, label: '+25% всё', offline: { mul: 0.5, cap: 50000 } },
  '🏆': { tier: 'gold', buff: { clickMul: 0.50, cpsMul: 0.50 }, label: '+50% всё', offline: { mul: 1.0, cap: 250000 } },
  /* Легендарные */
  '🐉': { tier: 'legendary', buff: { clickMul: 3.00, cpsMul: -1.00 }, label: '+300% клик, −100% CPS' },
  '🦄': { tier: 'legendary', buff: { clickMul: 1.50, cpsMul: 1.50 }, label: '+150% всё', offline: { mul: 2.0, cap: 500000 } },
  /* Тематические */
  '🔥': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '+5% CPS за апгрейд, серия', special: 'fire' },
  '💎': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '+1% за смайл', special: 'diamond' },
  '🌈': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '+100% конфет',    special: 'rainbow' },
  '🧊': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: 'заморозка цен',   special: 'freeze' },
  '⏳': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '+1ч оффлайн-кап',  special: 'hourglass' },
  '🎰': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '×3 удача краш',   special: 'slot' },
  '🪙': { tier: 'thematic', buff: { clickMul: 0, cpsMul: 0 },    label: '+50% к продаже',  special: 'coin' },
  '🍀': { tier: 'thematic', buff: { clickMul: 0.25, cpsMul: 0.25 }, label: '+25% всё, +25% дроп', special: 'clover' },
  /* Тьма (кейс «Тьма») */
  '😈': { tier: 'darkness', buff: { clickMul: 1.00, cpsMul: 0 },    label: '+100% клик' },
  '👿': { tier: 'darkness', buff: { clickMul: 0, cpsMul: 1.00 },    label: '+100% CPS' },
  '💀': { tier: 'darkness', buff: { clickMul: 0.50, cpsMul: 0.50 }, label: '+50% всё' },
  '☠': { tier: 'darkness', buff: { clickMul: 0.30, cpsMul: 0.30 }, label: '+30% всё' },
  '👹': { tier: 'darkness', buff: { clickMul: 2.00, cpsMul: -1.00 }, label: '+200% клик, −100% CPS' },
  '👻': { tier: 'darkness', buff: { clickMul: 0.40, cpsMul: 0.40 }, label: '+40% всё' },
  '🫀': { tier: 'darkness', buff: { clickMul: 0.75, cpsMul: 0.75 }, label: '+75% всё' },
  /* Люди (кейс «Люди») */
  '🙋‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🧏‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🙇‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🤦‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🤷‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🔧': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍⚖️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🌾': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🏫': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🎓': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🍳': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🏭': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍💼': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🔬': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍💻': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🎤': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🎨': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍✈️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🚀': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👨‍🚒': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '👮‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🕵‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '💂‍♂️': { tier: 'people', buff: { clickMul: 0.05, cpsMul: 0.05 }, label: '+5% всё' },
  '🥷': { tier: 'people', buff: { clickMul: 1.00, cpsMul: 1.00 }, label: '+100% всё (ниндзя!)' },
  '=)': { tier: 'thematic',buff: { clickMul: 0.5, cpsMul: 0.5 },label: '+50% всё (Улыбка)' },
};

const NORMAL_SMILEYS = ['😆', '😄', '🙂'];
const GOLD_SMILEYS = ['😇', '🤑', '🧐', '😎', '🏆'];
const LEGENDARY_SMILEYS = ['🐉', '🦄'];
const THEMATIC_SMILEYS = ['🔥', '💎', '🌈', '🧊', '⏳', '🎰', '🪙', '🍀', '=)'];
const DARKNESS_SMILEYS = ['😈', '👿', '💀', '☠', '👹', '👻', '🫀'];
const PEOPLE_SMILEYS = ['🙋‍♂️', '🧏‍♂️', '🙇‍♂️', '🤦‍♂️', '🤷‍♂️', '👨‍🔧', '👨‍⚖️', '👨‍🌾', '👨‍🏫', '👨‍🎓', '👨‍🍳', '👨‍🏭', '👨‍💼', '👨‍🔬', '👨‍💻', '👨‍🎤', '👨‍🎨', '👨‍✈️', '👨‍🚀', '👨‍🚒', '👮‍♂️', '🕵‍♂️', '💂‍♂️', '🥷'];
const ALL_SMILEYS = [
  ...NORMAL_SMILEYS, ...GOLD_SMILEYS, ...LEGENDARY_SMILEYS,
  ...THEMATIC_SMILEYS, ...DARKNESS_SMILEYS, ...PEOPLE_SMILEYS,
];

/* ============================================================
   HALLOWEEN
============================================================ */
const HALLOWEEN_ITEMS = {
  '👺': { name: 'Гоблин',  buff: { clickMul: 2.00, cpsMul: -0.50 }, label: '+200% клик, −50% CPS' },
  '💀': { name: 'Череп',   buff: { clickMul: -0.50, cpsMul: 1.00 }, label: '+100% CPS, −50% клик' },
  '👻': { name: 'Призрак', buff: { clickMul: 0.30, cpsMul: 0.30, noOffline: true }, label: '+30% всё, нет оффлайн' },
  '🎃': { name: 'Тыква',   buff: { clickMul: 0, cpsMul: -0.25 }, label: '−25% CPS' },
  '🩸': { name: 'Кровь',   buff: { clickMul: -0.10, cpsMul: -0.10, doubleRefund: true }, label: '−10% всё, ×2 возврат' },
  '🕷': { name: 'Паук',    buff: { clickMul: -0.25, cpsMul: 0.50 }, label: '+50% CPS, −25% клик' },
  '🧟': { name: 'Зомби',   buff: { clickMul: 0, cpsMul: 1.00, priceUp: 0.25 }, label: '+100% CPS, цены +25%' },
  '🧛': { name: 'Вампир',  buff: { clickMul: -0.50, cpsMul: 0, offlineMul: 2.0 }, label: '−50% клик, оффлайн ×2' },
};
const HALLOWEEN_LIST = Object.keys(HALLOWEEN_ITEMS);
const HALLOWEEN_UPGRADES = [
  { id: 'h1', name: 'Липкие пальцы',      desc: '0.1 конфеты за клик (база)', base: 100,  power: 0.1,  kind: 'click' },
  { id: 'h2', name: 'Сладкий палец',      desc: '+0.1 конфеты за клик',       base: 250,  power: 0.1,  kind: 'click' },
  { id: 'h3', name: 'Тыквенный сок',      desc: '+0.5 конфеты за клик',       base: 800,  power: 0.5,  kind: 'click' },
  { id: 'h4', name: 'Конфетный станок',   desc: '+0.1 конфеты в секунду',     base: 500,  power: 0.1,  kind: 'cps' },
  { id: 'h5', name: 'Сахарный вихрь',     desc: '+0.5 конфеты в секунду',     base: 2000, power: 0.5,  kind: 'cps' },
];
const PASS_LEVELS = [
  { lvl: 1, price: 100,      title: '🎭 Маска',          reward: '+300% клик/CPS/конфеты' },
  { lvl: 2, price: 500,      title: '+100 к клику',      reward: 'Флэт +100 за клик навсегда' },
  { lvl: 3, price: 1000,     title: '+500 к клику',      reward: 'Флэт +500 за клик навсегда' },
  { lvl: 4, price: 10000,    title: '🎃 Хэллоуин-тема',  reward: 'Эксклюзивная тема' },
  { lvl: 5, price: 1000000,  title: '🕷 Анимка клика',    reward: 'Анимация «пауки»' },
];
const DOOR_COST = 100;
const CANDY_EXCHANGE = 1000;

/* ============================================================
   КЕЙСЫ
============================================================ */
const CASE_PRICE       = 10000;
const CASE_REFUND      = CASE_PRICE / 2;
const GOLD_CASE_PRICE  = 1000000;
const GOLD_CASE_REFUND = GOLD_CASE_PRICE / 2;
const LEGENDARY_CASE_PRICE = 10000000;
const LEGENDARY_CASE_REFUND = LEGENDARY_CASE_PRICE / 2;
const THEME_CASE_PRICE = 100000000;
const THEME_CASE_REFUND = THEME_CASE_PRICE / 2;
const THEMATIC_CASE_PRICE = 500000;
const THEMATIC_CASE_REFUND = THEMATIC_CASE_PRICE / 2;
const DARKNESS_CASE_PRICE = 100000;
const DARKNESS_CASE_REFUND = DARKNESS_CASE_PRICE / 2;
const PEOPLE_CASE_PRICE = 1000000;
const PEOPLE_CASE_REFUND = PEOPLE_CASE_PRICE / 2;

const NORMAL_DROPS = [ { s: '😆', w: 33 }, { s: '😄', w: 33 }, { s: '🙂', w: 34 } ];
const GOLD_DROPS   = [ { s: '😇', w: 30 }, { s: '🤑', w: 25 }, { s: '🧐', w: 20 }, { s: '😎', w: 15 }, { s: '🏆', w: 10 } ];
const LEGENDARY_DROPS = [ { s: '🐉', w: 50 }, { s: '🦄', w: 50 } ];
const THEMATIC_DROPS = THEMATIC_SMILEYS.map(s => ({ s, w: 1 }));
const DARKNESS_DROPS = DARKNESS_SMILEYS.map(s => ({ s, w: 1 }));
const PEOPLE_DROPS = PEOPLE_SMILEYS.map(s => ({ s, w: 1 }));

const THEMES = ['winter', 'autumn', 'dark'];
const THEME_NAMES = {
  winter: '❄️ Зима',
  autumn: '🍁 Осень',
  dark: '🌙 Тёмная',
  halloween: '🎃 Хэллоуин',
  time: '⏳ Время',
  darkness: '🌑 Тьма',
  default: '💧 Голубая',
};

/* ============================================================
   РЕПЛИКИ ПАСХАЛКИ
============================================================ */
const ICE_WHISPERS = [
  "Who I am..?",
  "Error... reload... what the....",
  "It's cold in here...",
  "I remember your name...",
  "Don't look behind you.",
  "You opened the box. Why?",
  "01001000 01100101 01101100 01110000",
  "I was like you once.",
  "The ice is melting. So are you.",
  "Do you hear them too?",
  "This is not a game.",
  "We are still here.",
  "You should not have come back.",
  "Tick. Tock. Tick. Tock.",
  "It sees you through the screen.",
  "Hello again. Again. Again.",
  "They are watching us.",
  "Don't trust the smile.",
  "It was never just a game.",
  "You are not the first.",
];

/* ============================================================
   КОДЫ
============================================================ */
const CODES = {
  'rebirth': { amount: 1000 },
  '3':       { amount: 30000 },
  '67':      { amount: 67 },
  '52':      { amount: 52 },
  'GAZAN':   { amount: 1 },
		'github': { amount: 1000 },
  'IWANNABETHEBESTCODERANDICREATETHISREALYLONGCODEFORYOU': { amount: 1 },
  'W':       { amount: 10000 },
  'Z':       { amount: 1488 },
  '3rd':     { amount: 3000 },
  'HAPPYNEWYEAR': { amount: 100000 },
  '4056':    { secret: true },  // секретная ачивка Darkness
};

const REWARDS = [10, 25, 50, 100, 250, 500, 1000];
const OFFLINE_MAX_MS = 24 * 60 * 60 * 1000;

/* ============================================================
   ЕЖЕДНЕВНЫЕ КВЕСТЫ
============================================================ */
const DAILY_QUESTS_POOL = [
  { id: 'q_clicks',  title: 'Сделай {goal} кликов',   stat: 'dClicks',   mode: 'click', goalBase: 500,  goalMax: 10000 },
  { id: 'q_crash',   title: 'Выиграй {goal} краша',   stat: 'dCrashWin', mode: 'fixed', goalBase: 3,    goalMax: 3 },
  { id: 'q_cases',   title: 'Открой {goal} кейса',    stat: 'dCases',    mode: 'fixed', goalBase: 2,    goalMax: 2 },
  { id: 'q_upg',     title: 'Купи {goal} апгрейда',   stat: 'dUpgrades', mode: 'fixed', goalBase: 2,    goalMax: 2 },
  { id: 'q_knock',   title: 'Постучи в дверь',        stat: 'dKnocks',   mode: 'fixed', goalBase: 1,    goalMax: 1 },
  
];

/* ============================================================
   ДОСТИЖЕНИЯ
============================================================ */
const ACHIEVEMENTS = [
  { id: 'clicks_100',   icon: '👆', title: '100 кликов',        desc: 'Сделай 100 кликов',         goal: 100,       stat: 'clicks',       reward: { smilesBase: 500 } },
  { id: 'clicks_1000',  icon: '👆', title: '1 000 кликов',      desc: 'Сделай 1 000 кликов',       goal: 1000,      stat: 'clicks',       reward: { smilesBase: 5000 } },
  { id: 'clicks_10000', icon: '💪', title: '10 000 кликов',     desc: 'Сделай 10 000 кликов',      goal: 10000,     stat: 'clicks',       reward: { smiley: '🔥' } },
  { id: 'upg_1',        icon: '🛒', title: 'Первый апгрейд',    desc: 'Купи 1 апгрейд',            goal: 1,         stat: 'upgrades',     reward: { smilesBase: 100 } },
  { id: 'upg_5',        icon: '🛒', title: '5 апгрейдов',       desc: 'Купи 5 апгрейдов',          goal: 5,         stat: 'upgrades',     reward: { smilesBase: 2000 } },
  { id: 'upg_10',       icon: '🛒', title: '10 апгрейдов',      desc: 'Купи 10 апгрейдов',         goal: 10,        stat: 'upgrades',     reward: { smilesBase: 15000 } },
  { id: 'cases_1',      icon: '📦', title: 'Первый кейс',       desc: 'Открой 1 кейс',             goal: 1,         stat: 'cases',        reward: { smilesBase: 500 } },
  { id: 'cases_10',     icon: '📦', title: '10 кейсов',         desc: 'Открой 10 кейсов',          goal: 10,        stat: 'cases',        reward: { smilesBase: 10000 } },
  { id: 'cases_50',     icon: '📦', title: '50 кейсов',         desc: 'Открой 50 кейсов',          goal: 50,        stat: 'cases',        reward: { smiley: '💎' } },
  
  { id: 'crash_2x',     icon: '🚀', title: 'Краш ×2',           desc: 'Выиграй краш ×2',           goal: 2,         stat: 'crashBest',    reward: { smilesBase: 1000 } },
  { id: 'crash_5x',     icon: '🚀', title: 'Краш ×5',           desc: 'Выиграй краш ×5',           goal: 5,         stat: 'crashBest',    reward: { smiley: '🎰' } },
  { id: 'balance_1m',   icon: '💰', title: 'Миллионер',         desc: 'Накопи 1 000 000 c',        goal: 1000000,   stat: 'maxBalance',   reward: { smilesBase: 50000 } },
  { id: 'balance_100m', icon: '💎', title: 'Сто миллионов',     desc: 'Накопи 100 000 000 c',      goal: 100000000, stat: 'maxBalance',   reward: { smiley: '🪙' } },
  { id: 'smileys_3',    icon: '🎭', title: '3 смайла',          desc: 'Собери 3 смайла',           goal: 3,         stat: 'smileysCount', reward: { smilesBase: 1000 } },
  { id: 'smileys_6',    icon: '🎭', title: '6 смайлов',         desc: 'Собери 6 смайлов',          goal: 6,         stat: 'smileysCount', reward: { smiley: '🍀' } },
];

/* Секретная ачивка Darkness — не отображается, пока не получена */
const SECRET_ACHIEVEMENT = {
  id: 'darkness',
  icon: '🌑',
  title: 'Тьма',
  desc: 'Ты знал об этом?',
  hidden: true,
  reward: { theme: 'darkness', smilesBase: 1000000 },
};



/* ============================================================
   КРАШ
============================================================ */
const CRASH_HOUSE_EDGE = 0.02;
const CRASH_MAX_MULT = 100;
const CRASH_MIN_MULT = 1.01;

/* ============================================================
   БУСТЫ
============================================================ */
const BOOSTS = {
  click5: { id: 'click5', name: '×5 клик',     emoji: '⚡', desc: 'Сила клика ×5 на 5 минут',  duration: 5 * 60 * 1000,  effect: { clickMul: 5 }, color: '#ffd700' },
  cps2:   { id: 'cps2',   name: '×2 CPS',      emoji: '⏱️', desc: 'CPS ×2 на 10 минут',        duration: 10 * 60 * 1000, effect: { cpsMul: 2 },   color: '#4cd964' },
  crash3: { id: 'crash3', name: '×3 удача',    emoji: '🚀', desc: 'Удача в краше ×3 на 3 мин', duration: 3 * 60 * 1000,  effect: { crashLuck: 3 }, color: '#ff6b6b' },
  drop50: { id: 'drop50', name: '+50% дроп',   emoji: '🎁', desc: '+50% к дропу на 15 минут', duration: 15 * 60 * 1000, effect: { dropBonus: 0.5 }, color: '#d97aff' },
};

/* ============================================================
   STUFF (бадди)
============================================================ */
const STUFFS = {
  elf: {
    id: 'elf', name: 'Эльф', emoji: '🧝', desc: 'Помощник Санты.',
    source: 'newyear', jumpInterval: 3000,
    tips: [
      'Совет: не забывай про ежедневные задания!',
      'Попробуй поставить 😎 на полку — оффлайн работает.',
      'В краше главное — вовремя забрать!',
      'Не забывай про кейсы — там редкие смайлы.',
      'Крафт: 3 обычных → 1 золотой.',
      'Серия 🔥 растёт, если заходить каждый день.',
      'Проверь ежедневный магазин — там бывают скидки.',
    ],
  },
  snowman: {
    id: 'snowman', name: 'Снеговик', emoji: '⛄', desc: 'Зимний друг.',
    source: 'advent', jumpInterval: 4000,
    tips: ['Бррр! Холодно!', 'Снеговик желает тебе удачи!', 'Не тай!'],
  },
  ghost: {
    id: 'ghost', name: 'Призрак', emoji: '👻', desc: 'Пытается напугать.',
    source: 'shop', jumpInterval: 5000,
    tips: ['Бу!', 'Я очень страшныыый', 'Ууууу...', 'Я тебя вижу...', 'Не бойся, я добрый'],
  },
};

/* ============================================================
   АДВЕНТ
============================================================ */
const ADVENT_START = new Date('2026-12-25T00:00:00').getTime();
const ADVENT_END   = new Date('2027-01-07T23:59:59').getTime();
const ADVENT_DAYS = 14;
const ADVENT_REWARDS = [
  { day: 1,  type: 'smiles', amount: 50000,  label: '50 000 смайлов' },
  { day: 2,  type: 'boost',  boostId: 'click5', label: 'Буст ×5 клик' },
  { day: 3,  type: 'smiles', amount: 100000, label: '100 000 смайлов' },
  { day: 4,  type: 'boost',  boostId: 'cps2',   label: 'Буст ×2 CPS' },
  { day: 5,  type: 'smiley', smiley: '🍀',     label: 'Смайл 🍀' },
  { day: 6,  type: 'smiles', amount: 250000, label: '250 000 смайлов' },
  { day: 7,  type: 'boost',  boostId: 'drop50', label: 'Буст +50% дроп' },
  { day: 8,  type: 'smiley', smiley: '💎',     label: 'Смайл 💎' },
  { day: 9,  type: 'smiles', amount: 500000, label: '500 000 смайлов' },
  { day: 10, type: 'boost',  boostId: 'crash3', label: 'Буст ×3 удача' },
  { day: 11, type: 'smiley', smiley: '🦄',     label: 'Смайл 🦄' },
  { day: 12, type: 'smiles', amount: 1000000, label: '1 000 000 смайлов' },
  { day: 13, type: 'boost',  boostId: 'cps2',   label: 'Буст ×2 CPS' },
  { day: 14, type: 'special', stuff: 'snowman', boostId: 'click5', label: '⛄ Снеговик + буст' },
];

/* ============================================================
   НОВЫЙ ГОД
============================================================ */
const NEWYEAR_START = new Date('2026-12-10T00:00:00').getTime();
const NEWYEAR_END   = new Date('2027-01-10T23:59:59').getTime();
const NEWYEAR_GIFT_LIMIT = 10;
const NEWYEAR_GIFT_SPAWN_MS = 10000;
const NEWYEAR_GIFT_CHANCE = 0.3;
const NEWYEAR_BUTTON_CHANCE = 0.001;
const NEWYEAR_GIFT_REWARDS = [
  { type: 'smiles', weight: 85 },     // 85% — смайлы (1 000 × scale)
  { type: 'boost',  weight: 10 },     // 10% — буст
  { type: 'stuff',  weight: 5 },      // 5% — Stuff (только если ещё нет)
];

const NEWYEAR_ELF_GIFT_REQ = 50;      // Эльф — за 50 подарков (гарантированно)
const NEWYEAR_SMILES_PER_GIFT = 1000; // базовые смайлы за подарок (× scale)

const NEWYEAR_GIFT_MILESTONES = [
  { gifts: 50,  reward: { type: 'stuff', stuffId: 'elf' }, label: '🧝 Эльф' },
  { gifts: 100, reward: { type: 'boost', boostId: 'click5' }, label: '⚡ ×5 клик' },
  { gifts: 250, reward: { type: 'smiles', amount: 50000 }, label: '50 000 смайлов' },
];

/* ============================================================
   МАГАЗИН НОВОГО ГОДА
============================================================ */
const NEWYEAR_SHOP = [
  { id: 'ny_boost_click', type: 'boost', boostId: 'click5', price: 10, label: '⚡ Буст ×5 клик' },
  { id: 'ny_boost_cps',   type: 'boost', boostId: 'cps2',   price: 15, label: '⏱️ Буст ×2 CPS' },
  { id: 'ny_boost_crash', type: 'boost', boostId: 'crash3', price: 20, label: '🚀 Буст ×3 удача' },
  { id: 'ny_stuff_elf',   type: 'stuff', stuffId: 'elf',    price: 50, label: '🧝 Эльф' },
  { id: 'ny_stuff_ghost', type: 'stuff', stuffId: 'ghost',  price: 100, label: '👻 Призрак' },
  { id: 'ny_smiles_1m',   type: 'smiles', amount: 1000000,  price: 25, label: '💰 1 000 000 смайлов' },
];

/* ============================================================
   ЧЁРНАЯ ПЯТНИЦА
============================================================ */
const BLACKFRIDAY_DATES = [
  '2026-11-27', '2026-11-28', '2026-11-29',
  '2027-11-26', '2027-11-27', '2027-11-28',
  '2028-11-24', '2028-11-25', '2028-11-26',
];
const BLACKFRIDAY_DISCOUNT = 0.30; // −30%
// Скидка НЕ распространяется на улучшения и адвент

/* ============================================================
   ЕЖЕДНЕВНЫЙ МАГАЗИН
============================================================ */
const DAILY_SHOP_ITEMS = 3;
const DAILY_SHOP_POOL = [
  { type: 'boost', boostId: 'click5', price: 50000 },
  { type: 'boost', boostId: 'cps2', price: 75000 },
  { type: 'boost', boostId: 'crash3', price: 100000 },
  { type: 'boost', boostId: 'drop50', price: 80000 },
  { type: 'case', caseKind: 'normal', price: 8000 },
  { type: 'case', caseKind: 'gold', price: 800000 },
  { type: 'case', caseKind: 'thematic', price: 400000 },
  { type: 'case', caseKind: 'darkness', price: 80000 },
  { type: 'case', caseKind: 'people', price: 800000 },
  { type: 'smiley', smiley: '🍀', price: 5000000 },
  { type: 'smiley', smiley: '💎', price: 10000000 },
  { type: 'smiles', amount: 100000, price: 150000 },
  { type: 'stuff', stuffId: 'ghost', price: 3000000 },
  { type: 'sound', soundId: 'sound_waterdrop', price: 5000 },
{ type: 'sound', soundId: 'sound_custom', price: 276340562763 },
];

/* ============================================================
   РАНГИ
============================================================ */
const RANKS = [
  { id: 'bronze',    name: 'Бронза',    emoji: '🥉', min: 0,       color: '#cd7f32' },
  { id: 'silver',    name: 'Серебро',   emoji: '🥈', min: 1000,    color: '#c0c0c0' },
  { id: 'gold',      name: 'Золото',    emoji: '🥇', min: 5000,    color: '#ffd700' },
  { id: 'platinum',  name: 'Платина',   emoji: '💠', min: 15000,   color: '#e5e4e2' },
  { id: 'emerald',   name: 'Изумруд',   emoji: '💚', min: 50000,   color: '#50c878' },
  { id: 'sapphire',  name: 'Сапфир',    emoji: '💙', min: 150000,  color: '#0f52ba' },
  { id: 'ruby',      name: 'Рубин',     emoji: '❤️', min: 500000,  color: '#e0115f' },
  { id: 'diamond',   name: 'Алмаз',     emoji: '💎', min: 1500000, color: '#b9f2ff' },
  { id: 'brilliant', name: 'Бриллиант', emoji: '💍', min: 5000000, color: '#ffffff' },
];
const ELO_REWARDS = {
  click: 1,
  fireStreakDay: 50,
  achievement: 100,
  dailyQuest: 50,
  eventAction: 20,
  caseOpen: 5,
  craft: 10,
};

/* ============================================================
   СЕРИЯ 🔥
============================================================ */
const FIRE_STREAK_ELO_PER_DAY = 50;

/* ============================================================
   ИНФО (вкладка)
============================================================ */
const INFO_VERSION = '0.7.0';
const INFO_TEXT = `Версия ${INFO_VERSION}

Что нового:
• Новогодний ивент (подарки, Эльф, бусты)
• Чёрная пятница (скидки)
• Тема «Время» (7-й день наград)
• Секретная тема «Тьма»
• Кейсы «Тьма» и «Люди»
• Система рангов (Elo)
• Серия 🔥
• Ежедневный магазин
• Звезда ★ за все ачивки

Новый код: 67

Следи за обновлениями!`;

/* ============================================================
   ЗВЕЗДА ★
============================================================ */
const STAR_EFFECT_MULT = 4;  // +300% ко всему

/* ============================================================
   СЕКРЕТНАЯ АЧИВКА DARKNESS
============================================================ */
const DARKNESS_REQ = {
  dayOfMonth: 13,
  clicks: 100,
  crashes: 2,
  crashBet: 4056,
  infoClicks: 4,
  code: '4056',
};

/* ============================================================
   MINIGAMES
============================================================ */
const MINIGAMES = [
  { id: 'matrix', name: '🟢 Взлом Матрицы', url: 'minigame_matrix.html', desc: 'Найди баг в системе' },
  // ... другие игры
];

/* ============================================================
   ОСКОЛКИ (валюта мини-игр)
============================================================ */
// (опционально) магазин, где можно тратить осколки
const SHARDS_SHOP = [
  { id: 'sh_boost', type: 'boost', boostId: 'click5', price: 5, label: '⚡ Буст ×5 клик' },
  { id: 'sh_smiley', type: 'smiley', smiley: '=)', price: 50, label: 'Смайл =)' },
  { id: 'sh_smiles', type: 'smiles', amount: 100000, price: 10, label: '💰 100 000 смайлов' },
];


/* ============================================================
   ЗВУКИ
============================================================ */
const SOUNDS_SHOP = [
  { id: 'sound_click', name: 'Стандартный клик', file: 'click', price: 0, default: true },
  { id: 'sound_waterdrop', name: 'Капелька', file: 'waterdrop', price: 50 },
  { id: 'sound_custom', name: 'Hey whats up? Aaaaaaaaaaaa', file: 'woohoo.mp3', price: 276340562763 },
];
