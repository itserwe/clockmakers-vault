// Heads-up display: title banner, lock progress, timer, the message line
// and the inventory bar along the bottom of the frame.

import { W, BAR_Y, rr, circle, drawItemIcon } from './room.js';
import { ITEMS, locksOpen } from './puzzles.js';

export const HINT_BUTTON = { x: W - 196, y: 14, w: 84, h: 36 };
export const MUTE_BUTTON = { x: W - 100, y: 14, w: 84, h: 36 };
export const SLOT = { size: 52, gap: 12, startX: 236, y: BAR_Y + 6 };

export function slotRect(index) {
  return { x: SLOT.startX + index * (SLOT.size + SLOT.gap), y: SLOT.y, w: SLOT.size, h: SLOT.size };
}

export function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function drawButton(ctx, rect, label, hovered) {
  ctx.fillStyle = hovered ? 'rgba(84,64,28,0.95)' : 'rgba(24,20,14,0.82)';
  rr(ctx, rect.x, rect.y, rect.w, rect.h, 9); ctx.fill();
  ctx.strokeStyle = hovered ? '#e8b64c' : 'rgba(201,162,76,0.6)';
  ctx.lineWidth = 1.8; ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function drawHud(ctx, state, hover, muted) {
  // title banner
  ctx.fillStyle = 'rgba(13,17,28,0.78)';
  rr(ctx, 16, 12, 392, 62, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,76,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText("The Clockmaker's Vault", 32, 42);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'italic 14px Georgia, serif';
  ctx.fillText('Escape before dawn — three locks bar the door', 32, 64);

  // lock progress + timer pill
  ctx.fillStyle = 'rgba(13,17,28,0.78)';
  rr(ctx, 424, 14, 252, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,76,0.45)'; ctx.stroke();
  const lockNames = [['padlock', 'Padlock'], ['keypad', 'Keypad'], ['dial', 'Dials']];
  lockNames.forEach(([key, name], i) => {
    const cx = 452 + i * 82;
    circle(ctx, cx, 32, 7);
    ctx.fillStyle = state.locks[key] ? '#7ee7a0' : '#e85d5d';
    ctx.fill();
    ctx.fillStyle = '#f3e9cf';
    ctx.font = 'bold 13px Georgia, serif';
    ctx.fillText(name, cx + 12, 37);
  });
  ctx.fillStyle = 'rgba(13,17,28,0.78)';
  rr(ctx, 692, 14, 118, 36, 18); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,76,0.45)'; ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.font = 'bold 17px "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`◷ ${formatTime(state.elapsed)}`, 751, 38);
  ctx.textAlign = 'left';

  drawButton(ctx, HINT_BUTTON, `Hint (${state.hintsUsed})`, hover === 'hint');
  drawButton(ctx, MUTE_BUTTON, muted ? 'Sound off' : 'Sound on', hover === 'mute');

  // hover label follows the cursor
  if (hover && hover.label && !state.overlay) {
    ctx.font = 'bold 14px Georgia, serif';
    const w = ctx.measureText(hover.label).width + 22;
    const x = Math.min(hover.x + 16, W - w - 8);
    const y = Math.max(hover.y - 40, 84);
    ctx.fillStyle = 'rgba(13,17,28,0.88)';
    rr(ctx, x, y, w, 28, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(232,182,76,0.8)'; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(hover.label, x + w / 2, y + 19);
    ctx.textAlign = 'left';
  }

  // message line above the inventory bar
  const age = performance.now() - state.messageAt;
  const alpha = age < 6000 ? 1 : Math.max(0.55, 1 - (age - 6000) / 4000);
  ctx.globalAlpha = alpha;
  ctx.font = 'italic 17px Georgia, serif';
  const msgW = Math.min(ctx.measureText(state.message).width + 40, W - 80);
  ctx.fillStyle = 'rgba(13,17,28,0.82)';
  rr(ctx, (W - msgW) / 2, BAR_Y - 44, msgW, 34, 17); ctx.fill();
  ctx.strokeStyle = 'rgba(201,162,76,0.5)'; ctx.lineWidth = 1.5; ctx.stroke();
  ctx.fillStyle = '#f3e9cf';
  ctx.textAlign = 'center';
  ctx.fillText(state.message, W / 2, BAR_Y - 22);
  ctx.textAlign = 'left';
  ctx.globalAlpha = 1;

  drawInventoryBar(ctx, state);
}

function drawInventoryBar(ctx, state) {
  ctx.fillStyle = '#14100b';
  ctx.fillRect(0, BAR_Y, W, 720 - BAR_Y);
  ctx.fillStyle = '#2c2114';
  ctx.fillRect(0, BAR_Y, W, 3);
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.fillText('INVENTORY', 28, BAR_Y + 28);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = '#8a7a55';
  ctx.fillText(state.selected ? ITEMS[state.selected].blurb : 'Click a thing to search it. Select an item, then use it.', 28, BAR_Y + 50);

  for (let i = 0; i < 6; i++) {
    const rect = slotRect(i);
    const item = state.inventory[i];
    const selected = item && item === state.selected;
    ctx.fillStyle = selected ? '#54401c' : '#211a10';
    rr(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#e8b64c' : 'rgba(201,162,76,0.35)';
    ctx.lineWidth = selected ? 2.6 : 1.6; ctx.stroke();
    if (item) {
      drawItemIcon(ctx, item, rect.x + rect.w / 2, rect.y + rect.h / 2 - 7, 28);
      ctx.fillStyle = '#f3e9cf';
      ctx.font = 'bold 10.5px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(ITEMS[item].name, rect.x + rect.w / 2, rect.y + rect.h - 7);
      ctx.textAlign = 'left';
    }
  }

  // locks-open tally at the right end of the bar
  ctx.fillStyle = '#c9b98a';
  ctx.font = 'bold 14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Locks open: ${locksOpen(state)} / 3`, W - 28, BAR_Y + 30);
  ctx.font = 'italic 12.5px Georgia, serif';
  ctx.fillStyle = '#8a7a55';
  ctx.fillText('Esc closes a close-up · H hint · M mute', W - 28, BAR_Y + 50);
  ctx.textAlign = 'left';
}
