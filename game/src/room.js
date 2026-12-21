// The workshop itself: every wall, book, gear and moonbeam of the
// Clockmaker's Vault is drawn with canvas paths — no image files.

import { DIAL_SYMBOLS, CLOCK_TIME } from './puzzles.js';

export const W = 1280;
export const H = 720;
export const FLOOR_Y = 556;
export const BAR_Y = 656; // inventory bar starts here

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

export function circle(ctx, x, y, r) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
}

function grad(ctx, x0, y0, x1, y1, stops) {
  const g = ctx.createLinearGradient(x0, y0, x1, y1);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// Small deterministic pseudo-random from a seed, for book spines and stars.
function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// ---- shared glyphs -------------------------------------------------------

export function drawSymbol(ctx, symbol, x, y, r, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'sun') {
    circle(ctx, x, y, r * 0.45);
    ctx.fill();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      ctx.lineTo(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95);
      ctx.stroke();
    }
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, r * 0.8, Math.PI * 0.35, Math.PI * 1.65);
    ctx.arc(x + r * 0.45, y, r * 0.62, Math.PI * 1.5, Math.PI * 0.5, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rad = i % 2 === 0 ? r * 0.9 : r * 0.4;
      const px = x + Math.cos(a) * rad;
      const py = y + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fill();
  } else { // comet
    circle(ctx, x + r * 0.35, y - r * 0.35, r * 0.34);
    ctx.fill();
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + r * 0.2, y - r * 0.2 + i * r * 0.22);
      ctx.lineTo(x - r * 0.85, y + r * 0.75 + i * r * 0.18);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawGear(ctx, x, y, r, teeth, rotation, fill, stroke) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  const inner = r * 0.78;
  for (let i = 0; i < teeth; i++) {
    const a = (i / teeth) * Math.PI * 2;
    const step = (Math.PI * 2) / teeth;
    const pts = [
      [inner, a], [r, a + step * 0.18], [r, a + step * 0.42], [inner, a + step * 0.6],
    ];
    for (const [rad, ang] of pts) {
      const px = Math.cos(ang) * rad;
      const py = Math.sin(ang) * rad;
      if (i === 0 && rad === inner && ang === a) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
  circle(ctx, 0, 0, r * 0.34);
  ctx.fillStyle = '#241a10';
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawItemIcon(ctx, item, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  if (item === 'brassKey') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = s * 0.14;
    ctx.lineCap = 'round';
    circle(ctx, -s * 0.32, 0, s * 0.3);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-s * 0.05, 0);
    ctx.lineTo(s * 0.62, 0);
    ctx.moveTo(s * 0.42, 0);
    ctx.lineTo(s * 0.42, s * 0.3);
    ctx.moveTo(s * 0.62, 0);
    ctx.lineTo(s * 0.62, s * 0.38);
    ctx.stroke();
  } else if (item === 'tornNote') {
    ctx.fillStyle = '#e9dcbc';
    ctx.beginPath();
    ctx.moveTo(-s * 0.5, -s * 0.62);
    ctx.lineTo(s * 0.34, -s * 0.62);
    ctx.lineTo(s * 0.52, -s * 0.3);
    ctx.lineTo(s * 0.52, s * 0.62);
    ctx.lineTo(-s * 0.5, s * 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#8a7648';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.strokeStyle = '#5d4c2c';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-s * 0.34, -s * 0.34 + i * s * 0.24);
      ctx.lineTo(s * 0.36 - (i === 3 ? s * 0.3 : 0), -s * 0.34 + i * s * 0.24);
      ctx.stroke();
    }
  } else if (item === 'crank') {
    ctx.strokeStyle = '#c9ccd6';
    ctx.lineWidth = s * 0.15;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(-s * 0.55, s * 0.45);
    ctx.lineTo(-s * 0.05, s * 0.45);
    ctx.lineTo(-s * 0.05, -s * 0.2);
    ctx.lineTo(s * 0.45, -s * 0.2);
    ctx.stroke();
    ctx.strokeStyle = '#8a5a33';
    ctx.lineWidth = s * 0.24;
    ctx.beginPath();
    ctx.moveTo(s * 0.45, -s * 0.2);
    ctx.lineTo(s * 0.45, s * 0.42);
    ctx.stroke();
    ctx.strokeStyle = '#c9ccd6';
    ctx.lineWidth = s * 0.1;
    ctx.strokeRect(-s * 0.72, s * 0.3, s * 0.3, s * 0.3);
  } else if (item === 'gear') {
    drawGear(ctx, 0, 0, s * 0.72, 12, 0.3, '#d9a441', '#7c5514');
  }
  ctx.restore();
}

// ---- the room ------------------------------------------------------------

