// painters.js — every little object the keeper paints, drawn with canvas paths.
// Each painter receives (ctx, item) where item.x/item.y is the object's centre
// in panel coordinates and item.s its scale (1 ≈ 44px tall).

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}
function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}
function tri(ctx, x1, y1, x2, y2, x3, y3) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3); ctx.closePath();
}
function shade(hex, f) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, Math.round(((n >> 16) & 255) * f)));
  const g = Math.min(255, Math.max(0, Math.round(((n >> 8) & 255) * f)));
  const b = Math.min(255, Math.max(0, Math.round((n & 255) * f)));
  return `rgb(${r},${g},${b})`;
}

export const PAINTERS = {
  lantern(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = 'rgba(40,26,14,.85)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - 30 * s); ctx.lineTo(it.x, it.y - 16 * s); ctx.stroke();
    const glow = ctx.createRadialGradient(it.x, it.y, 2, it.x, it.y, 34 * s);
    glow.addColorStop(0, 'rgba(255,214,140,.85)');
    glow.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = glow; circle(ctx, it.x, it.y, 34 * s); ctx.fill();
    ctx.fillStyle = it.c; rr(ctx, it.x - 13 * s, it.y - 17 * s, 26 * s, 34 * s, 11 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,200,.92)'; rr(ctx, it.x - 7 * s, it.y - 11 * s, 14 * s, 22 * s, 7 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(90,40,10,.55)'; ctx.lineWidth = 1.4 * s;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath(); ctx.moveTo(it.x + dx * s, it.y - 16 * s); ctx.lineTo(it.x + dx * s, it.y + 16 * s); ctx.stroke();
    }
    ctx.fillStyle = '#5a3a16';
    rr(ctx, it.x - 9 * s, it.y - 21 * s, 18 * s, 6 * s, 3 * s); ctx.fill();
    rr(ctx, it.x - 9 * s, it.y + 15 * s, 18 * s, 6 * s, 3 * s); ctx.fill();
    ctx.strokeStyle = it.c2 || '#ffd98a'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 21 * s); ctx.lineTo(it.x, it.y + 30 * s); ctx.stroke();
  },

  crate(ctx, it) {
    const s = it.s, w = 46 * s, h = 40 * s;
    ctx.fillStyle = it.c; rr(ctx, it.x - w / 2, it.y - h / 2, w, h, 3 * s); ctx.fill();
    ctx.strokeStyle = shade(it.c, .62); ctx.lineWidth = 3 * s;
    ctx.strokeRect(it.x - w / 2 + 2 * s, it.y - h / 2 + 2 * s, w - 4 * s, h - 4 * s);
    ctx.beginPath();
    ctx.moveTo(it.x - w / 2, it.y - h / 2); ctx.lineTo(it.x + w / 2, it.y + h / 2);
    ctx.moveTo(it.x + w / 2, it.y - h / 2); ctx.lineTo(it.x - w / 2, it.y + h / 2);
    ctx.stroke();
    ctx.fillStyle = shade(it.c, 1.25); ctx.fillRect(it.x - w / 2, it.y - h / 2, w, 5 * s);
  },

  barrel(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 16 * s, it.y - 22 * s);
    ctx.quadraticCurveTo(it.x - 23 * s, it.y, it.x - 16 * s, it.y + 22 * s);
    ctx.lineTo(it.x + 16 * s, it.y + 22 * s);
    ctx.quadraticCurveTo(it.x + 23 * s, it.y, it.x + 16 * s, it.y - 22 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(it.c, 1.3);
    ctx.beginPath(); ctx.ellipse(it.x, it.y - 22 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#3d3d46'; ctx.lineWidth = 3.4 * s;
    for (const dy of [-13, 0, 13]) {
      ctx.beginPath(); ctx.moveTo(it.x - 20 * s, it.y + dy * s);
      ctx.quadraticCurveTo(it.x, it.y + (dy + 4) * s, it.x + 20 * s, it.y + dy * s); ctx.stroke();
    }
  },

  flag(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 26 * s); ctx.lineTo(it.x, it.y - 26 * s); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; circle(ctx, it.x, it.y - 28 * s, 4 * s); ctx.fill();
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x, it.y - 25 * s);
    ctx.quadraticCurveTo(it.x + dir * 20 * s, it.y - 21 * s, it.x + dir * 36 * s, it.y - 14 * s);
    ctx.quadraticCurveTo(it.x + dir * 20 * s, it.y - 9 * s, it.x, it.y - 5 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = it.c2 || '#fff3cf'; circle(ctx, it.x + dir * 13 * s, it.y - 15 * s, 5 * s); ctx.fill();
  },

  bird(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.strokeStyle = it.c; ctx.lineWidth = 3.6 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x - dir * 20 * s, it.y + 4 * s);
    ctx.quadraticCurveTo(it.x - dir * 8 * s, it.y - 10 * s, it.x, it.y);
    ctx.quadraticCurveTo(it.x + dir * 9 * s, it.y - 11 * s, it.x + dir * 21 * s, it.y - 2 * s);
    ctx.stroke();
    ctx.fillStyle = it.c; circle(ctx, it.x + dir * 3 * s, it.y - 1 * s, 3.4 * s); ctx.fill();
  },

  boat(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 40 * s, it.y + 6 * s);
    ctx.lineTo(it.x + 40 * s, it.y + 6 * s);
    ctx.lineTo(it.x + 28 * s, it.y + 24 * s);
    ctx.lineTo(it.x - 28 * s, it.y + 24 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(it.c, 1.35); ctx.fillRect(it.x - 40 * s, it.y + 2 * s, 80 * s, 6 * s);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 4 * s); ctx.lineTo(it.x, it.y - 44 * s); ctx.stroke();
    ctx.fillStyle = it.c2 || '#fff6e0';
    tri(ctx, it.x + dir * 3 * s, it.y - 42 * s, it.x + dir * 3 * s, it.y - 2 * s, it.x + dir * 30 * s, it.y - 2 * s); ctx.fill();
    ctx.fillStyle = shade(it.c2 || '#fff6e0', .82);
    tri(ctx, it.x - dir * 3 * s, it.y - 36 * s, it.x - dir * 3 * s, it.y - 2 * s, it.x - dir * 22 * s, it.y - 2 * s); ctx.fill();
    ctx.fillStyle = '#ff7a8a';
    tri(ctx, it.x, it.y - 46 * s, it.x, it.y - 38 * s, it.x + dir * 13 * s, it.y - 42 * s); ctx.fill();
  },

  buoy(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 13 * s, it.y + 12 * s); ctx.lineTo(it.x - 7 * s, it.y - 12 * s);
    ctx.lineTo(it.x + 7 * s, it.y - 12 * s); ctx.lineTo(it.x + 13 * s, it.y + 12 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(it.x - 10.5 * s, it.y - 4 * s, 21 * s, 8 * s);
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - 12 * s); ctx.lineTo(it.x, it.y - 20 * s); ctx.stroke();
    ctx.fillStyle = it.c2 || '#ffd98a'; circle(ctx, it.x, it.y - 23 * s, 4.6 * s); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2 * s;
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 15 * s, 20 * s, 4.5 * s, 0, 0, Math.PI * 2); ctx.stroke();
  },

  jar(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 9 * s, it.y - 20 * s);
    ctx.quadraticCurveTo(it.x - 20 * s, it.y - 6 * s, it.x - 17 * s, it.y + 12 * s);
    ctx.quadraticCurveTo(it.x - 15 * s, it.y + 23 * s, it.x, it.y + 23 * s);
    ctx.quadraticCurveTo(it.x + 15 * s, it.y + 23 * s, it.x + 17 * s, it.y + 12 * s);
    ctx.quadraticCurveTo(it.x + 20 * s, it.y - 6 * s, it.x + 9 * s, it.y - 20 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = shade(it.c, .7); rr(ctx, it.x - 11 * s, it.y - 26 * s, 22 * s, 8 * s, 3 * s); ctx.fill();
    ctx.strokeStyle = it.c2 || 'rgba(255,243,207,.9)'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(it.x - 15 * s, it.y + 2 * s);
    ctx.quadraticCurveTo(it.x, it.y + 8 * s, it.x + 15 * s, it.y + 2 * s); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)';
    ctx.beginPath(); ctx.ellipse(it.x - 8 * s, it.y - 4 * s, 4 * s, 10 * s, .3, 0, Math.PI * 2); ctx.fill();
  },

  star(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = (i % 2 ? 6 : 15) * s, a = -Math.PI / 2 + i * Math.PI / 5;
      const px = it.x + Math.cos(a) * r, py = it.y + Math.sin(a) * r;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.75)'; circle(ctx, it.x - 3 * s, it.y - 4 * s, 3 * s); ctx.fill();
  },

  pine(ctx, it) {
    const s = it.s;
    ctx.fillStyle = '#5a3a20'; ctx.fillRect(it.x - 4 * s, it.y + 18 * s, 8 * s, 16 * s);
    for (let i = 0; i < 3; i++) {
      const w = (44 - i * 11) * s, top = it.y - 42 * s + i * 20 * s;
      ctx.fillStyle = shade(it.c, .82 + i * .16);
      tri(ctx, it.x - w / 2, top + 30 * s, it.x + w / 2, top + 30 * s, it.x, top); ctx.fill();
    }
    ctx.fillStyle = it.c2 || '#ffd98a'; circle(ctx, it.x, it.y - 45 * s, 4 * s); ctx.fill();
  },

  flower(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = '#3f7d4e'; ctx.lineWidth = 3 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 24 * s);
    ctx.quadraticCurveTo(it.x + 4 * s, it.y + 8 * s, it.x, it.y); ctx.stroke();
    ctx.fillStyle = '#4c995f';
    ctx.beginPath(); ctx.ellipse(it.x - 8 * s, it.y + 14 * s, 9 * s, 4 * s, -.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = it.c;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      ctx.beginPath();
      ctx.ellipse(it.x + Math.cos(a) * 10 * s, it.y - 8 * s + Math.sin(a) * 10 * s, 8 * s, 5.5 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = it.c2 || '#ffcf5e'; circle(ctx, it.x, it.y - 8 * s, 6 * s); ctx.fill();
  },

  frog(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 6 * s, 19 * s, 14 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(it.c, 1.3);
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 12 * s, 11 * s, 8 * s, 0, 0, Math.PI * 2); ctx.fill();
    for (const dx of [-10, 10]) {
      ctx.fillStyle = it.c; circle(ctx, it.x + dx * s, it.y - 8 * s, 7 * s); ctx.fill();
      ctx.fillStyle = '#fff'; circle(ctx, it.x + dx * s, it.y - 9 * s, 4.6 * s); ctx.fill();
      ctx.fillStyle = '#1d2430'; circle(ctx, it.x + dx * s, it.y - 9 * s, 2.4 * s); ctx.fill();
    }
    ctx.strokeStyle = shade(it.c, .6); ctx.lineWidth = 2.2 * s;
    ctx.beginPath(); ctx.arc(it.x, it.y + 2 * s, 9 * s, .25, Math.PI - .25); ctx.stroke();
    ctx.fillStyle = 'rgba(255,150,160,.75)';
    circle(ctx, it.x - 13 * s, it.y + 4 * s, 4 * s); ctx.fill();
    circle(ctx, it.x + 13 * s, it.y + 4 * s, 4 * s); ctx.fill();
  },

  gear(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot || 0);
    for (let i = 0; i < 8; i++) {
      ctx.save(); ctx.rotate(i * Math.PI / 4);
      rr(ctx, -5 * s, -26 * s, 10 * s, 12 * s, 2.5 * s); ctx.fill();
      ctx.restore();
    }
    circle(ctx, 0, 0, 19 * s); ctx.fill();
    ctx.fillStyle = shade(it.c, .68); circle(ctx, 0, 0, 12 * s); ctx.fill();
    ctx.fillStyle = it.c2 || '#2a2138'; circle(ctx, 0, 0, 6 * s); ctx.fill();
    ctx.restore();
  },

  clock(ctx, it) {
    const s = it.s;
    ctx.fillStyle = shade(it.c, .8); circle(ctx, it.x, it.y, 24 * s); ctx.fill();
    ctx.fillStyle = '#fff6e0'; circle(ctx, it.x, it.y, 20 * s); ctx.fill();
    ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 2 * s;
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      ctx.beginPath();
      ctx.moveTo(it.x + Math.cos(a) * 16 * s, it.y + Math.sin(a) * 16 * s);
      ctx.lineTo(it.x + Math.cos(a) * 18.6 * s, it.y + Math.sin(a) * 18.6 * s);
      ctx.stroke();
    }
    const ha = (it.rot || 0) - Math.PI / 2, ma = ha + 2.1;
    ctx.strokeStyle = '#2e2118'; ctx.lineCap = 'round';
    ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x + Math.cos(ha) * 11 * s, it.y + Math.sin(ha) * 11 * s); ctx.stroke();
    ctx.lineWidth = 2.6 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y);
    ctx.lineTo(it.x + Math.cos(ma) * 16 * s, it.y + Math.sin(ma) * 16 * s); ctx.stroke();
    ctx.fillStyle = it.c; circle(ctx, it.x, it.y, 3.4 * s); ctx.fill();
  },

  balloon(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = 'rgba(240,230,210,.8)'; ctx.lineWidth = 1.8 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 22 * s);
    ctx.quadraticCurveTo(it.x + 7 * s, it.y + 36 * s, it.x - 2 * s, it.y + 50 * s); ctx.stroke();
    ctx.fillStyle = it.c;
    ctx.beginPath(); ctx.ellipse(it.x, it.y, 18 * s, 22 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade(it.c, .75);
    tri(ctx, it.x - 4 * s, it.y + 20 * s, it.x + 4 * s, it.y + 20 * s, it.x, it.y + 27 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)';
    ctx.beginPath(); ctx.ellipse(it.x - 7 * s, it.y - 9 * s, 5 * s, 9 * s, .4, 0, Math.PI * 2); ctx.fill();
    if (it.c2) {
      ctx.strokeStyle = it.c2; ctx.lineWidth = 3.4 * s;
      ctx.beginPath(); ctx.moveTo(it.x - 17 * s, it.y + 4 * s);
      ctx.quadraticCurveTo(it.x, it.y + 12 * s, it.x + 17 * s, it.y + 4 * s); ctx.stroke();
    }
  },

  sign(ctx, it) {
    const s = it.s;
    ctx.fillStyle = '#5a3f24'; ctx.fillRect(it.x - 3.4 * s, it.y - 4 * s, 6.8 * s, 34 * s);
    ctx.fillStyle = it.c; rr(ctx, it.x - 27 * s, it.y - 30 * s, 54 * s, 30 * s, 5 * s); ctx.fill();
    ctx.strokeStyle = shade(it.c, .6); ctx.lineWidth = 2.6 * s;
    rr(ctx, it.x - 27 * s, it.y - 30 * s, 54 * s, 30 * s, 5 * s); ctx.stroke();
    ctx.fillStyle = it.c2 || '#fff3cf';
    ctx.font = `700 ${17 * s}px Georgia, serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(it.label || '?', it.x, it.y - 14 * s);
  },

  cat(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.strokeStyle = it.c; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(it.x - dir * 16 * s, it.y + 14 * s);
    ctx.quadraticCurveTo(it.x - dir * 30 * s, it.y + 2 * s, it.x - dir * 26 * s, it.y - 16 * s); ctx.stroke();
    ctx.fillStyle = it.c;
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 8 * s, 19 * s, 15 * s, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, it.x + dir * 12 * s, it.y - 10 * s, 12.5 * s); ctx.fill();
    tri(ctx, it.x + dir * 3 * s, it.y - 19 * s, it.x + dir * 6 * s, it.y - 31 * s, it.x + dir * 12 * s, it.y - 21 * s); ctx.fill();
    tri(ctx, it.x + dir * 14 * s, it.y - 21 * s, it.x + dir * 20 * s, it.y - 31 * s, it.x + dir * 22 * s, it.y - 18 * s); ctx.fill();
    ctx.fillStyle = '#1d2430';
    circle(ctx, it.x + dir * 8 * s, it.y - 11 * s, 2 * s); ctx.fill();
    circle(ctx, it.x + dir * 17 * s, it.y - 11 * s, 2 * s); ctx.fill();
    ctx.fillStyle = '#ff9db0'; circle(ctx, it.x + dir * 12.5 * s, it.y - 6 * s, 2.2 * s); ctx.fill();
    ctx.fillStyle = it.c2 || '#ffcf5e'; circle(ctx, it.x + dir * 11 * s, it.y + 2 * s, 3.4 * s); ctx.fill();
  },

  umbrella(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = '#4a3220'; ctx.lineWidth = 3.4 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y - 8 * s); ctx.lineTo(it.x, it.y + 26 * s);
    ctx.arc(it.x + 6 * s, it.y + 26 * s, 6 * s, Math.PI, 0, true); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 ? (it.c2 || '#fff3cf') : it.c;
      ctx.beginPath();
      ctx.moveTo(it.x, it.y - 26 * s);
      ctx.arc(it.x, it.y - 4 * s, 34 * s, Math.PI + i * Math.PI / 4, Math.PI + (i + 1) * Math.PI / 4);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = 'rgba(60,30,10,.35)'; ctx.lineWidth = 1.6 * s;
    ctx.beginPath(); ctx.arc(it.x, it.y - 4 * s, 34 * s, Math.PI, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffd98a'; circle(ctx, it.x, it.y - 28 * s, 3.6 * s); ctx.fill();
  },

  mushroom(ctx, it) {
    const s = it.s;
    ctx.fillStyle = '#f2e3c4';
    rr(ctx, it.x - 8 * s, it.y - 2 * s, 16 * s, 24 * s, 6 * s); ctx.fill();
    ctx.fillStyle = it.c;
    ctx.beginPath(); ctx.arc(it.x, it.y, 26 * s, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,224,.95)';
    circle(ctx, it.x - 12 * s, it.y - 12 * s, 4.6 * s); ctx.fill();
    circle(ctx, it.x + 6 * s, it.y - 18 * s, 5.6 * s); ctx.fill();
    circle(ctx, it.x + 15 * s, it.y - 7 * s, 3.8 * s); ctx.fill();
  },

  book(ctx, it) {
    const s = it.s;
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot || 0);
    ctx.fillStyle = it.c; rr(ctx, -15 * s, -22 * s, 30 * s, 44 * s, 3 * s); ctx.fill();
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(9 * s, -19 * s, 5 * s, 38 * s);
    ctx.fillStyle = shade(it.c, .68); ctx.fillRect(-15 * s, -22 * s, 6 * s, 44 * s);
    ctx.strokeStyle = it.c2 || '#ffd98a'; ctx.lineWidth = 2.2 * s;
    rr(ctx, -5 * s, -14 * s, 13 * s, 16 * s, 2 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5 * s, 10 * s); ctx.lineTo(8 * s, 10 * s); ctx.stroke();
    ctx.restore();
  },

  bottle(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 5 * s, it.y - 26 * s); ctx.lineTo(it.x + 5 * s, it.y - 26 * s);
    ctx.lineTo(it.x + 5 * s, it.y - 12 * s);
    ctx.quadraticCurveTo(it.x + 15 * s, it.y - 4 * s, it.x + 14 * s, it.y + 20 * s);
    ctx.quadraticCurveTo(it.x + 14 * s, it.y + 25 * s, it.x + 8 * s, it.y + 25 * s);
    ctx.lineTo(it.x - 8 * s, it.y + 25 * s);
    ctx.quadraticCurveTo(it.x - 14 * s, it.y + 25 * s, it.x - 14 * s, it.y + 20 * s);
    ctx.quadraticCurveTo(it.x - 15 * s, it.y - 4 * s, it.x - 5 * s, it.y - 12 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#c9a15e'; rr(ctx, it.x - 5.5 * s, it.y - 31 * s, 11 * s, 7 * s, 2 * s); ctx.fill();
    ctx.fillStyle = it.c2 || '#fff3cf'; rr(ctx, it.x - 10 * s, it.y + 2 * s, 20 * s, 14 * s, 2 * s); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.45)'; ctx.fillRect(it.x - 10 * s, it.y - 8 * s, 4 * s, 28 * s);
  },

  koi(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.save(); ctx.translate(it.x, it.y); ctx.scale(dir, 1); ctx.rotate(it.rot || 0);
    ctx.fillStyle = shade(it.c, .85);
    tri(ctx, -16 * s, 0, -30 * s, -11 * s, -30 * s, 11 * s); ctx.fill();
    ctx.fillStyle = it.c;
    ctx.beginPath(); ctx.ellipse(0, 0, 22 * s, 10.5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = it.c2 || '#fff6e0';
    ctx.beginPath(); ctx.ellipse(-4 * s, -2 * s, 9 * s, 6 * s, .3, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9 * s, 3 * s, 6 * s, 4.4 * s, -.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1d2430'; circle(ctx, 15 * s, -3 * s, 2.4 * s); ctx.fill();
    ctx.restore();
  },

  lotus(ctx, it) {
    const s = it.s;
    ctx.fillStyle = '#3f8f5f';
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 12 * s, 26 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = shade('#3f8f5f', 1.25);
    ctx.beginPath(); ctx.ellipse(it.x - 6 * s, it.y + 10 * s, 17 * s, 6 * s, -.15, 0, Math.PI * 2); ctx.fill();
    for (const [dx, dy, rot] of [[-14, 2, -.7], [14, 2, .7], [-7, -4, -.35], [7, -4, .35], [0, -8, 0]]) {
      ctx.save(); ctx.translate(it.x + dx * s, it.y + dy * s); ctx.rotate(rot);
      ctx.fillStyle = it.c;
      ctx.beginPath(); ctx.ellipse(0, -8 * s, 7 * s, 13 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = it.c2 || '#ffcf5e'; circle(ctx, it.x, it.y - 4 * s, 5 * s); ctx.fill();
  },

  telescope(ctx, it) {
    const s = it.s, dir = it.flip ? -1 : 1;
    ctx.strokeStyle = '#4a3a28'; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(it.x, it.y + 2 * s); ctx.lineTo(it.x - 18 * s, it.y + 30 * s);
    ctx.moveTo(it.x, it.y + 2 * s); ctx.lineTo(it.x + 18 * s, it.y + 30 * s);
    ctx.moveTo(it.x, it.y + 2 * s); ctx.lineTo(it.x, it.y + 30 * s);
    ctx.stroke();
    ctx.save(); ctx.translate(it.x, it.y - 8 * s); ctx.rotate(dir * -.62);
    ctx.fillStyle = it.c; rr(ctx, -34 * s, -9 * s, 68 * s, 18 * s, 8 * s); ctx.fill();
    ctx.fillStyle = shade(it.c, 1.35); rr(ctx, 22 * s, -11 * s, 14 * s, 22 * s, 5 * s); ctx.fill();
    ctx.fillStyle = it.c2 || '#bfe8ff'; circle(ctx, 34 * s, 0, 7 * s); ctx.fill();
    ctx.fillStyle = shade(it.c, .7); rr(ctx, -40 * s, -6 * s, 9 * s, 12 * s, 3 * s); ctx.fill();
    ctx.restore();
  },

  lamp(ctx, it) {
    const s = it.s;
    const glow = ctx.createRadialGradient(it.x, it.y - 14 * s, 2, it.x, it.y - 14 * s, 40 * s);
    glow.addColorStop(0, 'rgba(255,220,150,.8)'); glow.addColorStop(1, 'rgba(255,180,80,0)');
    ctx.fillStyle = glow; circle(ctx, it.x, it.y - 14 * s, 40 * s); ctx.fill();
    ctx.strokeStyle = '#3d2c1c'; ctx.lineWidth = 4 * s;
    ctx.beginPath(); ctx.moveTo(it.x, it.y + 28 * s); ctx.lineTo(it.x, it.y - 6 * s); ctx.stroke();
    ctx.fillStyle = '#3d2c1c';
    ctx.beginPath(); ctx.ellipse(it.x, it.y + 29 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 20 * s, it.y - 2 * s); ctx.lineTo(it.x - 11 * s, it.y - 27 * s);
    ctx.lineTo(it.x + 11 * s, it.y - 27 * s); ctx.lineTo(it.x + 20 * s, it.y - 2 * s);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,200,.95)';
    ctx.beginPath(); ctx.ellipse(it.x, it.y - 3 * s, 17 * s, 4.6 * s, 0, 0, Math.PI * 2); ctx.fill();
  },

  wheel(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = it.c; ctx.lineWidth = 4.4 * s;
    circle(ctx, it.x, it.y, 26 * s); ctx.stroke();
    ctx.lineWidth = 3 * s;
    for (let i = 0; i < 6; i++) {
      const a = (it.rot || 0) + i * Math.PI / 3;
      ctx.beginPath(); ctx.moveTo(it.x, it.y);
      ctx.lineTo(it.x + Math.cos(a) * 26 * s, it.y + Math.sin(a) * 26 * s); ctx.stroke();
      ctx.fillStyle = it.c2 || '#ffd98a';
      circle(ctx, it.x + Math.cos(a) * 26 * s, it.y + Math.sin(a) * 26 * s, 4.4 * s); ctx.fill();
    }
    ctx.fillStyle = shade(it.c, .75); circle(ctx, it.x, it.y, 6.5 * s); ctx.fill();
  },

  gift(ctx, it) {
    const s = it.s;
    ctx.fillStyle = it.c; rr(ctx, it.x - 20 * s, it.y - 8 * s, 40 * s, 30 * s, 3 * s); ctx.fill();
    ctx.fillStyle = shade(it.c, 1.22); rr(ctx, it.x - 23 * s, it.y - 18 * s, 46 * s, 13 * s, 3 * s); ctx.fill();
    ctx.fillStyle = it.c2 || '#ffd98a';
    ctx.fillRect(it.x - 4.5 * s, it.y - 18 * s, 9 * s, 40 * s);
    ctx.strokeStyle = it.c2 || '#ffd98a'; ctx.lineWidth = 3.6 * s;
    ctx.beginPath(); ctx.ellipse(it.x - 9 * s, it.y - 24 * s, 9 * s, 6 * s, -.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(it.x + 9 * s, it.y - 24 * s, 9 * s, 6 * s, .6, 0, Math.PI * 2); ctx.stroke();
  },

  cup(ctx, it) {
    const s = it.s;
    ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.lineWidth = 2.4 * s; ctx.lineCap = 'round';
    for (const dx of [-7, 5]) {
      ctx.beginPath(); ctx.moveTo(it.x + dx * s, it.y - 22 * s);
      ctx.quadraticCurveTo(it.x + (dx + 5) * s, it.y - 30 * s, it.x + dx * s, it.y - 38 * s); ctx.stroke();
    }
    ctx.fillStyle = it.c;
    ctx.beginPath();
    ctx.moveTo(it.x - 18 * s, it.y - 14 * s); ctx.lineTo(it.x + 18 * s, it.y - 14 * s);
    ctx.quadraticCurveTo(it.x + 16 * s, it.y + 16 * s, it.x, it.y + 17 * s);
    ctx.quadraticCurveTo(it.x - 16 * s, it.y + 16 * s, it.x - 18 * s, it.y - 14 * s);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = it.c; ctx.lineWidth = 4.4 * s;
    ctx.beginPath(); ctx.arc(it.x + 21 * s, it.y, 9 * s, -1.2, 1.2); ctx.stroke();
    ctx.fillStyle = '#6b4226';
    ctx.beginPath(); ctx.ellipse(it.x, it.y - 14 * s, 17 * s, 4.4 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = it.c2 || '#fff3cf'; circle(ctx, it.x, it.y + 2 * s, 5.4 * s); ctx.fill();
  },

  key(ctx, it) {
    const s = it.s;
    ctx.save(); ctx.translate(it.x, it.y); ctx.rotate(it.rot || -.5);
    ctx.strokeStyle = it.c; ctx.lineWidth = 5.4 * s;
    circle(ctx, -16 * s, 0, 11 * s); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-6 * s, 0); ctx.lineTo(26 * s, 0); ctx.stroke();
    ctx.lineWidth = 4.6 * s;
    ctx.beginPath();
    ctx.moveTo(17 * s, 0); ctx.lineTo(17 * s, 11 * s);
    ctx.moveTo(26 * s, 0); ctx.lineTo(26 * s, 14 * s);
    ctx.stroke();
    ctx.fillStyle = it.c2 || '#ff7a8a'; circle(ctx, -16 * s, 0, 4.4 * s); ctx.fill();
    ctx.restore();
  },
};

export function drawItem(ctx, item) {
  const painter = PAINTERS[item.k];
  if (painter) painter(ctx, item);
}
