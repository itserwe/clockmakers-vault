// The Clockmaker's Vault — a point-and-click escape room.
// Search the workshop, answer its three locks, and walk out at dawn.

import { W, H, drawRoom } from './room.js';
import { drawHud, HINT_BUTTON, MUTE_BUTTON, slotRect } from './hud.js';
import {
  drawKeypadOverlay, drawDialOverlay, drawClockOverlay,
  drawPaintingOverlay, drawNoteOverlay, drawEndOverlay,
  keypadButtons, dialRects, CLOSE_BUTTON,
} from './overlays.js';
import {
  createState, has, give, say, nextHint, allLocksOpen,
  hotspotAt, KEYPAD_CODE, DIAL_SYMBOLS, DIAL_TARGET,
} from './puzzles.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

let state = createState();
let pointer = { x: -100, y: -100 };
let hoverHotspot = null;
let hoverUi = null; // 'hint' | 'mute' | keypad label | dial index | 'close'

function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = Math.round(W * scale * window.devicePixelRatio);
  canvas.height = Math.round(H * scale * window.devicePixelRatio);
  canvas.style.width = `${Math.round(W * scale)}px`;
  canvas.style.height = `${Math.round(H * scale)}px`;
  canvas.style.left = `${Math.round((window.innerWidth - W * scale) / 2)}px`;
  canvas.style.top = `${Math.round((window.innerHeight - H * scale) / 2)}px`;
  canvas.style.position = 'fixed';
}
window.addEventListener('resize', resize);
resize();

function toRoom(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * W,
    y: ((event.clientY - rect.top) / rect.height) * H,
  };
}