function drawWalls(ctx) {
  // back wall, deep teal plaster with a wainscot line
  ctx.fillStyle = grad(ctx, 0, 0, 0, FLOOR_Y, [[0, '#1d2f3a'], [0.7, '#27404c'], [1, '#1a2c36']]);
  ctx.fillRect(0, 0, W, FLOOR_Y);
  // faint damask diamonds
  ctx.fillStyle = 'rgba(255,235,190,0.045)';
  for (let row = 0; row < 7; row++) {
    for (let col = 0; col < 18; col++) {
      const x = 40 + col * 72 + (row % 2) * 36;
      const y = 60 + row * 72;
      ctx.beginPath();
      ctx.moveTo(x, y - 13); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 13); ctx.lineTo(x - 9, y);
      ctx.closePath(); ctx.fill();
    }
  }
  // side walls in shadow
  ctx.fillStyle = grad(ctx, 0, 0, 90, 0, [[0, '#101c24'], [1, 'rgba(16,28,36,0)']]);
  ctx.fillRect(0, 0, 90, FLOOR_Y);
  ctx.fillStyle = grad(ctx, W, 0, W - 70, 0, [[0, '#101c24'], [1, 'rgba(16,28,36,0)']]);
  ctx.fillRect(W - 70, 0, 70, FLOOR_Y);
  // ceiling beams
  ctx.fillStyle = '#2c1d12';
  ctx.fillRect(0, 0, W, 34);
  ctx.fillStyle = '#3a2817';
  for (let i = 0; i < 6; i++) ctx.fillRect(60 + i * 220, 0, 34, 40);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(0, 34, W, 6);
  // skirting
  ctx.fillStyle = '#15242e';
  ctx.fillRect(0, FLOOR_Y - 16, W, 16);
}

function drawFloor(ctx) {
  ctx.fillStyle = grad(ctx, 0, FLOOR_Y, 0, BAR_Y, [[0, '#4a3220'], [1, '#2e1e12']]);
  ctx.fillRect(0, FLOOR_Y, W, BAR_Y - FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 14; i++) { // perspective plank seams
    const xTop = 90 + i * 80;
    const xBot = -160 + i * 118;
    ctx.beginPath(); ctx.moveTo(xTop, FLOOR_Y); ctx.lineTo(xBot, BAR_Y); ctx.stroke();
  }
  for (const [y, a] of [[578, 0.25], [606, 0.35], [640, 0.45]]) {
    ctx.strokeStyle = `rgba(0,0,0,${a})`;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  ctx.fillStyle = 'rgba(255,190,110,0.06)';
  ctx.fillRect(0, FLOOR_Y, W, 10);
}

function drawWindow(ctx, t) {
  const x = 150, y = 104, w = 150, h = 262;
  // night sky through the arch
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#0d1b3d'], [0.6, '#1b3263'], [1, '#2c4a7d']]);
  ctx.fillRect(x, y, w, h);
  const rnd = seeded(77);
  ctx.fillStyle = '#e8ecff';
  for (let i = 0; i < 46; i++) {
    const sx = x + rnd() * w, sy = y + rnd() * h * 0.75, r = rnd() * 1.7 + 0.5;
    ctx.globalAlpha = 0.35 + rnd() * 0.65;
    circle(ctx, sx, sy, r); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // moon with halo
  const halo = ctx.createRadialGradient(x + 104, y + 66, 6, x + 104, y + 66, 78);
  halo.addColorStop(0, 'rgba(240,244,255,0.55)');
  halo.addColorStop(1, 'rgba(240,244,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x, y, w, h);
  circle(ctx, x + 104, y + 66, 27);
  ctx.fillStyle = '#f2f0dc';
  ctx.fill();
  ctx.fillStyle = 'rgba(190,190,170,0.5)';
  for (const [cx, cy, cr] of [[96, 58, 6], [112, 78, 4.5], [104, 52, 3.5]]) {
    circle(ctx, x + cx, y + cy, cr); ctx.fill();
  }
  // rooftops silhouette
  ctx.fillStyle = '#0a1428';
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + 216); ctx.lineTo(x + 34, y + 196); ctx.lineTo(x + 62, y + 216);
  ctx.lineTo(x + 62, y + 226); ctx.lineTo(x + 96, y + 206); ctx.lineTo(x + 124, y + 226);
  ctx.lineTo(x + w, y + 214); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[22, 232], [78, 238], [116, 244]]) ctx.fillRect(x + wx, y + wy, 6, 8);
  ctx.restore();
  // frame + muntins
  ctx.strokeStyle = '#3a2817';
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 70);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 70);
  ctx.lineTo(x + w, y + h);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + w / 2, y + 8); ctx.lineTo(x + w / 2, y + h);
  ctx.moveTo(x + 4, y + 128); ctx.lineTo(x + w - 4, y + 128);
  ctx.moveTo(x + 4, y + 206); ctx.lineTo(x + w - 4, y + 206);
  ctx.stroke();
  // stained-glass band: three symbols in coloured panes (a second clue)
  const panes = [['#7d2e3e', 'moon'], ['#27567d', 'star'], ['#8a6420', 'sun']];
  panes.forEach(([color, sym], i) => {
    const px = x + 14 + i * 44;
    ctx.fillStyle = color;
    rr(ctx, px, y + 138, 38, 58, 6); ctx.fill();
    ctx.strokeStyle = '#2c1d12'; ctx.lineWidth = 3; ctx.stroke();
    drawSymbol(ctx, sym, px + 19, y + 167, 13, '#ffe9b0');
  });
  // sill + moonbeam into the room
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(x - 12, y + h, w + 24, 12);
  ctx.fillStyle = 'rgba(190,210,255,0.07)';
  ctx.beginPath();
  ctx.moveTo(x + 16, y + h);
  ctx.lineTo(x + w - 8, y + h);
  ctx.lineTo(x + w + 210, BAR_Y);
  ctx.lineTo(x + 90, BAR_Y);
  ctx.closePath(); ctx.fill();
  void t;
}

