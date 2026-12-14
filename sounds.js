/* ============================================================
   SOUNDS — генератор звуков + проигрыватель MP3
============================================================ */

let audioCtx = null;
let currentFileAudio = null;   // Для MP3 (обрыв старого)
let currentOscillator = null;  // Для Web Audio (обрыв старого)

/* ===== Инициализация ===== */
function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
}

/* ===== MP3 (обрыв старого) ===== */
function playFileSound(filePath, volume = 0.5) {
  try {
    if (currentFileAudio) {
      currentFileAudio.pause();
      currentFileAudio.currentTime = 0;
      currentFileAudio = null;
    }
    const audio = new Audio(filePath);
    audio.volume = volume;
    currentFileAudio = audio;
    audio.play().catch(e => console.warn('Звук не загружен:', filePath));
    audio.onended = () => { if (currentFileAudio === audio) currentFileAudio = null; };
  } catch (e) {}
}

/* ===== Встроенные звуки (Web Audio, обрыв старого) ===== */
const SoundFX = {
  click: function() {
    initAudio();
    if (currentOscillator) { try { currentOscillator.stop(); } catch (e) {} currentOscillator = null; }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(800, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(400, audioCtx.currentTime + 0.05);
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.05);
    currentOscillator = osc;
  },

  buy: function() {
    initAudio();
    if (currentOscillator) { try { currentOscillator.stop(); } catch (e) {} currentOscillator = null; }
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      gain.gain.setValueAtTime(0, audioCtx.currentTime + i * 0.1);
      gain.gain.linearRampToValueAtTime(0.1, audioCtx.currentTime + i * 0.1 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + i * 0.1 + 0.3);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + i * 0.1);
      osc.stop(audioCtx.currentTime + i * 0.1 + 0.3);
      currentOscillator = osc;
    });
  },

  waterdrop: function() {
    initAudio();
    if (currentOscillator) { try { currentOscillator.stop(); } catch (e) {} currentOscillator = null; }
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(600, audioCtx.currentTime + 0.1);
    gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.1);
    currentOscillator = osc;
  }
};

/* ===== Главная функция ===== */
function playClickSound() {
  if (typeof state === 'undefined' || !state.soundEnabled) return;
  const soundType = state.activeSound || 'click';

  if (soundType === 'click') SoundFX.click();
  else if (soundType === 'waterdrop') SoundFX.waterdrop();
  else if (soundType === 'buy') SoundFX.buy();
  else playFileSound(soundType, 0.3);
}