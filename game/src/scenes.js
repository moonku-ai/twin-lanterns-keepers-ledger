// scenes.js — the six pictures in the keeper's ledger.
// Each scene paints a backdrop, then a list of objects. Objects flagged
// `m: true` may be mutated in the twin picture to become a difference.

export const PANEL = 560;

function sky(ctx, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, PANEL);
  for (const [at, color] of stops) g.addColorStop(at, color);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, PANEL, PANEL);
}
function disc(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
}
function glowDisc(ctx, x, y, r, core, halo) {
  const g = ctx.createRadialGradient(x, y, 2, x, y, r * 2.6);
  g.addColorStop(0, halo); g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r * 2.6, 0, Math.PI * 2); ctx.fill();
  disc(ctx, x, y, r, core);
}
function hills(ctx, base, amp, color, seed) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, PANEL);
  for (let x = 0; x <= PANEL; x += 14) {
    const y = base + Math.sin(x / 71 + seed) * amp + Math.sin(x / 29 + seed * 2) * amp * .35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(PANEL, PANEL);
  ctx.closePath(); ctx.fill();
}
function stars(ctx, count, seed) {
  let s = seed;
  const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < count; i++) {
    const x = rnd() * PANEL, y = rnd() * PANEL * .62, r = .8 + rnd() * 1.9;
    ctx.fillStyle = `rgba(255,246,220,${.35 + rnd() * .6})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}
function waves(ctx, top, color) {
  ctx.strokeStyle = color; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let row = 0; row < 7; row++) {
    const y = top + row * 34;
    for (let x = 18 + (row % 2) * 34; x < PANEL - 30; x += 92) {
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 16, y - 8, x + 32, y);
      ctx.quadraticCurveTo(x + 48, y + 8, x + 64, y);
      ctx.stroke();
    }
  }
}
function planks(ctx, top, base, line) {
  ctx.fillStyle = base; ctx.fillRect(0, top, PANEL, PANEL - top);
  ctx.strokeStyle = line; ctx.lineWidth = 3;
  for (let x = 0; x <= PANEL; x += 56) {
    ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x - 14, PANEL); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(0, top); ctx.lineTo(PANEL, top); ctx.stroke();
}
function bunting(ctx, y, sag, colors) {
  ctx.strokeStyle = 'rgba(30,20,40,.75)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(-6, y);
  ctx.quadraticCurveTo(PANEL / 2, y + sag * 2, PANEL + 6, y);
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const t = (i + .5) / 13;
    const x = t * PANEL;
    const yy = y + sag * 2 * 2 * t * (1 - t) * 2 - sag * .0 + Math.sin(t * Math.PI) * sag * .55;
    ctx.fillStyle = colors[i % colors.length];
    ctx.beginPath();
    ctx.moveTo(x - 15, yy); ctx.lineTo(x + 15, yy); ctx.lineTo(x, yy + 30);
    ctx.closePath(); ctx.fill();
  }
}
function stall(ctx, x, y, w, awning, body) {
  ctx.fillStyle = body; ctx.fillRect(x, y, w, 128);
  ctx.fillStyle = 'rgba(0,0,0,.22)'; ctx.fillRect(x, y + 96, w, 32);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 ? '#fff3cf' : awning;
    ctx.beginPath();
    ctx.moveTo(x - 12 + i * (w + 24) / 6, y - 34);
    ctx.lineTo(x - 12 + (i + 1) * (w + 24) / 6, y - 34);
    ctx.lineTo(x - 6 + (i + 1) * (w + 24) / 6, y + 4);
    ctx.lineTo(x - 6 + i * (w + 24) / 6, y + 4);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = 'rgba(40,24,12,.8)'; ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 128); ctx.lineTo(x + 4, y - 30);
  ctx.moveTo(x + w - 4, y + 128); ctx.lineTo(x + w - 4, y - 30);
  ctx.stroke();
}

const BACKDROPS = {
  harbor(ctx) {
    sky(ctx, [[0, '#2c3e70'], [.42, '#7a5a8c'], [.62, '#e8906a'], [.72, '#f7c873']]);
    glowDisc(ctx, 408, 330, 44, '#fff0c0', 'rgba(255,205,110,.75)');
    hills(ctx, 372, 16, '#4a4470', 3);
    const sea = ctx.createLinearGradient(0, 386, 0, PANEL);
    sea.addColorStop(0, '#e8a56b'); sea.addColorStop(.25, '#5d7fa8'); sea.addColorStop(1, '#2e4a73');
    ctx.fillStyle = sea; ctx.fillRect(0, 386, PANEL, PANEL - 386);
    ctx.fillStyle = 'rgba(255,224,150,.5)';
    for (let i = 0; i < 9; i++) ctx.fillRect(378 + (i % 3) * 16 - i * 3, 398 + i * 17, 62 - i * 4, 5);
    waves(ctx, 420, 'rgba(230,242,255,.4)');
    // lighthouse rock
    ctx.fillStyle = '#3a3358';
    ctx.beginPath();
    ctx.moveTo(28, 470); ctx.lineTo(66, 392); ctx.lineTo(118, 392); ctx.lineTo(152, 470);
    ctx.closePath(); ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? '#e4574f' : '#fff3e0';
      ctx.fillRect(76 + i * 2, 268 + i * 32, 40 - i * 4, 32);
    }
    ctx.fillStyle = '#33284d'; ctx.fillRect(70, 246, 52, 14);
    glowDisc(ctx, 96, 232, 13, '#fff6cf', 'rgba(255,220,140,.9)');
    ctx.fillStyle = '#33284d';
    ctx.beginPath(); ctx.moveTo(66, 246); ctx.lineTo(96, 208); ctx.lineTo(126, 246); ctx.closePath(); ctx.fill();
    planks(ctx, 486, '#6e4f30', 'rgba(46,30,16,.65)');
  },

  market(ctx) {
    sky(ctx, [[0, '#191233'], [.55, '#34245c'], [1, '#59386b']]);
    stars(ctx, 90, 777);
    glowDisc(ctx, 492, 74, 30, '#f7ecd2', 'rgba(240,225,190,.5)');
    disc(ctx, 478, 64, 26, '#241a45');
    hills(ctx, 300, 22, '#2c1e4a', 8);
    ctx.fillStyle = '#241740'; ctx.fillRect(0, 452, PANEL, PANEL - 452);
    ctx.fillStyle = 'rgba(255,190,100,.14)';
    ctx.beginPath(); ctx.ellipse(280, 512, 270, 42, 0, 0, Math.PI * 2); ctx.fill();
    stall(ctx, 36, 330, 196, '#c94f6d', '#4a2c50');
    stall(ctx, 328, 330, 196, '#2f8f83', '#3c2a52');
    bunting(ctx, 96, 44, ['#ffb84d', '#ff7a8a', '#57c8b4', '#fff3cf']);
    bunting(ctx, 168, 38, ['#57c8b4', '#fff3cf', '#ffb84d', '#c94f6d']);
  },

  observatory(ctx) {
    sky(ctx, [[0, '#0d1533'], [.6, '#1d2c5c'], [1, '#33507e']]);
    stars(ctx, 170, 4242);
    glowDisc(ctx, 96, 92, 34, '#f7ecd2', 'rgba(240,225,190,.55)');
    disc(ctx, 82, 80, 30, '#16224c');
    hills(ctx, 356, 30, '#22355c', 5);
    hills(ctx, 438, 24, '#16263f', 11);
    // dome
    ctx.fillStyle = '#8fa3c4';
    ctx.beginPath(); ctx.arc(404, 330, 86, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6d82a8'; ctx.fillRect(318, 330, 172, 96);
    ctx.fillStyle = '#101c38'; ctx.fillRect(392, 244, 26, 86);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(348, 356, 26, 34); ctx.fillRect(438, 356, 26, 34);
    ctx.strokeStyle = '#101c38'; ctx.lineWidth = 3;
    ctx.strokeRect(348, 356, 26, 34); ctx.strokeRect(438, 356, 26, 34);
    ctx.fillStyle = '#0f1c33'; ctx.fillRect(0, 500, PANEL, 60);
  },

  garden(ctx) {
    sky(ctx, [[0, '#9fc7c9'], [.5, '#cfe3cf'], [1, '#e9efd2']]);
    glowDisc(ctx, 84, 78, 36, '#fff6cf', 'rgba(255,240,180,.7)');
    hills(ctx, 238, 26, '#7fae7d', 6);
    hills(ctx, 316, 20, '#5d9368', 13);
    const pond = ctx.createLinearGradient(0, 368, 0, PANEL);
    pond.addColorStop(0, '#7fc4bd'); pond.addColorStop(1, '#3d7f8c');
    ctx.fillStyle = pond;
    ctx.beginPath(); ctx.ellipse(280, 478, 300, 104, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3;
    for (const [x, y, r] of [[150, 452, 34], [420, 500, 44], [300, 428, 26]]) {
      ctx.beginPath(); ctx.ellipse(x, y, r, r * .3, 0, 0, Math.PI * 2); ctx.stroke();
    }
    // arched bridge
    ctx.strokeStyle = '#a63d40'; ctx.lineWidth = 17;
    ctx.beginPath(); ctx.arc(280, 452, 150, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    ctx.strokeStyle = '#c95558'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(280, 438, 150, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke();
    for (let i = 0; i < 7; i++) {
      const a = Math.PI * (1.16 + i * .113);
      const x = 280 + Math.cos(a) * 150, y = 452 + Math.sin(a) * 150;
      ctx.strokeStyle = '#8c3236'; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y - 24); ctx.stroke();
      disc(ctx, x, y - 27, 5, '#ffd98a');
    }
  },

  workshop(ctx) {
    sky(ctx, [[0, '#3a2a3f'], [1, '#241a2e']]);
    ctx.fillStyle = '#4a3550'; ctx.fillRect(0, 0, PANEL, 452);
    ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
    for (let y = 56; y < 452; y += 56) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PANEL, y); ctx.stroke();
    }
    // round window
    disc(ctx, 452, 112, 62, '#2a1e38');
    disc(ctx, 452, 112, 54, '#1d2c5c');
    stars(ctx, 26, 99);
    glowDisc(ctx, 476, 88, 15, '#f7ecd2', 'rgba(240,225,190,.5)');
    ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(452, 112, 58, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(452, 54); ctx.lineTo(452, 170);
    ctx.moveTo(394, 112); ctx.lineTo(510, 112);
    ctx.stroke();
    // shelves
    for (const y of [196, 300, 404]) {
      ctx.fillStyle = '#6e4f30'; ctx.fillRect(24, y, 360, 13);
      ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.fillRect(24, y + 13, 360, 6);
    }
    planks(ctx, 472, '#543d28', 'rgba(30,18,10,.7)');
    ctx.fillStyle = '#6e4f30'; ctx.fillRect(392, 404, 150, 16);
    ctx.fillRect(404, 420, 14, 58); ctx.fillRect(516, 420, 14, 58);
  },

  festival(ctx) {
    sky(ctx, [[0, '#f2a65a'], [.45, '#e97b6a'], [.75, '#8c4a72'], [1, '#4a2c5c']]);
    glowDisc(ctx, 280, 356, 52, '#ffe9b8', 'rgba(255,200,110,.8)');
    hills(ctx, 392, 18, '#5c3560', 4);
    ctx.fillStyle = '#3c2449'; ctx.fillRect(0, 452, PANEL, PANEL - 452);
    // ferris wheel silhouette
    ctx.strokeStyle = 'rgba(38,20,54,.9)'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(118, 238, 128, 0, Math.PI * 2); ctx.stroke();
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4 + .2;
      ctx.beginPath(); ctx.moveTo(118, 238);
      ctx.lineTo(118 + Math.cos(a) * 128, 238 + Math.sin(a) * 128); ctx.stroke();
      disc(ctx, 118 + Math.cos(a) * 128, 238 + Math.sin(a) * 128, 13, '#ffb84d');
      disc(ctx, 118 + Math.cos(a) * 128, 238 + Math.sin(a) * 128, 7, '#ff7a8a');
    }
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(118, 238); ctx.lineTo(66, 452);
    ctx.moveTo(118, 238); ctx.lineTo(170, 452);
    ctx.stroke();
    stall(ctx, 330, 344, 196, '#7a4a9e', '#43264f');
    bunting(ctx, 70, 40, ['#ffd98a', '#ff7a8a', '#57c8b4', '#fff3cf']);
    bunting(ctx, 142, 34, ['#ff7a8a', '#fff3cf', '#ffb84d', '#57c8b4']);
  },
};

// m:true objects can carry a difference. Every scene offers 12 candidates;
// the game picks 7 per shuffle, so replays never hide the same seven lies.
export const SCENES = [
  {
    name: 'Harbor at Dawn', sub: 'the fleet comes home',
    backdrop: 'harbor',
    items: [
      { k: 'boat', x: 238, y: 414, s: 1.15, c: '#b84a4a', c2: '#fff3cf', m: true },
      { k: 'boat', x: 452, y: 448, s: .8, c: '#2f7d8c', c2: '#ffe1a1', flip: true, m: true },
      { k: 'buoy', x: 330, y: 486, s: .95, c: '#e4574f', m: true },
      { k: 'buoy', x: 168, y: 500, s: .75, c: '#2f8f83', c2: '#ff7a8a', m: true },
      { k: 'bird', x: 210, y: 120, s: 1, c: '#2e2a4a', m: true },
      { k: 'bird', x: 308, y: 84, s: .8, c: '#2e2a4a', flip: true },
      { k: 'bird', x: 452, y: 150, s: .9, c: '#453a63', m: true },
      { k: 'flag', x: 512, y: 470, s: 1.05, c: '#c94f6d', m: true },
      { k: 'crate', x: 88, y: 524, s: 1, c: '#a97c50', m: true },
      { k: 'crate', x: 150, y: 532, s: .8, c: '#8c6540' },
      { k: 'barrel', x: 238, y: 522, s: .95, c: '#7a5230', m: true },
      { k: 'lantern', x: 330, y: 516, s: .95, c: '#e07b2a', m: true },
      { k: 'jar', x: 408, y: 526, s: .85, c: '#2f8f83', m: true },
      { k: 'cat', x: 472, y: 526, s: .9, c: '#3a3358', m: true },
      { k: 'sign', x: 96, y: 452, s: .8, c: '#5d7fa8', label: 'PIER 9' },
    ],
  },
  {
    name: 'The Night Market', sub: 'lanterns over the stalls',
    backdrop: 'market',
    items: [
      { k: 'lantern', x: 84, y: 210, s: 1.05, c: '#e4574f', m: true },
      { k: 'lantern', x: 196, y: 238, s: .9, c: '#ffb84d', m: true },
      { k: 'lantern', x: 300, y: 204, s: 1.1, c: '#57c8b4', m: true },
      { k: 'lantern', x: 404, y: 240, s: .9, c: '#c94f6d', m: true },
      { k: 'lantern', x: 502, y: 206, s: 1, c: '#7a6fd0', m: true },
      { k: 'jar', x: 84, y: 404, s: .95, c: '#c96f4a', m: true },
      { k: 'jar', x: 150, y: 412, s: .8, c: '#2f8f83' },
      { k: 'jar', x: 392, y: 406, s: .95, c: '#7a6fd0', m: true },
      { k: 'jar', x: 462, y: 414, s: .8, c: '#e0a32a' },
      { k: 'sign', x: 134, y: 300, s: .95, c: '#8c3a54', label: 'TEA', m: true },
      { k: 'sign', x: 426, y: 300, s: .95, c: '#256b62', label: 'SILK', m: true },
      { k: 'cat', x: 280, y: 496, s: 1.05, c: '#241a38', m: true },
      { k: 'crate', x: 76, y: 506, s: .95, c: '#a97c50', m: true },
      { k: 'barrel', x: 492, y: 504, s: .95, c: '#7a5230', m: true },
      { k: 'cup', x: 210, y: 398, s: .9, c: '#e4574f', m: true },
      { k: 'gift', x: 350, y: 508, s: .9, c: '#2f8f83', m: true },
    ],
  },
  {
    name: 'Observatory Hill', sub: 'counting other people\u2019s stars',
    backdrop: 'observatory',
    items: [
      { k: 'telescope', x: 168, y: 452, s: 1.25, c: '#b8862f', m: true },
      { k: 'pine', x: 56, y: 452, s: 1.2, c: '#2c5c46', m: true },
      { k: 'pine', x: 268, y: 470, s: .95, c: '#35704f', m: true },
      { k: 'pine', x: 516, y: 466, s: 1.05, c: '#2c5c46', m: true },
      { k: 'star', x: 238, y: 96, s: 1.1, c: '#ffd98a', m: true },
      { k: 'star', x: 352, y: 150, s: .85, c: '#fff3cf', m: true },
      { k: 'star', x: 478, y: 196, s: .95, c: '#ffb84d', m: true },
      { k: 'lantern', x: 320, y: 492, s: .95, c: '#e07b2a', m: true },
      { k: 'book', x: 116, y: 520, s: .9, c: '#7a3a54', rot: -.18, m: true },
      { k: 'cup', x: 216, y: 524, s: .85, c: '#2f7d8c', m: true },
      { k: 'cat', x: 452, y: 516, s: .95, c: '#141c30', m: true },
      { k: 'sign', x: 404, y: 300, s: .8, c: '#33507e', label: 'OBS', m: true },
      { k: 'mushroom', x: 70, y: 528, s: .8, c: '#c94f6d', m: true },
      { k: 'bird', x: 300, y: 220, s: .85, c: '#0f1830' },
    ],
  },
  {
    name: 'The Rainy Garden', sub: 'koi under the red bridge',
    backdrop: 'garden',
    items: [
      { k: 'koi', x: 150, y: 478, s: 1.1, c: '#e8713a', rot: .15, m: true },
      { k: 'koi', x: 392, y: 512, s: .95, c: '#e4574f', flip: true, rot: -.1, m: true },
      { k: 'koi', x: 300, y: 452, s: .8, c: '#f2f0e6', c2: '#e8713a', rot: .3, m: true },
      { k: 'lotus', x: 84, y: 442, s: 1, c: '#f2a7bb', m: true },
      { k: 'lotus', x: 478, y: 462, s: 1.1, c: '#e87fa0', m: true },
      { k: 'frog', x: 196, y: 528, s: 1, c: '#5da85f', m: true },
      { k: 'frog', x: 452, y: 530, s: .85, c: '#4c995f', m: true },
      { k: 'umbrella', x: 280, y: 252, s: 1.15, c: '#c94f6d', m: true },
      { k: 'lantern', x: 96, y: 330, s: 1, c: '#e07b2a', m: true },
      { k: 'lantern', x: 468, y: 330, s: 1, c: '#2f8f83', m: true },
      { k: 'flower', x: 56, y: 356, s: .95, c: '#e87fa0', m: true },
      { k: 'flower', x: 512, y: 362, s: .9, c: '#f2c14e', c2: '#c94f6d', m: true },
      { k: 'bird', x: 392, y: 108, s: .95, c: '#3a4a5c', m: true },
      { k: 'mushroom', x: 140, y: 386, s: .85, c: '#c94f6d', m: true },
      { k: 'cat', x: 420, y: 300, s: .85, c: '#4a3a30', flip: true },
    ],
  },
  {
    name: "The Clockmaker's Workshop", sub: 'every hour, kept twice',
    backdrop: 'workshop',
    items: [
      { k: 'clock', x: 92, y: 104, s: 1.25, c: '#b8862f', rot: .6, m: true },
      { k: 'clock', x: 216, y: 92, s: .95, c: '#8c5a2b', rot: 2.4, m: true },
      { k: 'clock', x: 322, y: 118, s: 1.05, c: '#7a3a54', rot: 4.1, m: true },
      { k: 'gear', x: 80, y: 258, s: 1.05, c: '#c9a15e', rot: .3, m: true },
      { k: 'gear', x: 168, y: 266, s: .8, c: '#9a8fa8', rot: 1.1, m: true },
      { k: 'gear', x: 262, y: 256, s: 1.15, c: '#b8862f', rot: .7, m: true },
      { k: 'book', x: 76, y: 362, s: .95, c: '#2f7d8c', m: true },
      { k: 'book', x: 126, y: 364, s: .9, c: '#c94f6d', rot: .06 },
      { k: 'book', x: 176, y: 360, s: 1, c: '#3f7d4e', rot: -.05, m: true },
      { k: 'bottle', x: 258, y: 364, s: .95, c: '#57c8b4', m: true },
      { k: 'bottle', x: 322, y: 368, s: .85, c: '#e0a32a', m: true },
      { k: 'lamp', x: 468, y: 352, s: 1.2, c: '#e07b2a', m: true },
      { k: 'key', x: 96, y: 508, s: 1.05, c: '#c9a15e', m: true },
      { k: 'cup', x: 208, y: 512, s: .9, c: '#7a6fd0', m: true },
      { k: 'cat', x: 322, y: 514, s: .95, c: '#2a1e38', m: true },
      { k: 'jar', x: 452, y: 512, s: .9, c: '#8c5a2b', m: true },
    ],
  },
  {
    name: 'Festival Square', sub: 'the last night of summer',
    backdrop: 'festival',
    items: [
      { k: 'balloon', x: 300, y: 210, s: 1.1, c: '#e4574f', c2: '#ffd98a', m: true },
      { k: 'balloon', x: 372, y: 168, s: .95, c: '#57c8b4', m: true },
      { k: 'balloon', x: 262, y: 292, s: .9, c: '#f2c14e', c2: '#c94f6d', m: true },
      { k: 'lantern', x: 356, y: 300, s: .95, c: '#ffb84d', m: true },
      { k: 'lantern', x: 500, y: 300, s: .95, c: '#ff7a8a', m: true },
      { k: 'sign', x: 428, y: 318, s: .9, c: '#5c3560', label: 'FAIR', m: true },
      { k: 'gift', x: 372, y: 420, s: .95, c: '#c94f6d', m: true },
      { k: 'gift', x: 478, y: 424, s: .85, c: '#2f8f83', m: true },
      { k: 'wheel', x: 428, y: 512, s: .95, c: '#ffb84d', rot: .4, m: true },
      { k: 'cat', x: 238, y: 512, s: 1, c: '#241430', m: true },
      { k: 'crate', x: 120, y: 512, s: .95, c: '#a97c50', m: true },
      { k: 'jar', x: 316, y: 516, s: .9, c: '#7a6fd0', m: true },
      { k: 'bird', x: 452, y: 96, s: .9, c: '#2e1a3c', m: true },
      { k: 'star', x: 520, y: 180, s: .9, c: '#ffd98a', m: true },
      { k: 'cup', x: 190, y: 428, s: .85, c: '#e4574f' },
    ],
  },
];

export function paintBackdrop(ctx, scene) {
  BACKDROPS[scene.backdrop](ctx);
}