function drawBookshelf(ctx, state) {
  const x = 330, y = 140, w = 140, h = 380;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, '#4a2f1a'], [0.5, '#5d3c20'], [1, '#402812']]);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#2c1a0c';
  ctx.fillRect(x + 10, y + 12, w - 20, h - 24);
  const rnd = seeded(1234);
  const spineColors = ['#7d2e3e', '#27567d', '#2e6b4f', '#8a6420', '#5b3a7d', '#93452a', '#33565e', '#6e2434'];
  for (let shelf = 0; shelf < 4; shelf++) {
    const shelfY = y + 26 + shelf * 92;
    let bx = x + 16;
    while (bx < x + w - 30) {
      const bw = 12 + rnd() * 12;
      const bh = 58 + rnd() * 18;
      const isRed = shelf === 0 && bx > x + 66 && bx < x + 92;
      ctx.fillStyle = isRed ? '#a62b2b' : spineColors[Math.floor(rnd() * spineColors.length)];
      if (isRed && state.bookPulled) {
        // pulled out and tilted, compartment behind it
        ctx.fillStyle = '#170d05';
        ctx.fillRect(bx - 2, shelfY, 30, 78);
        ctx.save();
        ctx.translate(bx + 8, shelfY + 78);
        ctx.rotate(-0.32);
        ctx.fillStyle = '#a62b2b';
        ctx.fillRect(-8, -78, 17, 78);
        ctx.fillStyle = '#e8b64c';
        ctx.fillRect(-8, -66, 17, 4);
        ctx.restore();
      } else {
        ctx.fillRect(bx, shelfY + 78 - bh, bw, bh);
        ctx.fillStyle = 'rgba(232,182,76,0.75)';
        ctx.fillRect(bx + 2, shelfY + 78 - bh + 8, bw - 4, 3);
        ctx.fillRect(bx + 2, shelfY + 78 - bh + 16, bw - 4, 2);
      }
      bx += bw + 2.5;
      if (rnd() < 0.12) bx += 12; // a gap with a trinket
    }
    ctx.fillStyle = '#5d3c20';
    ctx.fillRect(x + 8, shelfY + 78, w - 16, 9);
  }
  // trinkets: hourglass and a small globe on the lower shelves
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 34, y + 330); ctx.lineTo(x + 52, y + 330);
  ctx.moveTo(x + 34, y + 362); ctx.lineTo(x + 52, y + 362);
  ctx.moveTo(x + 37, y + 330); ctx.lineTo(x + 49, y + 362);
  ctx.moveTo(x + 49, y + 330); ctx.lineTo(x + 37, y + 362);
  ctx.stroke();
  circle(ctx, x + 104, y + 269, 17);
  ctx.fillStyle = '#27567d'; ctx.fill();
  ctx.strokeStyle = '#7fb069'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(x + 98, y + 263, 8, 0.4, 2.4); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 112, y + 277, 6, 3.4, 5.6); ctx.stroke();
  ctx.fillStyle = '#3a2817';
  ctx.fillRect(x - 6, y - 8, w + 12, 14);
}

