// audio.js — the keeper's sounds, synthesised live with Web Audio.
// No files, no network: a soft chime for a find, a low thud for a mistake,
// a little arpeggio when a scene is cleared.

let ctx = null;
let master = null;

function ensureContext() {
  if (ctx) {
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, { at = 0, dur = 0.22, type = 'sine', gain = 0.5, slideTo = null } = {}) {
  const ac = ensureContext();
  if (!ac) return;
  const start = ac.currentTime + at;
  const osc = ac.createOscillator();
  const env = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, start + dur);
  env.gain.setValueAtTime(0, start);
  env.gain.linearRampToValueAtTime(gain, start + 0.015);
  env.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(env).connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

export function playFind(streak = 1) {
  const base = 660 * Math.pow(2, Math.min(streak - 1, 6) / 12);
  tone(base, { dur: 0.28, gain: 0.45 });
  tone(base * 1.5, { at: 0.07, dur: 0.34, gain: 0.35 });
  tone(base * 2, { at: 0.14, dur: 0.4, gain: 0.22 });
}

export function playWrong() {
  tone(150, { dur: 0.24, type: 'triangle', gain: 0.5, slideTo: 92 });
}

export function playHint() {
  tone(1180, { dur: 0.5, gain: 0.18, slideTo: 1560 });
  tone(1770, { at: 0.1, dur: 0.45, gain: 0.1 });
}

export function playWin() {
  [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
    tone(f, { at: i * 0.11, dur: 0.5, gain: 0.4 }));
  tone(261.63, { dur: 0.9, type: 'triangle', gain: 0.3 });
}

export function playLose() {
  [392, 329.63, 261.63].forEach((f, i) =>
    tone(f, { at: i * 0.16, dur: 0.42, type: 'triangle', gain: 0.36 }));
}

export function playClick() {
  tone(880, { dur: 0.07, gain: 0.16 });
}
