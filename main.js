/* ============================================================
   MAIN — boot, loop, оффлайн-хуки, бусты, подарки, админка
============================================================ */

/* ============================================================
   TABS — обработчик
============================================================ */
if (tabsEl) {
  tabsEl.addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    if (btn.dataset.tab === 'event' && (!ENABLE_HALLOWEEN || !SHOW_HALLOWEEN_TAB)) return;
    if (btn.dataset.tab === 'newyear' && (!ENABLE_NEWYEAR || !SHOW_NEWYEAR_TAB)) return;

    if (currentTab === 'crash' && typeof crash !== 'undefined' && crash.active) {
      cashOut();
    }

    currentTab = btn.dataset.tab;
    caseAnimating = false;
    vibrate('light');
    render();
  });
}

/* ============================================================
   OFFLINE
============================================================ */
let _wasHidden = false;

document.addEventListener('visibilitychange', () => {
  if (document.hidden) {
    _wasHidden = true;
    saveState();
    if (typeof resetGlitch === 'function') resetGlitch();
  } else if (_wasHidden) {
    _wasHidden = false;
    if (typeof resetGlitch === 'function') resetGlitch();
    computeOffline();
    state.lastOnline = Date.now();
    renderHeader();
    if (state.pendingOffline > 0) toast(`💤 Накоплено ${fmt(state.pendingOffline)} — забери в Банке`);
  }
});

window.addEventListener('pagehide', () => {
  saveState();
  if (typeof resetGlitch === 'function') resetGlitch();
});

window.addEventListener('beforeunload', () => saveState());

/* ============================================================
   PERSISTENT STORAGE
============================================================ */
if (navigator.storage && navigator.storage.persist) {
  navigator.storage.persist().catch(() => {});
}

/* ============================================================
   LOOP — CPS и конфеты
============================================================ */
let lastTick = Date.now();

setInterval(() => {
  const now = Date.now();
  let dt = (now - lastTick) / 1000;
  lastTick = now;
  if (dt > 5) dt = 5;

  const cps = totalCps();
  if (cps > 0) {
    state.balance += cps * dt;
    renderHeader();
  }

  if (ENABLE_HALLOWEEN) {
    const ccps = candyCps();
    if (ccps > 0 && state.halloween) {
      state.halloween.candyFrac += ccps * dt;
      if (state.halloween.candyFrac >= 1) {
        const whole = Math.floor(state.halloween.candyFrac);
        state.halloween.candy += whole;
        state.halloween.candyFrac -= whole;
      }
    }
  }
}, 100);

/* ============================================================
   SAVE
============================================================ */
setInterval(() => {
  saveState();
  if (currentTab === 'shop') {
    const active = document.activeElement;
    if (!active || active.tagName !== 'INPUT') renderShop();
  }
}, 5000);

/* ============================================================
   BOOSTS
============================================================ */
setInterval(() => {
  if (typeof tickBoostsUI === 'function') tickBoostsUI();
}, 1000);

/* ============================================================
   GLITCH
============================================================ */
setInterval(() => {
  if (typeof maybeRandomGlitch === 'function') maybeRandomGlitch();
}, 1000);

/* ============================================================
   ТЕМА «ВРЕМЯ» — переключение часов каждые 2 минуты
============================================================ */
setInterval(() => {
  if (state.activeTheme === 'time' && !isAprilFools()) {
    document.body.classList.toggle('time-flipped');
  }
}, 120000);

/* ============================================================
   BOOT
============================================================ */
ensureDaily();
computeOffline();
buildTabs();
render();

/* Эльф на экране */
if (typeof renderStuffOnScreen === 'function') {
  setTimeout(() => renderStuffOnScreen(), 1000);
}

/* Спавн подарков */
if (typeof startGiftSpawner === 'function') {
  startGiftSpawner();
}

/* Компенсация Хэллоуина */
if (state.compensationAmount > 0 && !state.compensationShown) {
  setTimeout(() => {
    showModal({
      emoji: '🎃',
      title: 'Компенсация за Хэллоуин',
      desc: `Ивент завершён. Твои конфеты и прогресс конвертированы в <b>${fmt(state.compensationAmount)}</b> смайлов.<br><br>Все предметы и анимки сохранены.`,
      buttons: [{ label: 'Забрать', onClick: () => { state.compensationShown = true; renderHeader(); saveState(); } }],
    });
  }, 500);
}