function inside(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function announce(text) {
  say(state, text);
  statusEl.textContent = text;
}

function checkEscapeReady() {
  if (allLocksOpen(state) && !state.escaped) {
    announce('All three locks are open. Push the vault door — dawn is waiting.');
    sfx.clockChime();
  }
}

// ---- room actions --------------------------------------------------------

function searchDrawer() {
  state.searches++;
  if (!state.drawerOpen) {
    state.drawerOpen = true;
    sfx.drawer();
    if (!has(state, 'brassKey')) {
      give(state, 'brassKey');
      sfx.pickup();
      announce('Inside the drawer, on a nest of receipts: a heavy brass key.');
    } else {
      announce('The drawer holds receipts, a broken spring, and dust.');
    }
  } else {
    sfx.drawer();
    announce('Receipts, a broken spring, and dust. The key was the treasure.');
  }
}

function pullRedBook() {
  state.searches++;
  if (!state.bookPulled) {
    state.bookPulled = true;
    sfx.book();
    give(state, 'crank');
    sfx.pickup();
    announce('The red book tips forward — a crank handle hides behind it!');
  } else {
    sfx.book();
    announce('"Horology for the Patient". The compartment behind it is empty now.');
  }
}

function liftRug() {
  state.searches++;
  if (!state.rugLifted) {
    state.rugLifted = true;
    sfx.paper();
    give(state, 'tornNote');
    sfx.pickup();
    state.overlay = 'note';
    announce('Under the rug corner: a torn note.');
  } else {
    announce('The rug lies flat again. The cat approves of the warm spot.');
  }
}

function windClock() {
  state.clockWound = true;
  state.cuckooOut = true;
  sfx.crank();
  setTimeout(() => sfx.cuckoo(), 850);
  setTimeout(() => {
    give(state, 'gear');
    sfx.pickup();
    announce('The cuckoo bursts out — and drops a brass gear into your hand!');
  }, 1750);
  announce('You wind the clock. Something stirs behind the little door…');
}

function tryPadlock() {
  if (state.locks.padlock) {
    announce('The padlock hangs open, its shackle sprung.');
    return;
  }
  if (has(state, 'brassKey')) {
    state.locks.padlock = true;
    state.selected = null;
    sfx.padlockOpen();
    announce('The brass key turns with a deep, satisfying clunk. One lock down.');
    checkEscapeReady();
  } else {
    sfx.lockedRattle();
    announce('A brass padlock, stout as a fist. It wants its key.');
  }
}

function openDialLock() {
  state.overlay = 'dial';
  sfx.click();
  if (!state.gearPlaced && has(state, 'gear')) {
    state.gearPlaced = true;
    state.selected = null;
    sfx.gearMesh();
    announce('The gear seats into the socket with a click. Now the dials can turn.');
  } else if (!state.gearPlaced) {
    announce('Three symbol dials — and an empty gear socket at the centre.');
  }
}

function escape() {
  state.escaped = true;
  sfx.doorCreak();
  setTimeout(() => sfx.escapeFanfare(), 700);
  announce('Dawn, rooftops, and freedom. You escaped the Clockmaker’s Vault!');
  setTimeout(() => { state.overlay = 'end'; }, 1500);
}

const FLAVOUR = {
  deskTop: 'Gears, a magnifier, cold tea. The clockmaker left in a hurry — or was left.',
  bookshelf: 'Horology, astronomy, one book of sea shanties. A red spine leans oddly.',
  window: 'Moonlight and rooftops. Three stained-glass panes: moon, star, sun.',
  plant: 'A fern, thriving on neglect. Something glints in the soil — a bottle cap.',
  lamp: null, // handled specially
};

function clickHotspot(spot) {
  state.flash[spot.id] = performance.now();
  switch (spot.id) {
    case 'drawer': searchDrawer(); break;
    case 'redBook': pullRedBook(); break;
    case 'rug': liftRug(); break;
    case 'lamp':
      state.lampOn = !state.lampOn;
      sfx.lampToggle();
      announce(state.lampOn ? 'The lamp flares up, gilding every gear.' : 'Darkness, but for the moon. The locks still wait.');
      break;
    case 'clock':
      if (has(state, 'crank') && !state.clockWound) windClock();
      else { state.overlay = 'clock'; sfx.click(); }
      break;
    case 'painting':
      state.overlay = 'painting';
      sfx.click();
      announce('Dusk over the rooftops. Symbols are carved along the frame.');
      break;
    case 'padlock': tryPadlock(); break;
    case 'keypad':
      state.overlay = 'keypad';
      sfx.click();
      break;
    case 'dialLock': openDialLock(); break;
    case 'door':
      if (state.escaped) break;
      if (allLocksOpen(state)) escape();
      else {
        sfx.lockedRattle();
        const left = 3 - Object.values(state.locks).filter(Boolean).length;
        announce(`The vault door does not budge. ${left} lock${left === 1 ? '' : 's'} still hold${left === 1 ? 's' : ''} it.`);
      }
      break;
    default:
      state.searches++;
      sfx.click();
      announce(FLAVOUR[spot.id] || 'Nothing here but dust and good intentions.');
  }
}

// ---- overlay actions -----------------------------------------------------

function pressKeypad(label) {
  if (state.locks.keypad) return;
  if (label === 'C') {
    state.keypadEntry = '';
    sfx.keypadBeep(0);
    return;
  }
  if (label === '⏎') {
    submitKeypad();
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += label;
    sfx.keypadBeep(Number(label));
    if (state.keypadEntry.length === 4) setTimeout(submitKeypad, 260);
  }
}

function submitKeypad() {
  if (state.locks.keypad || state.keypadEntry.length === 0) return;
  if (state.keypadEntry === KEYPAD_CODE) {
    state.locks.keypad = true;
    sfx.keypadRight();
    announce('0724 — the hour the tower stopped. The keypad bolt draws back!');
    checkEscapeReady();
  } else {
    state.shake = 1;
    sfx.keypadWrong();
    announce('A flat buzz. That is not the hour.');
    state.keypadEntry = '';
  }
}

function turnDial(index) {
  if (state.locks.dial) return;
  if (!state.gearPlaced) {
    sfx.lockedRattle();
    announce('The dials are dead without their gear.');
    return;
  }
  state.dials[index] = (state.dials[index] + 1) % DIAL_SYMBOLS.length;
  sfx.dialTick();
  const current = state.dials.map((d) => DIAL_SYMBOLS[d]);
  if (current.every((sym, i) => sym === DIAL_TARGET[i])) {
    state.locks.dial = true;
    sfx.gearMesh();
    setTimeout(() => sfx.padlockOpen(), 320);
    announce('Moon, star, sun — the gear train turns and the third lock lets go!');
    checkEscapeReady();
  }
}

function closeOverlay() {
  if (state.overlay === 'end') {
    state = createState();
    announce('Locked in again. Three locks. One way out.');
  } else {
    state.overlay = null;
  }
  sfx.click();
}

// ---- input ---------------------------------------------------------------

canvas.addEventListener('pointermove', (event) => {
  pointer = toRoom(event);
  hoverHotspot = null;
  hoverUi = null;
  if (state.overlay === 'keypad') {
    const btn = keypadButtons().find((b) => inside(pointer.x, pointer.y, b));
    hoverUi = btn ? btn.label : inside(pointer.x, pointer.y, CLOSE_BUTTON) ? 'close' : null;
  } else if (state.overlay === 'dial') {
    const dial = dialRects().find((d) => inside(pointer.x, pointer.y, d));
    hoverUi = dial ? dial.index : inside(pointer.x, pointer.y, CLOSE_BUTTON) ? 'close' : null;
  } else if (state.overlay) {
    hoverUi = inside(pointer.x, pointer.y, CLOSE_BUTTON) ? 'close' : null;
  } else if (inside(pointer.x, pointer.y, HINT_BUTTON)) {
    hoverUi = 'hint';
  } else if (inside(pointer.x, pointer.y, MUTE_BUTTON)) {
    hoverUi = 'mute';
  } else {
    hoverHotspot = hotspotAt(state, pointer.x, pointer.y);
  }
  canvas.style.cursor = (hoverHotspot || hoverUi !== null) ? 'pointer' : 'default';
});

canvas.addEventListener('pointerdown', (event) => {
  const { x, y } = toRoom(event);
  if (state.overlay) {
    if (inside(x, y, CLOSE_BUTTON)) { closeOverlay(); return; }
    if (state.overlay === 'keypad') {
      const btn = keypadButtons().find((b) => inside(x, y, b));
      if (btn) pressKeypad(btn.label);
    } else if (state.overlay === 'dial') {
      const dial = dialRects().find((d) => inside(x, y, d));
      if (dial) turnDial(dial.index);
    }
    return;
  }
  if (inside(x, y, HINT_BUTTON)) {
    state.hintsUsed++;
    sfx.click();
    announce(nextHint(state));
    return;
  }
  if (inside(x, y, MUTE_BUTTON)) {
    setMuted(!isMuted());
    announce(isMuted() ? 'Sound off. The clock ticks silently.' : 'Sound on.');
    return;
  }
  // inventory selection
  for (let i = 0; i < state.inventory.length; i++) {
    if (inside(x, y, slotRect(i))) {
      const item = state.inventory[i];
      if (item === 'tornNote') {
        state.overlay = 'note';
        sfx.paper();
      } else {
        state.selected = state.selected === item ? null : item;
        sfx.click();
        announce(state.selected ? 'Selected. Now click where it belongs.' : 'Put away.');
      }
      return;
    }
  }
  const spot = hotspotAt(state, x, y);
  if (spot) clickHotspot(spot);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && state.overlay) closeOverlay();
  else if (event.key === 'h' || event.key === 'H') {
    if (!state.overlay) { state.hintsUsed++; announce(nextHint(state)); }
  } else if (event.key === 'm' || event.key === 'M') {
    setMuted(!isMuted());
  } else if (state.overlay === 'keypad' && /^[0-9]$/.test(event.key)) {
    pressKeypad(event.key);
  } else if (state.overlay === 'keypad' && event.key === 'Enter') {
    submitKeypad();
  } else if (state.overlay === 'keypad' && event.key === 'Backspace') {
    state.keypadEntry = state.keypadEntry.slice(0, -1);
  }
});

