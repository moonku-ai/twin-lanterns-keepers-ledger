// main.js — Twin Lanterns: rendering, input and the keeper's ledger HUD.
// Two pictures side by side; click a lie on either one.

import { SCENES, PANEL, paintBackdrop } from './scenes.js';
import { drawItem } from './painters.js';
import {
  buildRound, registerClick, tickClock, spendHint, remaining,
  starsFor, formatClock, DIFFERENCES_PER_SCENE,
} from './game-state.js';
import { playFind, playWrong, playHint, playWin, playLose, playClick } from './audio.js';

const canvas = document.getElementById('stage');
const ctx = canvas.getContext('2d');
const LEFT = { x: 20, y: 34 };
const RIGHT = { x: 600, y: 34 };
const params = new URLSearchParams(location.search);

const els = {
  sceneName: document.getElementById('hud-scene-name'),
  sceneSub: document.getElementById('hud-scene-sub'),
  left: document.getElementById('hud-left'),
  pips: document.getElementById('hud-pips'),
  time: document.getElementById('hud-time'),
  timeNote: document.getElementById('hud-time-note'),
  score: document.getElementById('hud-score'),
  streak: document.getElementById('hud-streak'),
  ledger: document.getElementById('ledger-line'),
  overlay: document.getElementById('overlay'),
  overlayKicker: document.getElementById('overlay-kicker'),
  overlayTitle: document.getElementById('overlay-title'),
  overlayStars: document.getElementById('overlay-stars'),
  overlayBody: document.getElementById('overlay-body'),
  btnHint: document.getElementById('btn-hint'),
  btnPause: document.getElementById('btn-pause'),
  btnNext: document.getElementById('btn-next'),
  dots: document.getElementById('level-dots'),
};

let levelIndex = 0;
let round = null;
let paused = false;
let frozen = false; // screenshot states hold the clock still
let particles = [];
let ripples = [];
let hintPulse = null;
let lens = null; // keyboard crosshair {panel, x, y}
let cleared = new Set(JSON.parse(localStorage.getItem('twin-lanterns-cleared') || '[]'));
let lastFrame = performance.now();

function seedFor(level, salt) {
  return 1000 + level * 7919 + salt * 104729;
}

function startLevel(index, salt = 0) {
  levelIndex = ((index % SCENES.length) + SCENES.length) % SCENES.length;
  round = buildRound(SCENES[levelIndex], seedFor(levelIndex, salt));
  paused = false;
  particles = [];
  ripples = [];
  hintPulse = null;
  lens = null;
  els.overlay.hidden = true;
  els.btnPause.textContent = 'Pause ';
  els.btnPause.insertAdjacentHTML('beforeend', '<kbd>P</kbd>');
  say(`Scene ${levelIndex + 1}: ${SCENES[levelIndex].name} — ${SCENES[levelIndex].sub}. Seven lies are hiding.`);
  syncHud();
  draw(performance.now());
}

function say(html) {
  els.ledger.innerHTML = html;
}

function syncHud() {
  const scene = SCENES[levelIndex];
  els.sceneName.textContent = scene.name;
  els.sceneSub.textContent = `Level ${levelIndex + 1} of ${SCENES.length} · ${scene.sub}`;
  els.left.textContent = remaining(round);
  els.pips.innerHTML = round.differences
    .map((d) => `<i class="${d.found ? 'found' : ''}"></i>`).join('');
  els.time.textContent = formatClock(round.secondsLeft);
  els.time.classList.toggle('low', round.secondsLeft <= 30 && !round.finished);
  els.timeNote.textContent = paused ? 'paused — oil held' : 'lantern oil';
  els.score.textContent = round.score.toLocaleString('en-US');
  const mult = Math.min(round.streak, 5);
  els.streak.textContent = round.streak >= 2 ? `streak ×${mult} — keep going` : 'streak ×1';
  els.streak.classList.toggle('hot', round.streak >= 3);
  els.btnHint.disabled = round.hintsLeft <= 0 || round.finished;
  els.btnHint.innerHTML = `Hint (${round.hintsLeft}) <kbd>H</kbd>`;
  els.dots.innerHTML = SCENES.map((s, i) =>
    `<button type="button" data-level="${i}" title="${s.name}"
      class="${i === levelIndex ? 'current' : ''} ${cleared.has(i) ? 'cleared' : ''}">${i + 1}</button>`).join('');
  for (const btn of els.dots.querySelectorAll('button')) {
    btn.addEventListener('click', () => { playClick(); startLevel(Number(btn.dataset.level)); });
  }
}

