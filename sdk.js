window.SmileSDK = {
  /* ===== Выдача осколков ===== */
  giveShards: function(amount) {
    if (!amount || amount <= 0) return;
    this._sendAction('shards', amount);
  },

  /* ===== Выдача смайлов (обычных) ===== */
  giveSmiles: function(amount) {
    if (!amount || amount <= 0) return;
    this._sendAction('smiles', amount);
  },

  /* ===== Выдача простых смайлов ===== */
  giveSmiley: function(smileyChar) {
    this._sendAction('smiley', smileyChar);
  },

  /* ===== Уведомление ===== */
  toast: function(message) {
    this._sendAction('toast', message);
  },

  /* ===== Внутреннее ===== */
  _sendAction: function(type, payload) {
    try {
      let queue = JSON.parse(localStorage.getItem('smile_minigame_queue') || '[]');
      queue.push({ type, payload, time: Date.now() });
      localStorage.setItem('smile_minigame_queue', JSON.stringify(queue));
    } catch(e) { console.error('SDK Error:', e); }
  }
};