// ---- deterministic screenshot scenes (?shot=1..4) ------------------------

function applyShotScene(n) {
  state = createState();
  state.elapsed = 754;
  state.startedAt = performance.now() - state.elapsed * 1000;
  if (n === 1) {
    give(state, 'brassKey');
    give(state, 'tornNote');
    give(state, 'crank');
    state.drawerOpen = true;
    state.bookPulled = true;
    state.rugLifted = true;
    announce('Three locks. One way out. The room is keeping its secrets in plain sight.');
  } else if (n === 2) {
    give(state, 'brassKey');
    give(state, 'tornNote');
    state.drawerOpen = true;
    state.rugLifted = true;
    state.locks.padlock = true;
    state.keypadEntry = '072';
    state.overlay = 'keypad';
    announce('Four digits — the hour the tower stopped.');
  } else if (n === 3) {
    give(state, 'brassKey');
    give(state, 'tornNote');
    give(state, 'crank');
    state.drawerOpen = true;
    state.bookPulled = true;
    state.rugLifted = true;
    state.clockWound = true;
    state.cuckooOut = true;
    state.gearPlaced = true;
    state.locks.padlock = true;
    state.locks.keypad = true;
    state.dials = [1, 2, 3]; // moon, star, comet — one turn from glory
    state.overlay = 'dial';
    announce('Moon, star… and one dial still wrong.');
  } else if (n === 4) {
    give(state, 'brassKey');
    give(state, 'tornNote');
    give(state, 'crank');
    state.drawerOpen = true;
    state.bookPulled = true;
    state.rugLifted = true;
    state.clockWound = true;
    state.cuckooOut = true;
    state.gearPlaced = true;
    state.locks = { padlock: true, keypad: true, dial: true };
    state.dials = [1, 2, 0];
    state.escaped = true;
    state.doorOpenAmount = 1;
    state.hintsUsed = 1;
    state.searches = 9;
    state.elapsed = 754;
    state.overlay = 'end';
    announce('Dawn, rooftops, and freedom.');
  }
}

const shotParam = new URLSearchParams(location.search).get('shot');
if (shotParam) applyShotScene(Number(shotParam));

// ---- main loop -----------------------------------------------------------

let lastFrame = performance.now();
function frame(now) {
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  const t = now / 1000;
  if (!state.escaped && !shotParam) state.elapsed = (now - state.startedAt) / 1000;
  if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 2.2);
  if (state.escaped && state.doorOpenAmount < 1) {
    state.doorOpenAmount = Math.min(1, state.doorOpenAmount + dt * 0.55);
  }

  const scale = canvas.width / W;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  drawRoom(ctx, state, t);
  const hover = hoverHotspot ? { label: hoverHotspot.label, x: pointer.x, y: pointer.y } : null;
  drawHud(ctx, state, hover || (hoverUi === 'hint' || hoverUi === 'mute' ? hoverUi : null), isMuted());

  if (state.overlay === 'keypad') drawKeypadOverlay(ctx, state, hoverUi);
  else if (state.overlay === 'dial') drawDialOverlay(ctx, state, hoverUi, t);
  else if (state.overlay === 'clock') drawClockOverlay(ctx, state);
  else if (state.overlay === 'painting') drawPaintingOverlay(ctx);
  else if (state.overlay === 'note') drawNoteOverlay(ctx);
  else if (state.overlay === 'end') drawEndOverlay(ctx, state);

  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