/* Тост оффлайна */
if (state.pendingOffline > 0) {
  setTimeout(() => {
    if (currentTab !== 'bank') toast(`💤 Накоплено ${fmt(state.pendingOffline)} — забери в Банке`);
  }, 1500);
}

/* ============================================================
   АДМИНКА
============================================================ */
function renderAdmin(container) {
  if (!container) return;
  if (!ENABLE_ADMIN || !IS_ADMIN) return;

  const html = [];
  html.push(`<div class="admin-panel"><div class="card-title">👑 Админ-панель</div>`);

  html.push(`<div class="toggle-row" style="margin-top:8px"><div><div class="card-title">Бесплатные покупки</div></div><div class="toggle ${state.adminFree ? 'on' : ''}" id="admFree"></div></div>`);

  html.push(`
    <div class="admin-row">
      <span>Смайлы</span>
      <input class="admin-input" type="number" id="admSmilesInput" value="1000000" min="0">
      <button class="btn" id="admSmilesBtn">Дать</button>
    </div>
  `);

  html.push(`
    <div class="admin-row">
      <span>Конфеты</span>
      <input class="admin-input" type="number" id="admCandyInput" value="1000" min="0">
      <button class="btn" id="admCandyBtn">Дать</button>
    </div>
  `);

  html.push(`<div class="admin-row"><span>Все смайлы</span><button class="btn" id="admAllSmiles">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Все бусты ×10</span><button class="btn" id="admBoosts">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Все темы</span><button class="btn" id="admThemes">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Все бадди</span><button class="btn" id="admStuffs">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Все анимки</span><button class="btn" id="admAnims">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Все предметы</span><button class="btn" id="admAll">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Звезда ★</span><button class="btn" id="admStar">Дать</button></div>`);
  html.push(`<div class="admin-row"><span>Запустить глюк</span><button class="btn" id="admGlitch">Запустить</button></div>`);
  html.push(`<div class="admin-row"><span>Сбросить intro</span><button class="btn" id="admIntro">Сброс</button></div>`);
  html.push(`<div class="admin-row"><span>Сброс сохранения</span><button class="btn danger" id="admReset">Сброс</button></div>`);

  html.push(`</div>`);
  container.innerHTML = html.join('');

  const freeToggle = document.getElementById('admFree');
  if (freeToggle) freeToggle.addEventListener('click', () => {
    state.adminFree = !state.adminFree;
    freeToggle.classList.toggle('on', state.adminFree);
    toast(`Бесплатные покупки: ${state.adminFree ? 'ВКЛ' : 'ВЫКЛ'}`);
    renderHeader(); saveState();
  });

  document.getElementById('admSmilesBtn').addEventListener('click', () => {
    const val = parseInt(document.getElementById('admSmilesInput').value) || 0;
    state.balance += val;
    toast(`+${fmt(val)} смайлов`);
    renderHeader(); saveState();
  });

  document.getElementById('admCandyBtn').addEventListener('click', () => {
    const val = parseInt(document.getElementById('admCandyInput').value) || 0;
    if (state.halloween) state.halloween.candy += val;
    toast(`+${fmt(val)} конфет`);
    saveState();
  });

  document.getElementById('admAllSmiles').addEventListener('click', () => {
    for (const s of ALL_SMILEYS) if (!state.inventory.includes(s)) state.inventory.push(s);
    toast('Выданы все смайлы');
    saveState();
  });

  document.getElementById('admBoosts').addEventListener('click', () => {
    for (const id of Object.keys(BOOSTS)) state.boostInventory[id] = (state.boostInventory[id] || 0) + 10;
    toast('+10 каждого буста');
    saveState();
  });

  document.getElementById('admThemes').addEventListener('click', () => {
    for (const t of [...THEMES, 'halloween', 'time', 'darkness']) {
      if (!state.themesOwned.includes(t)) state.themesOwned.push(t);
    }
    toast('Выданы все темы');
    saveState();
  });

  document.getElementById('admStuffs').addEventListener('click', () => {
    for (const id of Object.keys(STUFFS)) state.stuffs[id] = true;
    toast('Выданы все бадди');
    saveState();
  });

  document.getElementById('admAnims').addEventListener('click', () => {
    if (!state.animationsOwned.includes('spiders')) state.animationsOwned.push('spiders');
    toast('Выданы все анимки');
    saveState();
  });

  document.getElementById('admAll').addEventListener('click', () => {
    for (const s of ALL_SMILEYS) if (!state.inventory.includes(s)) state.inventory.push(s);
    for (const id of Object.keys(BOOSTS)) state.boostInventory[id] = (state.boostInventory[id] || 0) + 10;
    for (const t of [...THEMES, 'halloween', 'time', 'darkness']) {
      if (!state.themesOwned.includes(t)) state.themesOwned.push(t);
    }
    for (const id of Object.keys(STUFFS)) state.stuffs[id] = true;
    if (!state.animationsOwned.includes('spiders')) state.animationsOwned.push('spiders');
    state.hasStar = true;
    toast('Выдано ВСЁ');
    renderHeader(); saveState();
  });

  document.getElementById('admStar').addEventListener('click', () => {
    state.hasStar = true;
    toast('⭐ Звезда выдана');
    renderHeader(); saveState();
  });

  document.getElementById('admGlitch').addEventListener('click', () => {
    if (typeof triggerGlitch === 'function') triggerGlitch();
  });

  document.getElementById('admIntro').addEventListener('click', () => {
    state.introSeen = false;
    saveState();
    toast('Вступление сброшено');
  });

  document.getElementById('admReset').addEventListener('click', () => {
  if (!confirm('Сбросить сохранение? Необратимо.')) return;
  
  try {
    localStorage.removeItem('smileyClickerSave_v5');
    localStorage.removeItem('smileyClickerSave_v5_backup');
    localStorage.removeItem('smileyClickerSave');
    localStorage.removeItem('smileyClickerSave_backup');
    localStorage.removeItem('smile_minigame_queue');
    localStorage.clear(); 
  } catch (e) {
    console.error('Ошибка очистки', e);
  }
  
  // Принудительная перезагрузка с обходом кэша
  location.href = location.pathname + '?reset=' + Date.now();
});
}