function drawClock(ctx, state, t) {
  const x = 498, y = 118, w = 96, h = 422;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 8, y + 10, w, h);
  ctx.fillStyle = grad(ctx, x, y, x + w, y, [[0, '#4f3319'], [0.5, '#68431f'], [1, '#452b13']]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 3; ctx.stroke();
  // arched hood + finials
  ctx.beginPath();
  ctx.moveTo(x - 4, y + 26);
  ctx.quadraticCurveTo(x + w / 2, y - 34, x + w + 4, y + 26);
  ctx.lineTo(x + w + 4, y + 34); ctx.lineTo(x - 4, y + 34);
  ctx.closePath();
  ctx.fillStyle = '#5d3c20'; ctx.fill(); ctx.stroke();
  for (const fx of [x + 4, x + w / 2, x + w - 4]) {
    circle(ctx, fx, y - (fx === x + w / 2 ? 26 : 8), 7);
    ctx.fillStyle = '#c9a24c'; ctx.fill();
  }
  // cuckoo door above the face
  const doorX = x + w / 2 - 17, doorY = y + 40;
  ctx.fillStyle = state.cuckooOut ? '#170d05' : '#3a2410';
  rr(ctx, doorX, doorY, 34, 40, 14); ctx.fill();
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 2; ctx.stroke();
  if (state.cuckooOut) {
    // the bird, leaning out on its perch
    ctx.fillStyle = '#3e7cb1';
    ctx.beginPath(); ctx.ellipse(x + w / 2, doorY + 26, 11, 13, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, x + w / 2 + 3, doorY + 12, 8); ctx.fill();
    ctx.fillStyle = '#e8b64c';
    ctx.beginPath();
    ctx.moveTo(x + w / 2 + 10, doorY + 12); ctx.lineTo(x + w / 2 + 19, doorY + 15);
    ctx.lineTo(x + w / 2 + 10, doorY + 17); ctx.closePath(); ctx.fill();
    circle(ctx, x + w / 2 + 5, doorY + 10, 1.8);
    ctx.fillStyle = '#10131c'; ctx.fill();
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x + w / 2 - 12, doorY + 40); ctx.lineTo(x + w / 2 + 14, doorY + 40); ctx.stroke();
  }
  // face
  const cx = x + w / 2, cy = y + 128, r = 38;
  circle(ctx, cx, cy, r + 5);
  ctx.fillStyle = '#c9a24c'; ctx.fill();
  circle(ctx, cx, cy, r);
  ctx.fillStyle = '#f3e9cf'; ctx.fill();
  ctx.strokeStyle = '#7c5514'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 11), cy + Math.sin(a) * (r - 11));
  });
  const hourAngle = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (CLOCK_TIME.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a10'; ctx.lineCap = 'round';
  ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * r * 0.52, cy + Math.sin(hourAngle) * r * 0.52); ctx.stroke();
  ctx.lineWidth = 3.5;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * r * 0.78, cy + Math.sin(minuteAngle) * r * 0.78); ctx.stroke();
  circle(ctx, cx, cy, 4);
  ctx.fillStyle = '#7c5514'; ctx.fill();
  // glass trunk with pendulum and weights
  const trunkY = y + 182, trunkH = 196;
  ctx.fillStyle = 'rgba(16,22,34,0.72)';
  rr(ctx, x + 14, trunkY, w - 28, trunkH, 6); ctx.fill();
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 2.5; ctx.stroke();
  const swing = Math.sin(t * (state.clockWound ? 2.6 : 1.1)) * (state.clockWound ? 0.3 : 0.13);
  const px = cx + Math.sin(swing) * 128, py = trunkY + Math.cos(swing) * 128;
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(cx, trunkY + 8); ctx.lineTo(px, py); ctx.stroke();
  circle(ctx, px, py + 12, 17);
  ctx.fillStyle = grad(ctx, px - 17, py - 5, px + 17, py + 29, [[0, '#e8c96a'], [1, '#9a741f']]);
  ctx.fill(); ctx.strokeStyle = '#7c5514'; ctx.lineWidth = 2; ctx.stroke();
  for (const wx of [x + 26, x + w - 26]) {
    ctx.strokeStyle = 'rgba(201,162,76,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(wx, trunkY + 6); ctx.lineTo(wx, trunkY + 96); ctx.stroke();
    rr(ctx, wx - 6, trunkY + 96, 12, 44, 6);
    ctx.fillStyle = '#8a6a2a'; ctx.fill();
  }
  // crank socket on the side
  ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 3;
  ctx.strokeRect(x + w - 22, y + 196, 12, 12);
  // base
  ctx.fillStyle = '#3a2410';
  ctx.fillRect(x - 4, y + h - 26, w + 8, 26);
}

function drawPainting(ctx) {
  const x = 826, y = 126, w = 142, h = 158;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 7, y + 9, w, h);
  ctx.fillStyle = grad(ctx, x, y, x + w, y + h, [[0, '#8a6420'], [0.5, '#c9a24c'], [1, '#7c5514']]);
  ctx.fillRect(x, y, w, h);
  const ix = x + 13, iy = y + 13, iw = w - 26, ih = h - 40;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix, iy, iw, ih); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, iy, 0, iy + ih, [[0, '#f2a65a'], [0.55, '#c65d3b'], [1, '#5d3a5e']]);
  ctx.fillRect(ix, iy, iw, ih);
  circle(ctx, ix + iw * 0.72, iy + ih * 0.42, 15);
  ctx.fillStyle = '#ffe3a3'; ctx.fill();
  // clock tower over rooftops — its face shows the same stopped hour
  ctx.fillStyle = '#2e2140';
  ctx.fillRect(ix + 18, iy + 34, 22, ih - 34);
  ctx.beginPath();
  ctx.moveTo(ix + 14, iy + 36); ctx.lineTo(ix + 29, iy + 12); ctx.lineTo(ix + 44, iy + 36);
  ctx.closePath(); ctx.fill();
  circle(ctx, ix + 29, iy + 52, 8);
  ctx.fillStyle = '#f3e9cf'; ctx.fill();
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 1.6;
  const ha = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(ix + 29, iy + 52);
  ctx.lineTo(ix + 29 + Math.cos(ha) * 4.5, iy + 52 + Math.sin(ha) * 4.5);
  ctx.moveTo(ix + 29, iy + 52);
  ctx.lineTo(ix + 29 + Math.cos(ma) * 6.5, iy + 52 + Math.sin(ma) * 6.5);
  ctx.stroke();
  ctx.fillStyle = '#241832';
  ctx.beginPath();
  ctx.moveTo(ix, iy + ih); ctx.lineTo(ix, iy + ih - 26); ctx.lineTo(ix + 40, iy + ih - 38);
  ctx.lineTo(ix + 74, iy + ih - 24); ctx.lineTo(ix + iw, iy + ih - 34); ctx.lineTo(ix + iw, iy + ih);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[52, 84], [86, 92], [66, 100]]) ctx.fillRect(ix + wx, iy + wy, 5, 7);
  ctx.restore();
  ctx.strokeStyle = '#5d4210'; ctx.lineWidth = 3;
  ctx.strokeRect(ix, iy, iw, ih);
  // carved symbols along the bottom rail — the dial order, in plain sight
  const symbols = ['moon', 'star', 'sun'];
  symbols.forEach((sym, i) => {
    const sx = x + w / 2 + (i - 1) * 40;
    circle(ctx, sx, y + h - 14, 11);
    ctx.fillStyle = '#5d4210'; ctx.fill();
    drawSymbol(ctx, sym, sx, y + h - 14, 8, '#ffe9b0');
  });
}

