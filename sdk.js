/* ============================================================
   SDK — Библиотека для мини-игр Смайлик Кликера
   Версия: 1.1
============================================================ */

window.SmileSDK = {
  /* ===== Базовые награды ===== */
  giveSmiles: function(amount) {
    if (!amount || amount <= 0) return;
    this._sendAction('smiles', amount);
  },
  giveSmiley: function(smileyChar) {
    this._sendAction('smiley', smileyChar);
  },
  giveAchievement: function(id) {
    this._sendAction('achievement', id);
  },
  giveBoost: function(boostId) {
    this._sendAction('boost', boostId);
  },
  toast: function(message) {
    this._sendAction('toast', message);
  },

  /* ===== Новое: Информация об игроке ===== */
  getPlayer: function() {
    try {
      const raw = localStorage.getItem('smileyClickerSave_v5');
      if (!raw) return null;
      const s = JSON.parse(raw);
      return {
        balance: s.balance || 0,
        rank: s.rank || 'bronze',
        elo: s.elo || 0,
        hasStar: s.hasStar || false,
        fireStreak: s.fireStreak || 0,
        gifts: s.gifts || 0,
      };
    } catch(e) { return null; }
  },

  /* ===== Новое: Кулдаун (античит) ===== */
  checkCooldown: function(minigameId, cooldownMs) {
    const key = 'minigame_cd_' + minigameId;
    const last = parseInt(localStorage.getItem(key) || '0');
    if (Date.now() - last < cooldownMs) return false;
    localStorage.setItem(key, Date.now().toString());
    return true;
  },

  /* ===== Новое: Рекорды ===== */
  getRecord: function(minigameId) {
    return parseInt(localStorage.getItem('minigame_record_' + minigameId) || '0');
  },
  setRecord: function(minigameId, score) {
    const current = this.getRecord(minigameId);
    if (score > current) {
      localStorage.setItem('minigame_record_' + minigameId, score.toString());
      return true;
    }
    return false;
  },

  /* ===== Новое: Награда за счёт ===== */
  giveRewardByScore: function(minigameId, score, multiplier) {
    multiplier = multiplier || 100;
    const isRecord = this.setRecord(minigameId, score);
    let reward = Math.floor(score * multiplier);
    if (isRecord) reward = Math.floor(reward * 1.5);
    
    this.giveSmiles(reward);
    if (isRecord) this.toast(`🏆 Рекорд! +${reward}`);
    else this.toast(`🎮 +${reward}`);
  },

  /* ===== Новое: Предметы ===== */
  giveCustomItem: function(itemId, itemName, icon) {
    this._sendAction('custom_item', { itemId, itemName, icon });
  },

  /* ===== Новое: Поделиться ===== */
  shareResult: function(text) {
    if (window.Telegram && window.Telegram.WebApp) {
      window.Telegram.WebApp.sendData(JSON.stringify({ type: 'share', text }));
    } else {
      this.toast('Поделиться: ' + text);
    }
  },

  /* ===== Новое: Логирование ===== */
  log: function(...args) {
    console.log('%c[Minigame]', 'color: #00ff00; font-weight: bold;', ...args);
  },

  /* ===== Внутреннее ===== */
  _sendAction: function(type, payload) {
    try {
      let queue = JSON.parse(localStorage.getItem('smile_minigame_queue') || '[]');
      queue.push({ type, payload, time: Date.now() });
      localStorage.setItem('smile_minigame_queue', JSON.stringify(queue));
    } catch(e) { console.error('SDK Error:', e); }
  }
  /* ===== Новое: Динамический смайл ===== */
giveDynamicSmiley: function(smileyChar, buff, label) {
  // buff = { clickMul: 1.0, cpsMul: 1.0 } (например)
  this._sendAction('dynamic_smiley', { 
    smileyChar, 
    buff: buff || { clickMul: 0.5, cpsMul: 0.5 }, 
    label: label || 'Смайл из мини-игры' 
  });
}
};