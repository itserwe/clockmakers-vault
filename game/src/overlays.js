// Close-up views: the keypad, the gear dials, the clock face, the painting,
// the torn note, and the dawn outside once you escape.

import { W, H, rr, circle, drawSymbol, drawGear } from './room.js';
import { DIAL_SYMBOLS, CLOCK_TIME } from './puzzles.js';
import { formatTime } from './hud.js';

export const CLOSE_BUTTON = { x: W / 2 - 70, y: H - 118, w: 140, h: 40 };

const PANEL = { x: W / 2 - 250, y: 92, w: 500, h: 478 };

export function keypadButtons() {
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'C', '0', '⏎'];
  return labels.map((label, i) => ({
    label,
    x: W / 2 - 150 + (i % 3) * 104,
    y: 300 + Math.floor(i / 3) * 62,
    w: 92,
    h: 52,
  }));
}

export function dialRects() {
  return [0, 1, 2].map((i) => ({
    index: i,
    x: W / 2 - 196 + i * 140,
    y: 252,
    w: 112,
    h: 112,
  }));
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(5,7,14,0.72)';
  ctx.fillRect(0, 0, W, H);
}

function panel(ctx, title, subtitle) {
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, PANEL.x + 8, PANEL.y + 12, PANEL.w, PANEL.h, 20); ctx.fill();
  const g = ctx.createLinearGradient(0, PANEL.y, 0, PANEL.y + PANEL.h);
  g.addColorStop(0, '#2b2114');
  g.addColorStop(1, '#1b1409');
  ctx.fillStyle = g;
  rr(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 20); ctx.fill();
  ctx.strokeStyle = '#c9a24c'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillText(title, W / 2, PANEL.y + 52);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText(subtitle, W / 2, PANEL.y + 80);
  ctx.textAlign = 'left';
}

export function drawCloseButton(ctx, hovered, label = 'Step back') {
  ctx.fillStyle = hovered ? '#54401c' : '#241a10';
  rr(ctx, CLOSE_BUTTON.x, CLOSE_BUTTON.y, CLOSE_BUTTON.w, CLOSE_BUTTON.h, 10); ctx.fill();
  ctx.strokeStyle = hovered ? '#e8b64c' : 'rgba(201,162,76,0.6)';
  ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, W / 2, CLOSE_BUTTON.y + CLOSE_BUTTON.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
}

export function drawKeypadOverlay(ctx, state, hoverLabel) {
  dim(ctx);
  const shakeX = state.shake > 0 ? Math.sin(performance.now() / 28) * 7 * state.shake : 0;
  ctx.save();
  ctx.translate(shakeX, 0);
  panel(ctx, 'Keypad lock', state.locks.keypad ? 'The bolt has drawn back.' : 'Four digits. The room remembers the hour.');
  // display
  ctx.fillStyle = state.locks.keypad ? '#12351f' : '#0e2a33';
  rr(ctx, W / 2 - 150, 196, 300, 72, 12); ctx.fill();
  ctx.strokeStyle = state.locks.keypad ? '#7ee7a0' : '#3e7c8c';
  ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = state.locks.keypad ? '#7ee7a0' : '#aee6f5';
  ctx.font = 'bold 44px "Courier New", monospace';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const shown = state.locks.keypad ? 'OPEN' : state.keypadEntry.padEnd(4, '·').split('').join(' ');
  ctx.fillText(shown, W / 2, 234);
  ctx.textBaseline = 'alphabetic';
  for (const btn of keypadButtons()) {
    const hovered = hoverLabel === btn.label;
    const g = ctx.createLinearGradient(0, btn.y, 0, btn.y + btn.h);
    g.addColorStop(0, hovered ? '#6b7686' : '#4a505c');
    g.addColorStop(1, hovered ? '#454d5a' : '#2c313a');
    ctx.fillStyle = g;
    rr(ctx, btn.x, btn.y, btn.w, btn.h, 10); ctx.fill();
    ctx.strokeStyle = '#10131a'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = btn.label === '⏎' ? '#7ee7a0' : btn.label === 'C' ? '#f0a3a3' : '#f3e9cf';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
    ctx.textBaseline = 'alphabetic';
  }
  ctx.restore();
  ctx.textAlign = 'left';
  drawCloseButton(ctx, hoverLabel === 'close');
}