function drawDesk(ctx, state, t) {
  const x = 606, topY = 398, w = 210;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(x + 10, topY + 16, w, 142);
  // body and legs
  ctx.fillStyle = grad(ctx, x, topY, x, topY + 150, [[0, '#5d3c20'], [1, '#402812']]);
  ctx.fillRect(x + 8, topY + 14, w - 16, 108);
  ctx.fillStyle = '#33200f';
  ctx.fillRect(x + 14, topY + 122, 14, 34);
  ctx.fillRect(x + w - 28, topY + 122, 14, 34);
  // drawer (hotspot 648,462): open shows the brass key's nest
  const dx = 648, dy = 462, dw = 118, dh = 52;
  if (state.drawerOpen) {
    ctx.fillStyle = '#170d05';
    ctx.fillRect(dx - 6, dy - 8, dw + 12, dh + 10);
    ctx.fillStyle = grad(ctx, dx, dy, dx, dy + dh, [[0, '#6e4a26'], [1, '#4f3319']]);
    ctx.fillRect(dx - 16, dy + 16, dw + 32, dh - 4);
    ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 2;
    ctx.strokeRect(dx - 16, dy + 16, dw + 32, dh - 4);
    ctx.fillStyle = '#e9dcbc';
    ctx.fillRect(dx + 8, dy + 22, 44, 26);
    ctx.strokeStyle = '#8a7648'; ctx.strokeRect(dx + 8, dy + 22, 44, 26);
  } else {
    ctx.fillStyle = grad(ctx, dx, dy, dx, dy + dh, [[0, '#6e4a26'], [1, '#4f3319']]);
    rr(ctx, dx, dy, dw, dh, 4); ctx.fill();
    ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = 'rgba(232,182,76,0.35)'; ctx.lineWidth = 1.5;
    rr(ctx, dx + 8, dy + 7, dw - 16, dh - 14, 3); ctx.stroke();
    // a glint of brass at the drawer's lip
    if (Math.sin(t * 2.4) > 0.55) drawSymbol(ctx, 'star', dx + dw - 14, dy + 8, 7, '#ffe9b0');
  }
  circle(ctx, dx + dw / 2, dy + (state.drawerOpen ? 40 : dh / 2), 6);
  ctx.fillStyle = '#c9a24c'; ctx.fill();
  ctx.strokeStyle = '#7c5514'; ctx.lineWidth = 2; ctx.stroke();
  // side cupboard door
  ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2.5;
  rr(ctx, x + 16, topY + 64, 22, 52, 3); ctx.stroke();
  // desktop slab
  ctx.fillStyle = grad(ctx, x, topY, x, topY + 16, [[0, '#7a5228'], [1, '#54371a']]);
  ctx.fillRect(x - 4, topY, w + 8, 16);
  // papers, magnifier, teacup, loose gears, an open ledger
  ctx.fillStyle = '#e9dcbc';
  ctx.save();
  ctx.translate(x + 52, topY - 4); ctx.rotate(-0.06);
  ctx.fillRect(-34, -8, 68, 12);
  ctx.strokeStyle = '#b3a077'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(-28, -4 + i * 4); ctx.lineTo(26, -4 + i * 4); ctx.stroke();
  }
  ctx.restore();
  drawGear(ctx, x + 118, topY - 8, 15, 10, t * 0.15, '#b98a34', '#6e4f10');
  drawGear(ctx, x + 142, topY - 5, 10, 8, -t * 0.2, '#8a6a2a', '#54400e');
  ctx.strokeStyle = '#c9ccd6'; ctx.lineWidth = 3;
  circle(ctx, x + 96, topY - 12, 11); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 104, topY - 4); ctx.lineTo(x + 116, topY + 4); ctx.stroke();
  ctx.fillStyle = 'rgba(190,220,255,0.18)';
  circle(ctx, x + 96, topY - 12, 10); ctx.fill();
  // teacup with steam
  ctx.fillStyle = '#e8ecf2';
  ctx.beginPath();
  ctx.moveTo(x + 160, topY - 14); ctx.lineTo(x + 184, topY - 14);
  ctx.quadraticCurveTo(x + 182, topY + 1, x + 172, topY + 1);
  ctx.quadraticCurveTo(x + 162, topY + 1, x + 160, topY - 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    const sx = x + 167 + i * 9;
    ctx.moveTo(sx, topY - 20);
    ctx.bezierCurveTo(sx - 4, topY - 30, sx + 4, topY - 36, sx + Math.sin(t * 2 + i) * 3, topY - 46);
    ctx.stroke();
  }
  // oil lamp (hotspot 742,330)
  const lx = 771, ly = 398;
  ctx.fillStyle = '#8a6420';
  ctx.beginPath();
  ctx.moveTo(lx - 20, ly); ctx.lineTo(lx + 20, ly); ctx.lineTo(lx + 12, ly - 12); ctx.lineTo(lx - 12, ly - 12);
  ctx.closePath(); ctx.fill();
  ctx.fillRect(lx - 4, ly - 34, 8, 24);
  if (state.lampOn) {
    const flicker = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23) * 0.04;
    ctx.fillStyle = 'rgba(255,190,90,0.9)';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 48, 8 * flicker, 16 * flicker, Math.sin(t * 7) * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ctx.beginPath();
    ctx.ellipse(lx, ly - 44, 4, 9 * flicker, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = 'rgba(220,235,255,0.5)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(lx - 11, ly - 32);
  ctx.quadraticCurveTo(lx - 14, ly - 62, lx - 6, ly - 78);
  ctx.lineTo(lx + 6, ly - 78);
  ctx.quadraticCurveTo(lx + 14, ly - 62, lx + 11, ly - 32);
  ctx.stroke();
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(lx - 8, ly - 84, 16, 7);
}