/* ============================================================
   КОНСОЛЬНЫЕ ЧИТ-КОМАНДЫ (для тестов)
============================================================ */

window.GiveAll = function() {
  // 1. Даём дофига смайлов
  state.balance += 1000000000;
  
  // 2. Выдаём все смайлы
  if (typeof ALL_SMILEYS !== 'undefined') {
    for (const s of ALL_SMILEYS) {
      if (!state.inventory.includes(s)) state.inventory.push(s);
    }
  }
  
  // 3. Выдаём все темы
  if (typeof THEMES !== 'undefined') {
    for (const t of [...THEMES, 'halloween', 'time', 'darkness']) {
      if (!state.themesOwned.includes(t)) state.themesOwned.push(t);
    }
  }
  
  // 4. Выдаём всех бадди
  if (typeof STUFFS !== 'undefined') {
    for (const id of Object.keys(STUFFS)) {
      state.stuffs[id] = true;
    }
  }
  
  // 5. Выдаём все анимки
  if (!state.animationsOwned.includes('spiders')) {
    state.animationsOwned.push('spiders');
  }
  
  // 6. Выдаём все бусты (по 10 штук)
  if (typeof BOOSTS !== 'undefined') {
    for (const id of Object.keys(BOOSTS)) {
      state.boostInventory[id] = (state.boostInventory[id] || 0) + 10;
    }
  }

  // 7. Даём Звезду и 1 000 000 конфет
  state.hasStar = true;
  if (state.halloween) state.halloween.candy += 1000000;

  // 8. Сохраняем и перерисовываем
  saveState();
  if (typeof render === 'function') render();
  if (typeof renderHeader === 'function') renderHeader();
  console.log('%c✅ GiveAll() выполнено! Выдано ВСЁ.', 'color: #00ff00; font-size: 16px; font-weight: bold;');
};