export function drawDialOverlay(ctx, state, hoverIndex, t) {
  dim(ctx);
  panel(
    ctx,
    'Gear dial lock',
    state.locks.dial
      ? 'Moon, star, sun — the mechanism sings and lets go.'
      : state.gearPlaced
        ? 'Click each dial to turn it. The painting frame remembers the order.'
        : 'A gear is missing from the centre. The dials will not turn.',
  );
  for (const rect of dialRects()) {
    const cx = rect.x + rect.w / 2, cy = rect.y + rect.h / 2;
    const hovered = hoverIndex === rect.index;
    circle(ctx, cx, cy, 56);
    const g = ctx.createRadialGradient(cx - 18, cy - 20, 8, cx, cy, 58);
    g.addColorStop(0, hovered ? '#f2d98c' : '#e8c96a');
    g.addColorStop(1, '#9a741f');
    ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = hovered ? '#ffe9b0' : '#6e4f10';
    ctx.lineWidth = hovered ? 4 : 3; ctx.stroke();
    // knurled edge ticks
    ctx.strokeStyle = 'rgba(110,79,16,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 48, cy + Math.sin(a) * 48);
      ctx.lineTo(cx + Math.cos(a) * 55, cy + Math.sin(a) * 55);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[state.dials[rect.index]], cx, cy, 30, '#3a2c14');
    ctx.fillStyle = '#c9b98a';
    ctx.font = 'bold 14px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(DIAL_SYMBOLS[state.dials[rect.index]].toUpperCase(), cx, cy + 82);
  }
  // centre socket
  const gx = W / 2, gy = 466;
  if (state.gearPlaced) {
    drawGear(ctx, gx, gy, 42, 12, state.locks.dial ? t * 0.9 : 0.3, '#d9a441', '#7c5514');
  } else {
    circle(ctx, gx, gy, 40);
    ctx.fillStyle = '#170d05'; ctx.fill();
    ctx.strokeStyle = '#8a6420'; ctx.lineWidth = 3;
    ctx.setLineDash([7, 7]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#8a7a55';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('a gear belongs here', gx, gy + 64);
  }
  ctx.textAlign = 'left';
  drawCloseButton(ctx, hoverIndex === 'close');
}

export function drawClockOverlay(ctx, state) {
  dim(ctx);
  panel(ctx, 'The grandfather clock', state.clockWound
    ? 'Wound at last. The cuckoo keeps the gear no longer.'
    : 'Stopped dead. A square socket waits for a crank.');
  const cx = W / 2, cy = 322, r = 118;
  circle(ctx, cx, cy, r + 14);
  ctx.fillStyle = '#c9a24c'; ctx.fill();
  ctx.strokeStyle = '#7c5514'; ctx.lineWidth = 3; ctx.stroke();
  circle(ctx, cx, cy, r);
  ctx.fillStyle = '#f3e9cf'; ctx.fill();
  ctx.strokeStyle = '#7c5514'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#3a2c14';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, i) => {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    ctx.fillText(n, cx + Math.cos(a) * (r - 30), cy + Math.sin(a) * (r - 30));
  });
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2;
    ctx.strokeStyle = i % 5 === 0 ? '#3a2c14' : 'rgba(58,44,20,0.4)';
    ctx.lineWidth = i % 5 === 0 ? 3 : 1.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r - 8), cy + Math.sin(a) * (r - 8));
    ctx.lineTo(cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2));
    ctx.stroke();
  }
  const hourAngle = ((CLOCK_TIME.hour % 12) + CLOCK_TIME.minute / 60) / 12 * Math.PI * 2 - Math.PI / 2;
  const minuteAngle = (CLOCK_TIME.minute / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#241a10'; ctx.lineCap = 'round';
  ctx.lineWidth = 11;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * r * 0.52, cy + Math.sin(hourAngle) * r * 0.52); ctx.stroke();
  ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(minuteAngle) * r * 0.8, cy + Math.sin(minuteAngle) * r * 0.8); ctx.stroke();
  circle(ctx, cx, cy, 9);
  ctx.fillStyle = '#7c5514'; ctx.fill();
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The hands have not moved since the tower stopped.', cx, 492);
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';
  drawCloseButton(ctx, false);
}