function drawPlantAndRug(ctx, state, t) {
  // fern in a brass pot
  const px = 160, py = 540;
  ctx.strokeStyle = '#2e6b4f';
  ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 74 - Math.abs(i - 4) * 7;
    const sway = Math.sin(t * 1.3 + i) * 3;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(px, py - 44);
    ctx.quadraticCurveTo(
      px + Math.cos(a) * len * 0.6, py - 44 + Math.sin(a) * len * 0.8,
      px + Math.cos(a) * len + sway, py - 44 + Math.sin(a) * len + 26,
    );
    ctx.stroke();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#3f8a64';
    for (let j = 1; j <= 4; j++) {
      const fx = px + Math.cos(a) * len * (j / 5);
      const fy = py - 44 + Math.sin(a) * len * (j / 5) + j * 4;
      ctx.beginPath();
      ctx.moveTo(fx, fy); ctx.lineTo(fx - 9, fy + 7);
      ctx.moveTo(fx, fy); ctx.lineTo(fx + 9, fy + 7);
      ctx.stroke();
    }
    ctx.strokeStyle = '#2e6b4f';
  }
  ctx.fillStyle = grad(ctx, px - 34, py - 50, px + 34, py, [[0, '#a87c2e'], [0.5, '#c9a24c'], [1, '#7c5514']]);
  ctx.beginPath();
  ctx.moveTo(px - 34, py - 50); ctx.lineTo(px + 34, py - 50);
  ctx.lineTo(px + 24, py); ctx.lineTo(px - 24, py);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(px - 38, py - 58, 76, 10);
  // rug with a curled corner hiding the note
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(392, 576); ctx.lineTo(852, 576); ctx.lineTo(908, 648); ctx.lineTo(336, 648);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#6e2434';
  ctx.fillRect(320, 566, 600, 92);
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 3;
  ctx.strokeRect(372, 584, 500, 56);
  ctx.strokeStyle = 'rgba(233,220,188,0.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 7; i++) {
    const cx = 430 + i * 64, cy = 612;
    ctx.beginPath();
    ctx.moveTo(cx, cy - 16); ctx.lineTo(cx + 18, cy); ctx.lineTo(cx, cy + 16); ctx.lineTo(cx - 18, cy);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  if (!state.rugLifted) {
    // curled corner with paper peeking out
    ctx.fillStyle = '#e9dcbc';
    ctx.beginPath();
    ctx.moveTo(452, 600); ctx.lineTo(508, 592); ctx.lineTo(500, 616); ctx.lineTo(458, 620);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8e3049';
    ctx.beginPath();
    ctx.moveTo(430, 628); ctx.quadraticCurveTo(486, 584, 540, 600);
    ctx.quadraticCurveTo(492, 622, 452, 640);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 2; ctx.stroke();
  }
  // sleeping cat on the rug
  const catX = 806, catY = 598, breathe = Math.sin(t * 1.8) * 1.6;
  ctx.fillStyle = '#3c4356';
  ctx.beginPath(); ctx.ellipse(catX, catY, 44, 17 + breathe * 0.4, 0, 0, Math.PI * 2); ctx.fill();
  circle(ctx, catX - 40, catY - 6, 15); ctx.fill();
  for (const ex of [-50, -32]) {
    ctx.beginPath();
    ctx.moveTo(catX + ex, catY - 16); ctx.lineTo(catX + ex + 5, catY - 28); ctx.lineTo(catX + ex + 11, catY - 15);
    ctx.closePath(); ctx.fill();
  }
  ctx.strokeStyle = '#3c4356'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(catX + 40, catY + 4);
  ctx.quadraticCurveTo(catX + 66, catY + 10, catX + 60, catY - 8 + Math.sin(t * 2.2) * 3);
  ctx.stroke();
  ctx.strokeStyle = '#e8ecf2'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(catX - 44, catY - 7, 4, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = 'rgba(232,236,242,0.75)';
  ctx.font = 'italic 15px Georgia, serif';
  ctx.textAlign = 'left';
  const zFloat = (t * 14) % 26;
  ctx.globalAlpha = 1 - zFloat / 26;
  ctx.fillText('z', catX - 58, catY - 30 - zFloat);
  ctx.globalAlpha = 1;
}

