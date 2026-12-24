'use strict';
/* Bunyi sederhana WebAudio, tanpa berkas eksternal. Dibuat setelah interaksi pertama. */
window.PR = window.PR || {};
PR.audioCtx = null;

PR.initAudio = function () {
  if (PR.audioCtx) { if (PR.audioCtx.state === 'suspended') PR.audioCtx.resume(); return; }
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) PR.audioCtx = new AC();
  } catch (e) { PR.audioCtx = null; }
};

PR.tone = function (freq, dur, type, vol, delay, slideTo) {
  if (!PR.audioCtx) return;
  const t0 = PR.audioCtx.currentTime + (delay || 0);
  const osc = PR.audioCtx.createOscillator();
  const gain = PR.audioCtx.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  gain.gain.setValueAtTime(vol || 0.12, t0);
  gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
  osc.connect(gain); gain.connect(PR.audioCtx.destination);
  osc.start(t0); osc.stop(t0 + dur + 0.02);
};

PR.sfx = function (name) {
  if (!PR.audioCtx) return;
  if (name === 'coin') { PR.tone(1320, 0.12, 'square', 0.05); PR.tone(1760, 0.18, 'square', 0.05, 0.07); }
  else if (name === 'pickup') { PR.tone(523, 0.14, 'triangle', 0.12); PR.tone(784, 0.2, 'triangle', 0.12, 0.1); }
  else if (name === 'deliver') {
    [523, 659, 784, 1047].forEach(function (f, i) { PR.tone(f, 0.24, 'triangle', 0.13, i * 0.11); });
  } else if (name === 'splash') { PR.tone(320, 0.35, 'sine', 0.1, 0, 90); }
  else if (name === 'bell') { PR.tone(1568, 0.5, 'sine', 0.08); PR.tone(2093, 0.4, 'sine', 0.05, 0.02); }
  else if (name === 'win') {
    [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { PR.tone(f, 0.32, 'triangle', 0.13, i * 0.15); });
  } else if (name === 'click') { PR.tone(880, 0.07, 'square', 0.04); }
};