export function drawPaintingOverlay(ctx) {
  dim(ctx);
  panel(ctx, 'Dusk over the rooftops', 'Three symbols are carved along the frame, left to right.');
  const x = W / 2 - 190, y = 196, w = 380, h = 252;
  ctx.fillStyle = '#8a6420';
  ctx.fillRect(x - 14, y - 14, w + 28, h + 52);
  ctx.save();
  ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  const g = ctx.createLinearGradient(0, y, 0, y + h);
  g.addColorStop(0, '#f2a65a'); g.addColorStop(0.55, '#c65d3b'); g.addColorStop(1, '#5d3a5e');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  circle(ctx, x + w * 0.72, y + h * 0.42, 40);
  ctx.fillStyle = '#ffe3a3'; ctx.fill();
  ctx.fillStyle = '#2e2140';
  ctx.fillRect(x + 52, y + 92, 58, h - 92);
  ctx.beginPath();
  ctx.moveTo(x + 42, y + 96); ctx.lineTo(x + 81, y + 34); ctx.lineTo(x + 120, y + 96);
  ctx.closePath(); ctx.fill();
  circle(ctx, x + 81, y + 140, 22);
  ctx.fillStyle = '#f3e9cf'; ctx.fill();
  ctx.strokeStyle = '#241a10'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  const ha = ((7 + 24 / 60) / 12) * Math.PI * 2 - Math.PI / 2;
  const ma = (24 / 60) * Math.PI * 2 - Math.PI / 2;
  ctx.beginPath(); ctx.moveTo(x + 81, y + 140);
  ctx.lineTo(x + 81 + Math.cos(ha) * 12, y + 140 + Math.sin(ha) * 12);
  ctx.moveTo(x + 81, y + 140);
  ctx.lineTo(x + 81 + Math.cos(ma) * 18, y + 140 + Math.sin(ma) * 18);
  ctx.stroke();
  ctx.fillStyle = '#241832';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + h - 70); ctx.lineTo(x + 120, y + h - 102);
  ctx.lineTo(x + 220, y + h - 64); ctx.lineTo(x + w, y + h - 92); ctx.lineTo(x + w, y + h);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  for (const [wx, wy] of [[150, 216], [250, 228], [196, 240], [320, 218]]) ctx.fillRect(x + wx, y + wy, 12, 16);
  ctx.restore();
  ['moon', 'star', 'sun'].forEach((sym, i) => {
    const sx = W / 2 + (i - 1) * 104;
    circle(ctx, sx, y + h + 19, 17);
    ctx.fillStyle = '#5d4210'; ctx.fill();
    drawSymbol(ctx, sym, sx, y + h + 19, 12, '#ffe9b0');
    ctx.fillStyle = '#f3e9cf';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(sym.toUpperCase(), sx, y + h + 52);
  });
  ctx.textAlign = 'left';
  drawCloseButton(ctx, false);
}

export function drawNoteOverlay(ctx) {
  dim(ctx);
  ctx.save();
  ctx.translate(W / 2, 330);
  ctx.rotate(-0.03);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, -212, -132, 440, 280, 6); ctx.fill();
  ctx.fillStyle = '#e9dcbc';
  ctx.beginPath();
  ctx.moveTo(-220, -140); ctx.lineTo(150, -140); ctx.lineTo(220, -70);
  ctx.lineTo(220, 140); ctx.lineTo(-220, 140);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#b3a077'; ctx.lineWidth = 2.5; ctx.stroke();
  ctx.fillStyle = '#d9c89e';
  ctx.beginPath();
  ctx.moveTo(150, -140); ctx.lineTo(220, -70); ctx.lineTo(150, -70);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#4a3a1e';
  ctx.textAlign = 'center';
  ctx.font = 'italic 27px Georgia, serif';
  ctx.fillText('"I lock the hour', 0, -62);
  ctx.fillText('the tower stopped."', 0, -22);
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillStyle = '#6e5a33';
  ctx.fillText('— E., clockmaker', 0, 34);
  ctx.font = 'italic 16px Georgia, serif';
  ctx.fillText('(the rest is torn away)', 0, 92);
  ctx.restore();
  ctx.textAlign = 'left';
  drawCloseButton(ctx, false, 'Put it away');
}

export function drawEndOverlay(ctx, state) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, 'rgba(20,16,34,0.25)');
  g.addColorStop(1, 'rgba(20,16,34,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(13,17,28,0.86)';
  rr(ctx, W / 2 - 300, 150, 600, 380, 22); ctx.fill();
  ctx.strokeStyle = '#e8b64c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.textAlign = 'center';
  drawSymbol(ctx, 'sun', W / 2, 226, 34, '#ffd98a');
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 46px Georgia, serif';
  ctx.fillText('You escaped at dawn', W / 2, 306);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'italic 19px Georgia, serif';
  ctx.fillText('The vault door sighs shut behind you. The cat,', W / 2, 344);
  ctx.fillText('unimpressed, keeps the warm spot on the rug.', W / 2, 372);
  const grade = state.hintsUsed === 0 ? 'Master clockmaker' : state.hintsUsed <= 2 ? 'Sharp-eyed apprentice' : 'Lucky wanderer';
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Time ${formatTime(state.elapsed)}   ·   Hints ${state.hintsUsed}   ·   Searches ${state.searches}`, W / 2, 428);
  ctx.fillStyle = '#7ee7a0';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText(grade, W / 2, 468);
  ctx.textAlign = 'left';
  drawCloseButton(ctx, false, 'Play again');
}