function drawDoor(ctx, state, t) {
  const x = 990, y = 104, w = 172, h = 452;
  // stone arch surround
  ctx.fillStyle = '#33414e';
  ctx.beginPath();
  ctx.moveTo(x - 18, y + h);
  ctx.lineTo(x - 18, y + 78);
  ctx.quadraticCurveTo(x - 18, y - 22, x + w / 2, y - 22);
  ctx.quadraticCurveTo(x + w + 18, y - 22, x + w + 18, y + 78);
  ctx.lineTo(x + w + 18, y + h);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x + w, y + 80);
  ctx.quadraticCurveTo(x + w, y, x + w / 2, y);
  ctx.quadraticCurveTo(x, y, x, y + 80);
  ctx.lineTo(x, y + h);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x - 18, y + 110 + i * 62); ctx.lineTo(x, y + 110 + i * 62);
    ctx.moveTo(x + w, y + 110 + i * 62); ctx.lineTo(x + w + 18, y + 110 + i * 62);
    ctx.stroke();
  }
  // dawn beyond, revealed as the door swings
  const open = state.doorOpenAmount;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 80);
  ctx.quadraticCurveTo(x, y, x + w / 2, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + 80);
  ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, 0, y, 0, y + h, [[0, '#f7c873'], [0.5, '#e88a4e'], [1, '#7d4a63']]);
  ctx.fillRect(x, y, w, h);
  circle(ctx, x + w * 0.62, y + h * 0.52, 34);
  ctx.fillStyle = '#fff0c0'; ctx.fill();
  ctx.fillStyle = '#4a3350';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + h * 0.72); ctx.lineTo(x + 60, y + h * 0.62);
  ctx.lineTo(x + 118, y + h * 0.74); ctx.lineTo(x + w, y + h * 0.68); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  if (open > 0.05) {
    ctx.fillStyle = `rgba(255,214,140,${0.35 * open})`;
    ctx.beginPath();
    ctx.moveTo(x + w * open, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w + 150, BAR_Y);
    ctx.lineTo(x - 60, BAR_Y);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();

  // the door leaf itself, foreshortened as it swings toward the viewer-left
  const leafW = w * (1 - open * 0.86);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 80);
  ctx.quadraticCurveTo(x, y, x + leafW / 2, y + open * 26);
  ctx.quadraticCurveTo(x + leafW, y + open * 40, x + leafW, y + 80 + open * 30);
  ctx.lineTo(x + leafW, y + h);
  ctx.closePath(); ctx.clip();
  ctx.fillStyle = grad(ctx, x, y, x + leafW, y, [[0, '#54371a'], [0.6, '#68431f'], [1, '#452b13']]);
  ctx.fillRect(x, y - 10, leafW + 4, h + 20);
  ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 3;
  for (let i = 1; i < 5; i++) {
    const px = x + (leafW / 5) * i;
    ctx.beginPath(); ctx.moveTo(px, y); ctx.lineTo(px, y + h); ctx.stroke();
  }
  // iron bands and studs
  for (const by of [y + 66, y + 238, y + 392]) {
    ctx.fillStyle = '#23272f';
    ctx.fillRect(x, by, leafW, 20);
    ctx.fillStyle = '#4a505c';
    for (let i = 0; i < 6; i++) {
      circle(ctx, x + 16 + i * (leafW - 32) / 5, by + 10, 3.4); ctx.fill();
    }
  }
  ctx.restore();
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + 80);
  ctx.quadraticCurveTo(x, y, x + leafW / 2, y + open * 26);
  ctx.quadraticCurveTo(x + leafW, y + open * 40, x + leafW, y + 80 + open * 30);
  ctx.lineTo(x + leafW, y + h);
  ctx.stroke();

  if (open > 0.55) return; // locks have swung away with the leaf

  // ring handle
  ctx.strokeStyle = '#23272f'; ctx.lineWidth = 6;
  circle(ctx, x + 34, y + 262, 17); ctx.stroke();
  circle(ctx, x + 34, y + 240, 7);
  ctx.fillStyle = '#23272f'; ctx.fill();

  drawPadlock(ctx, state, t);
  drawKeypadPlate(ctx, state);
  drawDialPlate(ctx, state, t);
}

function lockGlow(ctx, x, y, r, open, t) {
  const pulse = open ? 0.5 : 0.28 + Math.sin(t * 3) * 0.1;
  const g = ctx.createRadialGradient(x, y, 4, x, y, r);
  g.addColorStop(0, open ? `rgba(126,231,160,${pulse})` : `rgba(255,190,90,${pulse})`);
  g.addColorStop(1, 'rgba(255,190,90,0)');
  ctx.fillStyle = g;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
}

function drawPadlock(ctx, state, t) {
  const x = 1006, y = 286, w = 64, h = 84;
  lockGlow(ctx, x + w / 2, y + h / 2, 62, state.locks.padlock, t);
  // hasp plates
  ctx.fillStyle = '#23272f';
  ctx.fillRect(x + 6, y - 8, w - 12, 18);
  // shackle
  ctx.strokeStyle = '#9aa1ad'; ctx.lineWidth = 9; ctx.lineCap = 'round';
  ctx.beginPath();
  if (state.locks.padlock) {
    ctx.arc(x + w / 2 - 6, y + 30, 19, Math.PI * 1.05, Math.PI * 2.15);
  } else {
    ctx.arc(x + w / 2, y + 34, 19, Math.PI, Math.PI * 2);
    ctx.moveTo(x + w / 2 - 19, y + 34); ctx.lineTo(x + w / 2 - 19, y + 48);
    ctx.moveTo(x + w / 2 + 19, y + 34); ctx.lineTo(x + w / 2 + 19, y + 48);
  }
  ctx.stroke();
  // body
  ctx.fillStyle = grad(ctx, x, y + 40, x, y + h, [[0, '#e8b64c'], [1, '#9a741f']]);
  rr(ctx, x + 4, y + 40, w - 8, h - 40, 9); ctx.fill();
  ctx.strokeStyle = '#6e4f10'; ctx.lineWidth = 2.5; ctx.stroke();
  circle(ctx, x + w / 2, y + 60, 7);
  ctx.fillStyle = '#241a10'; ctx.fill();
  ctx.fillRect(x + w / 2 - 3, y + 60, 6, 13);
  if (state.locks.padlock) drawSymbol(ctx, 'star', x + w - 6, y + 44, 9, '#a7f3c0');
}