// ---------- drawing ----------

function drawPanel(origin, items, label) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL, PANEL, 14);
  ctx.clip();
  ctx.translate(origin.x, origin.y);
  paintBackdrop(ctx, round.scene);
  for (const item of items) drawItem(ctx, item);
  ctx.restore();

  ctx.strokeStyle = 'rgba(255,216,150,.75)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.roundRect(origin.x, origin.y, PANEL, PANEL, 14);
  ctx.stroke();

  ctx.fillStyle = 'rgba(20,12,34,.82)';
  ctx.beginPath();
  ctx.roundRect(origin.x + 14, origin.y + 12, label.length * 9.4 + 26, 30, 15);
  ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = '700 14px Verdana, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, origin.x + 27, origin.y + 28);
}

function drawMarker(origin, diff, now) {
  const x = origin.x + diff.x;
  const y = origin.y + diff.y;
  const pulse = 1 + Math.sin(now / 260) * 0.045;
  const r = Math.max(27, diff.radius * 0.8) * pulse;
  ctx.save();
  ctx.strokeStyle = '#57e6c8';
  ctx.lineWidth = 4.5;
  ctx.shadowColor = 'rgba(87,230,200,.9)';
  ctx.shadowBlur = 14;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.9)';
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x, y, r - 5, 0, Math.PI * 2); ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#57e6c8';
  ctx.beginPath(); ctx.arc(x + r * 0.72, y - r * 0.72, 11, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#0d3a30';
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + r * 0.72 - 5, y - r * 0.72);
  ctx.lineTo(x + r * 0.72 - 1, y - r * 0.72 + 4.5);
  ctx.lineTo(x + r * 0.72 + 6, y - r * 0.72 - 4.5);
  ctx.stroke();
  ctx.restore();
}

