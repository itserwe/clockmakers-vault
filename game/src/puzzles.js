// Puzzle state and rules for The Clockmaker's Vault.
//
// The vault door carries three locks, and the room hides one answer each:
//   1. a brass padlock   -> the brass key in the desk drawer
//   2. a four-digit keypad -> the hour the grandfather clock stopped (7:24),
//      hinted by the torn note under the rug
//   3. a three-dial gear lock -> place the gear the cuckoo drops after the
//      clock is cranked, then set the dials to the symbols carved on the
//      painting's frame, left to right: moon, star, sun

export const KEYPAD_CODE = '0724';
export const DIAL_SYMBOLS = ['sun', 'moon', 'star', 'comet'];
export const DIAL_TARGET = ['moon', 'star', 'sun'];
export const CLOCK_TIME = { hour: 7, minute: 24 };

export const ITEMS = {
  brassKey: { name: 'Brass key', blurb: 'Heavy, warm from the drawer. It fits the padlock.' },
  tornNote: { name: 'Torn note', blurb: '"I lock the hour the tower stopped." — E.' },
  crank: { name: 'Crank handle', blurb: 'A square socket, made for winding something old.' },
  gear: { name: 'Brass gear', blurb: 'Twelve teeth, one chipped. It belongs in a mechanism.' },
};

export function createState() {
  return {
    startedAt: performance.now(),
    elapsed: 0,
    inventory: [],          // item ids, in pickup order
    selected: null,         // selected inventory item id
    drawerOpen: false,
    bookPulled: false,
    rugLifted: false,
    lampOn: true,
    clockWound: false,
    cuckooOut: false,
    gearPlaced: false,
    dials: [0, 0, 0],       // indices into DIAL_SYMBOLS
    locks: { padlock: false, keypad: false, dial: false },
    keypadEntry: '',
    overlay: null,          // null | 'keypad' | 'dial' | 'clock' | 'painting' | 'note' | 'end'
    message: 'Three locks. One way out. Search the workshop.',
    messageAt: performance.now(),
    hintsUsed: 0,
    searches: 0,
    escaped: false,
    doorOpenAmount: 0,      // 0 shut .. 1 wide open, animated in main
    shake: 0,               // keypad error shake timer
    flash: {},              // hotspot id -> timestamp of last interaction sparkle
  };
}

export function has(state, item) { return state.inventory.includes(item); }

export function give(state, item) {
  if (!has(state, item)) state.inventory.push(item);
}

export function say(state, text) {
  state.message = text;
  state.messageAt = performance.now();
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

export function allLocksOpen(state) { return locksOpen(state) === 3; }

// The next useful hint, based on how far the chain has progressed.
export function nextHint(state) {
  if (state.escaped) return 'You are out. The dawn is yours.';
  if (allLocksOpen(state)) return 'All three locks are open — push the vault door.';
  if (!has(state, 'brassKey') && !state.locks.padlock)
    return 'Something brass glints in the desk. Try the drawer.';
  if (!has(state, 'tornNote'))
    return 'The rug corner curls up, as if something was slid beneath it.';
  if (!state.locks.keypad)
    return 'The note names an hour. The grandfather clock stopped at one — read its face, then use the keypad.';
  if (!has(state, 'crank') && !state.clockWound)
    return 'One book on the shelf leans at a different angle. Pull the red one.';
  if (!state.clockWound)
    return 'The crank fits the clock. Wind it and see who answers.';
  if (!state.gearPlaced && !state.locks.dial)
    return 'The gear the cuckoo dropped fits the empty socket in the dial lock.';
  if (!state.locks.dial)
    return 'Three symbols are carved on the painting frame, in order. Set the dials to match.';
  if (!state.locks.padlock)
    return 'The brass key turns in the padlock. Click it.';
  return 'Search the room again — every lock has its answer here.';
}

// Hotspots in room coordinates (1280x720). `when` hides a hotspot once its
// job is done so clicks fall through to whatever is behind it.
export const HOTSPOTS = [
  { id: 'drawer', label: 'Desk drawer', x: 648, y: 462, w: 118, h: 52 },
  { id: 'lamp', label: 'Oil lamp', x: 742, y: 330, w: 58, h: 96 },
  { id: 'deskTop', label: 'Workbench', x: 606, y: 398, w: 210, h: 40 },
  { id: 'redBook', label: 'A leaning red book', x: 404, y: 196, w: 34, h: 96 },
  { id: 'bookshelf', label: 'Bookshelf', x: 330, y: 140, w: 140, h: 380 },
  { id: 'clock', label: 'Grandfather clock', x: 498, y: 118, w: 96, h: 422 },
  { id: 'painting', label: 'Painting in a carved frame', x: 826, y: 126, w: 142, h: 158 },
  { id: 'window', label: 'Stained-glass window', x: 150, y: 104, w: 150, h: 262 },
  { id: 'plant', label: 'Fern in a brass pot', x: 118, y: 430, w: 84, h: 110 },
  { id: 'rug', label: 'Curled rug corner', x: 430, y: 566, w: 210, h: 62 },
  { id: 'padlock', label: 'Brass padlock', x: 1006, y: 286, w: 64, h: 84 },
  { id: 'keypad', label: 'Keypad lock', x: 1086, y: 282, w: 62, h: 92 },
  { id: 'dialLock', label: 'Gear dial lock', x: 1018, y: 408, w: 128, h: 92 },
  { id: 'door', label: 'Vault door', x: 990, y: 104, w: 172, h: 452 },
];

export function hotspotAt(state, x, y) {
  for (const spot of HOTSPOTS) {
    if (x >= spot.x && x <= spot.x + spot.w && y >= spot.y && y <= spot.y + spot.h) return spot;
  }
  return null;
}