function drawKeypadPlate(ctx, state) {
  const x = 1086, y = 282, w = 62, h = 92;
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#39404c'], [1, '#22262e']]);
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = '#10131a'; ctx.lineWidth = 2.5; ctx.stroke();
  // display
  ctx.fillStyle = state.locks.keypad ? '#12351f' : '#0e2a33';
  rr(ctx, x + 8, y + 8, w - 16, 20, 4); ctx.fill();
  ctx.fillStyle = state.locks.keypad ? '#7ee7a0' : '#7fd4e8';
  ctx.font = 'bold 14px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const shown = state.locks.keypad ? 'OPEN' : (state.keypadEntry.padEnd(4, '·'));
  ctx.fillText(shown, x + w / 2, y + 19);
  // buttons
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = x + 9 + col * 16, by = y + 36 + row * 13.5;
      ctx.fillStyle = '#4a505c';
      rr(ctx, bx, by, 13, 10, 3); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillRect(bx + 2, by + 1.5, 9, 2);
    }
  }
  circle(ctx, x + w - 10, y + 12, 3.5);
  ctx.fillStyle = state.locks.keypad ? '#7ee7a0' : '#e85d5d';
  ctx.fill();
}

function drawDialPlate(ctx, state, t) {
  const x = 1018, y = 408, w = 128, h = 92;
  lockGlow(ctx, x + w / 2, y + h / 2, 84, state.locks.dial, t);
  ctx.fillStyle = grad(ctx, x, y, x, y + h, [[0, '#54401c'], [1, '#33270f']]);
  rr(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = '#1d1406'; ctx.lineWidth = 2.5; ctx.stroke();
  // three dials
  state.dials.forEach((value, i) => {
    const cx = x + 26 + i * 38, cy = y + 34;
    circle(ctx, cx, cy, 17);
    ctx.fillStyle = grad(ctx, cx - 17, cy - 17, cx + 17, cy + 17, [[0, '#e8c96a'], [1, '#9a741f']]);
    ctx.fill();
    ctx.strokeStyle = '#6e4f10'; ctx.lineWidth = 2; ctx.stroke();
    drawSymbol(ctx, DIAL_SYMBOLS[value], cx, cy, 10, '#3a2c14');
  });
  // centre gear socket
  const gx = x + w / 2, gy = y + 72;
  if (state.gearPlaced) {
    drawGear(ctx, gx, gy, 15, 12, state.locks.dial ? t * 0.8 : 0.3, '#d9a441', '#7c5514');
  } else {
    circle(ctx, gx, gy, 14);
    ctx.fillStyle = '#170d05'; ctx.fill();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.fillStyle = state.locks.dial ? '#7ee7a0' : '#e9dcbc';
  ctx.font = 'bold 10px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.locks.dial ? 'UNLOCKED' : 'TURN THE DIALS', x + w / 2, y + h - 8);
}

function drawDustAndLight(ctx, state, t) {
  // dust motes drifting in the moonbeam and lamplight
  const rnd = seeded(4242);
  ctx.fillStyle = 'rgba(255,240,200,0.5)';
  for (let i = 0; i < 42; i++) {
    const baseX = rnd() * W, baseY = 80 + rnd() * 470, r = rnd() * 1.8 + 0.6;
    const x = baseX + Math.sin(t * 0.24 + i * 1.7) * 14;
    const y = baseY + Math.sin(t * 0.17 + i * 2.3) * 10;
    ctx.globalAlpha = 0.12 + 0.3 * (0.5 + 0.5 * Math.sin(t + i));
    circle(ctx, x, y, r); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // lamp glow
  if (state.lampOn) {
    const flicker = 1 + Math.sin(t * 9) * 0.03;
    const g = ctx.createRadialGradient(771, 350, 10, 771, 350, 330 * flicker);
    g.addColorStop(0, 'rgba(255,196,100,0.34)');
    g.addColorStop(0.55, 'rgba(255,170,80,0.12)');
    g.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = g;
    ctx.fillRect(400, 0, 760, BAR_Y);
  }
  // vignette
  const v = ctx.createRadialGradient(W / 2, H / 2 - 30, 380, W / 2, H / 2, 860);
  v.addColorStop(0, 'rgba(0,0,0,0)');
  v.addColorStop(1, 'rgba(4,6,12,0.55)');
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, W, BAR_Y);
}

export function drawRoom(ctx, state, t) {
  drawWalls(ctx);
  drawFloor(ctx);
  drawWindow(ctx, t);
  drawBookshelf(ctx, state);
  drawClock(ctx, state, t);
  drawPainting(ctx);
  drawDesk(ctx, state, t);
  drawPlantAndRug(ctx, state, t);
  drawDoor(ctx, state, t);
  drawDustAndLight(ctx, state, t);
}