function draw(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const bg = ctx.createLinearGradient(0, 0, 0, canvas.height);
  bg.addColorStop(0, '#2c2144');
  bg.addColorStop(1, '#1d1531');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  drawPanel(LEFT, round.original, 'THE PICTURE');
  drawPanel(RIGHT, round.twin, 'THE TWIN');

  // centre spine with the remaining count, readable at a glance
  ctx.fillStyle = '#ffb84d';
  ctx.beginPath(); ctx.arc(590, 314, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff3cf'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(590, 314, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#2a1703';
  ctx.font = '700 30px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(remaining(round)), 590, 306);
  ctx.font = '700 10px Verdana, sans-serif';
  ctx.fillText('LEFT', 590, 330);

  for (const diff of round.differences) {
    if (!diff.found) continue;
    drawMarker(LEFT, diff, now);
    drawMarker(RIGHT, diff, now);
  }

  if (hintPulse && now < hintPulse.until) {
    const t = (hintPulse.until - now) / 1600;
    for (const origin of [LEFT, RIGHT]) {
      ctx.strokeStyle = `rgba(255,184,77,${0.35 + t * 0.6})`;
      ctx.lineWidth = 5;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.arc(origin.x + hintPulse.diff.x, origin.y + hintPulse.diff.y,
        64 - t * 26, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  ripples = ripples.filter((r) => now - r.born < 520);
  for (const r of ripples) {
    const t = (now - r.born) / 520;
    ctx.strokeStyle = r.good
      ? `rgba(87,230,200,${1 - t})` : `rgba(255,122,138,${1 - t})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(r.x, r.y, 12 + t * 44, 0, Math.PI * 2); ctx.stroke();
  }

  particles = particles.filter((p) => now - p.born < 900);
  for (const p of particles) {
    const t = (now - p.born) / 900;
    ctx.fillStyle = p.color;
    ctx.globalAlpha = 1 - t;
    ctx.beginPath();
    ctx.arc(p.x + p.vx * t * 90, p.y + p.vy * t * 90 + t * t * 60, p.r * (1 - t * .5), 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  if (lens) {
    const origin = lens.panel === 0 ? LEFT : RIGHT;
    const x = origin.x + lens.x, y = origin.y + lens.y;
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 38, y); ctx.lineTo(x - 14, y);
    ctx.moveTo(x + 14, y); ctx.lineTo(x + 38, y);
    ctx.moveTo(x, y - 38); ctx.lineTo(x, y - 14);
    ctx.moveTo(x, y + 14); ctx.lineTo(x, y + 38);
    ctx.stroke();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
  }

  if (paused && !round.finished) {
    ctx.fillStyle = 'rgba(16,10,28,.62)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffd98a';
    ctx.font = '700 44px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Paused — the oil holds', canvas.width / 2, canvas.height / 2);
  }
}

// ---------- play ----------

function burst(x, y) {
  const colors = ['#57e6c8', '#ffd98a', '#fff3cf', '#ffb84d'];
  for (let i = 0; i < 22; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = 0.35 + Math.random() * 0.85;
    particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 0.35,
      r: 2.4 + Math.random() * 3.4,
      color: colors[i % colors.length],
      born: performance.now(),
    });
  }
}

const FIND_LINES = [
  'Found one. The ledger approves.',
  'There it is — ringed in keeper\u2019s green.',
  'A lie, caught. Keep looking.',
  'Sharp eyes. The twin is sweating.',
  'Marked. The lanterns nod.',
];
const WRONG_LINES = [
  'No — that one is honest. Five seconds of oil spilled.',
  'The pictures agree there. Oil spilled.',
  'Not a lie. The keeper sighs.',
];

function finishRound() {
  const stars = starsFor(round);
  if (round.won) {
    cleared.add(levelIndex);
    localStorage.setItem('twin-lanterns-cleared', JSON.stringify([...cleared]));
    playWin();
    els.overlayKicker.textContent = `Scene ${levelIndex + 1} complete`;
    els.overlayTitle.textContent = 'Every lie found';
    els.overlayStars.textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    els.overlayBody.textContent =
      `${SCENES[levelIndex].name} is honest again. Score ${round.score.toLocaleString('en-US')}, ` +
      `${formatClock(round.secondsLeft)} of oil to spare, best streak ×${Math.min(round.bestStreak, 5)}.`;
    els.btnNext.textContent = levelIndex === SCENES.length - 1 ? 'Back to the harbor' : 'Next scene';
    say('Scene cleared. The next picture is already lying to you.');
  } else {
    playLose();
    els.overlayKicker.textContent = 'The oil ran out';
    els.overlayTitle.textContent = `${remaining(round)} still hiding`;
    els.overlayStars.textContent = '☆☆☆';
    els.overlayBody.textContent =
      `The lanterns guttered with ${remaining(round)} of ${DIFFERENCES_PER_SCENE} lies unfound in ` +
      `${SCENES[levelIndex].name}. Shuffle the hiding places and try again.`;
    els.btnNext.textContent = 'Try this scene again';
    say('Out of oil. A fresh shuffle hides the lies elsewhere.');
  }
  els.overlay.hidden = false;
  syncHud();
}

function attempt(panel, px, py, screenX, screenY) {
  if (paused || round.finished) return;
  const result = registerClick(round, px, py);
  ripples.push({ x: screenX, y: screenY, born: performance.now(), good: result === 'found' });
  if (result === 'found') {
    playFind(round.streak);
    burst(screenX, screenY);
    say(remaining(round)
      ? `${FIND_LINES[Math.floor(Math.random() * FIND_LINES.length)]} <strong>${remaining(round)} still hiding.</strong>`
      : 'That was the last one.');
  } else if (result === 'already') {
    say('Already ringed — that lie is in the ledger.');
  } else {
    playWrong();
    canvas.classList.remove('shake');
    void canvas.offsetWidth;
    canvas.classList.add('shake');
    say(WRONG_LINES[Math.floor(Math.random() * WRONG_LINES.length)]);
  }
  syncHud();
  if (round.finished) finishRound();
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (canvas.width / rect.width);
  const y = (event.clientY - rect.top) * (canvas.height / rect.height);
  for (const [panel, origin] of [[0, LEFT], [1, RIGHT]]) {
    const px = x - origin.x, py = y - origin.y;
    if (px >= 0 && px <= PANEL && py >= 0 && py <= PANEL) {
      lens = { panel, x: px, y: py };
      attempt(panel, px, py, x, y);
      return;
    }
  }
});

function useHint() {
  const diff = spendHint(round);
  if (!diff) return;
  playHint();
  hintPulse = { diff, until: performance.now() + 1600 };
  say('The keeper\u2019s lantern swings toward one of them…');
  syncHud();
}

function togglePause() {
  if (round.finished) return;
  paused = !paused;
  els.btnPause.innerHTML = paused ? 'Resume <kbd>P</kbd>' : 'Pause <kbd>P</kbd>';
  syncHud();
}

els.btnHint.addEventListener('click', useHint);
els.btnPause.addEventListener('click', togglePause);
document.getElementById('btn-restart').addEventListener('click', () => {
  playClick();
  startLevel(levelIndex, Math.floor(Math.random() * 100000));
});
els.btnNext.addEventListener('click', () => {
  playClick();
  if (round.won) startLevel(levelIndex + 1);
  else startLevel(levelIndex, Math.floor(Math.random() * 100000));
});
document.getElementById('btn-replay').addEventListener('click', () => {
  playClick();
  startLevel(levelIndex, Math.floor(Math.random() * 100000));
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'p') { togglePause(); return; }
  if (key === 'r') { startLevel(levelIndex, Math.floor(Math.random() * 100000)); return; }
  if (key >= '1' && key <= '6') { startLevel(Number(key) - 1); return; }
  if (key === 'tab') {
    event.preventDefault();
    lens = lens
      ? { panel: 1 - lens.panel, x: lens.x, y: lens.y }
      : { panel: 0, x: PANEL / 2, y: PANEL / 2 };
    return;
  }
  const step = event.shiftKey ? 42 : 16;
  if (key.startsWith('arrow')) {
    event.preventDefault();
    if (!lens) lens = { panel: 0, x: PANEL / 2, y: PANEL / 2 };
    if (key === 'arrowleft') lens.x -= step;
    if (key === 'arrowright') lens.x += step;
    if (key === 'arrowup') lens.y -= step;
    if (key === 'arrowdown') lens.y += step;
    if (lens.x < 0 && lens.panel === 1) { lens.panel = 0; lens.x += PANEL; }
    if (lens.x > PANEL && lens.panel === 0) { lens.panel = 1; lens.x -= PANEL; }
    lens.x = Math.max(0, Math.min(PANEL, lens.x));
    lens.y = Math.max(0, Math.min(PANEL, lens.y));
    return;
  }
  if (key === 'enter' && lens) {
    const origin = lens.panel === 0 ? LEFT : RIGHT;
    attempt(lens.panel, lens.x, lens.y, origin.x + lens.x, origin.y + lens.y);
  }
});

function frame(now) {
  const dt = Math.min(0.1, (now - lastFrame) / 1000);
  lastFrame = now;
  if (!paused && !frozen && round && !round.finished) {
    const before = Math.ceil(round.secondsLeft);
    tickClock(round, dt);
    if (Math.ceil(round.secondsLeft) !== before) syncHud();
    if (round.finished) finishRound();
  }
  if (round) draw(now);
  requestAnimationFrame(frame);
}

// Screenshot states (?shot=cover|market|garden|workshop): a real round,
// mid-action — some lies ringed, several still hiding, counter showing.
function applyShotState(name) {
  const shots = {
    cover: { level: 0, found: 3, score: 425, seconds: 96, streak: 3 },
    market: { level: 1, found: 4, score: 650, seconds: 78, streak: 2 },
    garden: { level: 3, found: 2, score: 250, seconds: 118, streak: 2 },
    workshop: { level: 4, found: 5, score: 825, seconds: 54, streak: 4 },
  };
  const shot = shots[name];
  if (!shot) return false;
  startLevel(shot.level, 7);
  frozen = true;
  round.differences.slice(0, shot.found).forEach((d) => { d.found = true; });
  round.foundCount = shot.found;
  round.score = shot.score;
  round.secondsLeft = shot.seconds;
  round.streak = shot.streak;
  round.bestStreak = shot.streak;
  say(`<strong>${remaining(round)} still hiding</strong> in ${SCENES[shot.level].name}. Click a difference on <em>either</em> picture.`);
  syncHud();
  draw(performance.now());
  return true;
}

if (!applyShotState(params.get('shot'))) {
  startLevel(0);
}
requestAnimationFrame(frame);

// Test hook: lets the playtest read and drive the real game state.
window.__twinLanterns = {
  get round() { return round; },
  get levelIndex() { return levelIndex; },
  startLevel,
  attempt,
};
