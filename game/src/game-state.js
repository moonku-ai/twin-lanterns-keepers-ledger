// game-state.js — the ledger itself: which seven lies hide in the twin,
// what a find is worth, and when the lantern oil runs out.

export const DIFFERENCES_PER_SCENE = 7;
export const SCENE_SECONDS = 150;
export const WRONG_CLICK_PENALTY = 5;
export const HINTS_PER_SCENE = 3;

const RECOLORS = [
  '#e4574f', '#ffb84d', '#57c8b4', '#7a6fd0', '#f2c14e',
  '#c94f6d', '#2f7d8c', '#5da85f', '#e8713a', '#fff3cf',
];

// Small deterministic RNG so a shuffle seed always hides the same lies —
// screenshots and replays stay honest.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function shuffled(list, rng) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Mutation kinds a twin object can suffer. Each returns the twin's version
// of the object, or null when the object simply vanishes.
const MUTATIONS = {
  vanish: () => null,
  recolor: (item, rng) => {
    const choices = RECOLORS.filter((c) => c !== item.c);
    return { ...item, c: choices[Math.floor(rng() * choices.length)] };
  },
  shrink: (item) => ({ ...item, s: item.s * 0.62 }),
  grow: (item) => ({ ...item, s: item.s * 1.45 }),
  shift: (item, rng) => ({
    ...item,
    x: item.x + (rng() < 0.5 ? -1 : 1) * (26 + rng() * 18),
    y: item.y + (rng() - 0.5) * 22,
  }),
  mirror: (item) => ({ ...item, flip: !item.flip }),
  spin: (item, rng) => ({ ...item, rot: (item.rot || 0) + 0.9 + rng() * 1.6 }),
  relabel: (item, rng) => {
    const labels = ['TEA', 'SILK', 'PIER 9', 'OBS', 'FAIR', 'OPEN', 'NO. 7', 'CAKE'];
    const choices = labels.filter((l) => l !== item.label);
    return { ...item, label: choices[Math.floor(rng() * choices.length)] };
  },
};

function mutationKindsFor(item) {
  const kinds = ['vanish', 'recolor', 'shrink', 'grow', 'shift'];
  if (['boat', 'bird', 'cat', 'koi', 'telescope', 'flag'].includes(item.k)) kinds.push('mirror');
  if (['gear', 'clock', 'wheel', 'book', 'key'].includes(item.k)) kinds.push('spin');
  if (item.k === 'sign') kinds.push('relabel');
  return kinds;
}

// Build one round: the original picture, the twin picture, and the list of
// differences (centre + radius in panel coordinates) the player must find.
export function buildRound(scene, seed) {
  const rng = makeRng(seed);
  const candidates = scene.items
    .map((item, index) => ({ item, index }))
    .filter(({ item }) => item.m);
  const chosen = shuffled(candidates, rng).slice(0, DIFFERENCES_PER_SCENE);
  const twin = scene.items.map((item) => ({ ...item }));
  const differences = [];

  for (const { item, index } of chosen) {
    const kinds = mutationKindsFor(item);
    const kind = kinds[Math.floor(rng() * kinds.length)];
    const mutated = MUTATIONS[kind](item, rng);
    twin[index] = mutated;
    const anchor = mutated && kind === 'shift' ? mutated : item;
    differences.push({
      index,
      kind,
      x: anchor.x,
      y: anchor.y,
      radius: Math.max(34, 40 * item.s),
      found: false,
    });
  }

  return {
    scene,
    seed,
    original: scene.items,
    twin: twin.filter(Boolean),
    differences,
    foundCount: 0,
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    secondsLeft: SCENE_SECONDS,
    score: 0,
    streak: 0,
    bestStreak: 0,
    finished: false,
    won: false,
  };
}

export function remaining(round) {
  return round.differences.length - round.foundCount;
}

// A click in panel coordinates: returns 'found' | 'already' | 'wrong'.
export function registerClick(round, x, y) {
  if (round.finished) return 'wrong';
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of round.differences) {
    const dist = Math.hypot(diff.x - x, diff.y - y);
    if (dist < nearestDist) { nearestDist = dist; nearest = diff; }
  }
  if (nearest && nearestDist <= nearest.radius) {
    if (nearest.found) return 'already';
    nearest.found = true;
    round.foundCount += 1;
    round.streak += 1;
    round.bestStreak = Math.max(round.bestStreak, round.streak);
    const streakBonus = Math.min(round.streak - 1, 4) * 25;
    round.score += 100 + streakBonus;
    if (remaining(round) === 0) {
      round.finished = true;
      round.won = true;
      round.score += Math.round(round.secondsLeft) * 4 + round.hintsLeft * 50;
    }
    return 'found';
  }
  round.mistakes += 1;
  round.streak = 0;
  round.secondsLeft = Math.max(0, round.secondsLeft - WRONG_CLICK_PENALTY);
  round.score = Math.max(0, round.score - 30);
  if (round.secondsLeft <= 0) { round.finished = true; round.won = false; }
  return 'wrong';
}

export function tickClock(round, dtSeconds) {
  if (round.finished) return;
  round.secondsLeft = Math.max(0, round.secondsLeft - dtSeconds);
  if (round.secondsLeft <= 0) { round.finished = true; round.won = false; }
}

// Spend a hint: returns the unfound difference to pulse, or null.
export function spendHint(round) {
  if (round.finished || round.hintsLeft <= 0) return null;
  const unfound = round.differences.filter((d) => !d.found);
  if (!unfound.length) return null;
  round.hintsLeft -= 1;
  round.score = Math.max(0, round.score - 60);
  return unfound[Math.floor(Math.random() * unfound.length)];
}

export function starsFor(round) {
  if (!round.won) return 0;
  let stars = 1;
  if (round.mistakes <= 3) stars += 1;
  if (round.secondsLeft >= 45 && round.hintsLeft >= 2) stars += 1;
  return stars;
}

export function formatClock(seconds) {
  const total = Math.ceil(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}