window.GiveMoney = function(amount = 1000000) {
  state.balance += amount;
  saveState();
  if (typeof renderHeader === 'function') renderHeader();
  console.log(`%c✅ +${amount} смайлов`, 'color: #ffd700;');
};

window.GiveGifts = function(amount = 50) {
  state.totalGiftsReceived = (state.totalGiftsReceived || 0) + amount;
  saveState();
  if (typeof renderNewYear === 'function') renderNewYear();
  console.log(`%c✅ +${amount} подарков (для магазина)`, 'color: #ff6b6b;');
};


/* ============================================================
   ПРИЁМ НАГРАД ОТ МИНИ-ИГР
============================================================ */
setInterval(() => {
  try {
    const raw = localStorage.getItem('smile_minigame_queue');
    if (!raw) return;
    const queue = JSON.parse(raw);
    if (!queue || queue.length === 0) return;
    localStorage.removeItem('smile_minigame_queue');

    for (const action of queue) {
      if (action.type === 'smiles') {
        state.balance += action.payload;
        if (typeof toast === 'function') toast(`🎮 Мини-игра: +${fmt(action.payload)} ${coinIcon()}`);
      } 
      else if (action.type === 'smiley') {
        if (!state.inventory.includes(action.payload)) {
          state.inventory.push(action.payload);
          if (typeof toast === 'function') toast(`🎮 Мини-игра: смайл ${action.payload}`);
        }
      }
      else if (action.type === 'achievement') {
        if (!state.achievements[action.payload]) {
          state.achievements[action.payload] = true;
          if (typeof toast === 'function') toast(`🎮 Ачивка получена!`);
        }
      }
      else if (action.type === 'boost') {
        state.boostInventory[action.payload] = (state.boostInventory[action.payload] || 0) + 1;
        if (typeof toast === 'function') toast(`🎮 Получен буст!`);
      }
      else if (action.type === 'custom_item') {
  // Кастомный предмет (например, 🐟 Золотая рыбка)
  // Можно хранить в state.customItems
  if (!state.customItems) state.customItems = {};
  state.customItems[action.payload.itemId] = {
    name: action.payload.itemName,
    icon: action.payload.icon,
    date: Date.now()
  };
      else if (action.type === 'dynamic_smiley') {
  const { smileyChar, buff, label } = action.payload;
  
  // 1. Добавляем в объект SMILEYS (если его там ещё нет)
  if (!SMILEYS[smileyChar]) {
    SMILEYS[smileyChar] = {
      tier: 'thematic', // Или придумай новый тир 'dynamic'
      buff: buff,
      label: label
    };
  }

  // 2. Добавляем в массив THEMATIC_SMILEYS (чтобы крафт/кейсы его видели)
  if (!THEMATIC_SMILEYS.includes(smileyChar)) {
    THEMATIC_SMILEYS.push(smileyChar);
  }

  // 3. Добавляем в ALL_SMILEYS (для админки и статистики)
  if (!ALL_SMILEYS.includes(smileyChar)) {
    ALL_SMILEYS.push(smileyChar);
  }

  // 4. Выдаём игроку в инвентарь
  if (!state.inventory.includes(smileyChar)) {
    state.inventory.push(smileyChar);
  }

  // 5. Сохраняем кастомные смайлы в state, чтобы они не пропали после перезагрузки
  if (!state.customSmileys) state.customSmileys = {};
  state.customSmileys[smileyChar] = { buff, label };

  if (typeof toast === 'function') {
    toast(`🎮 Новый смайл: ${smileyChar}`);
  }
}
  if (typeof toast === 'function') toast(`🎮 Новый предмет: ${action.payload.icon} ${action.payload.itemName}`);
}
      else if (action.type === 'toast') {
        if (typeof toast === 'function') toast(action.payload);
      }
    }

    saveState();
    if (typeof renderHeader === 'function') renderHeader();
    if (typeof render === 'function' && currentTab !== 'games') render(); 
    
  } catch (e) { console.error('Ошибка наград мини-игр:', e); }
}, 2000);
