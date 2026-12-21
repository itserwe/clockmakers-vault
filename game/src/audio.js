// Procedural sound for The Clockmaker's Vault: every click, clunk and chime
// is synthesised with WebAudio, so the game ships no audio files.

let ctx = null;
let muted = false;

function ensureContext() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (AC) ctx = new AC();
  }
  if (ctx && ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

// One short enveloped tone; `slideTo` bends the pitch for creaks and springs.
function tone(freq, dur, { type = 'sine', gain = 0.12, slideTo = null, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  amp.gain.setValueAtTime(0, t0);
  amp.gain.linearRampToValueAtTime(gain, t0 + 0.012);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(amp).connect(ac.destination);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// Filtered noise burst for wood, paper and drawer sounds.
function noise(dur, { freq = 900, gain = 0.08, delay = 0 } = {}) {
  if (muted) return;
  const ac = ensureContext();
  if (!ac) return;
  const t0 = ac.currentTime + delay;
  const len = Math.max(1, Math.floor(ac.sampleRate * dur));
  const buffer = ac.createBuffer(1, len, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  filter.Q.value = 0.8;
  const amp = ac.createGain();
  amp.gain.setValueAtTime(gain, t0);
  amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  src.connect(filter).connect(amp).connect(ac.destination);
  src.start(t0);
}

export const sfx = {
  hover() { tone(1400, 0.03, { gain: 0.015 }); },
  click() { tone(880, 0.05, { type: 'triangle', gain: 0.06 }); noise(0.04, { freq: 2400, gain: 0.03 }); },
  paper() { noise(0.22, { freq: 1600, gain: 0.06 }); },
  drawer() { noise(0.35, { freq: 420, gain: 0.1 }); tone(140, 0.3, { type: 'sawtooth', gain: 0.02, slideTo: 90 }); },
  book() { noise(0.16, { freq: 700, gain: 0.07 }); tone(220, 0.12, { type: 'triangle', gain: 0.05 }); },
  pickup() { tone(660, 0.09, { type: 'triangle', gain: 0.09 }); tone(990, 0.14, { type: 'triangle', gain: 0.09, delay: 0.07 }); },
  keyTurn() { noise(0.08, { freq: 3000, gain: 0.08 }); tone(320, 0.1, { type: 'square', gain: 0.03, delay: 0.06 }); },
  padlockOpen() {
    sfx.keyTurn();
    tone(520, 0.16, { type: 'triangle', gain: 0.1, delay: 0.14 });
    tone(780, 0.22, { type: 'triangle', gain: 0.1, delay: 0.24 });
    noise(0.12, { freq: 1800, gain: 0.07, delay: 0.14 });
  },
  keypadBeep(digit) { tone(620 + digit * 45, 0.09, { type: 'square', gain: 0.035 }); },
  keypadWrong() { tone(196, 0.22, { type: 'square', gain: 0.05 }); tone(185, 0.3, { type: 'square', gain: 0.05, delay: 0.16 }); },
  keypadRight() { [784, 988, 1175].forEach((f, i) => tone(f, 0.16, { type: 'triangle', gain: 0.09, delay: i * 0.09 })); },
  dialTick() { noise(0.05, { freq: 2600, gain: 0.09 }); tone(440, 0.06, { type: 'triangle', gain: 0.05 }); },
  gearMesh() { [0, 0.09, 0.18].forEach((d) => noise(0.07, { freq: 1100, gain: 0.09, delay: d })); tone(392, 0.2, { type: 'triangle', gain: 0.08, delay: 0.22 }); },
  crank() { for (let i = 0; i < 6; i++) noise(0.06, { freq: 900 + i * 120, gain: 0.07, delay: i * 0.13 }); },
  cuckoo() { tone(740, 0.16, { gain: 0.11 }); tone(587, 0.24, { gain: 0.11, delay: 0.2 }); tone(740, 0.16, { gain: 0.1, delay: 0.55 }); tone(587, 0.3, { gain: 0.1, delay: 0.75 }); },
  clockChime() { [523, 659, 784].forEach((f, i) => tone(f, 0.7, { gain: 0.07, delay: i * 0.28 })); },
  doorCreak() { tone(90, 1.1, { type: 'sawtooth', gain: 0.045, slideTo: 55 }); noise(0.9, { freq: 300, gain: 0.05 }); },
  escapeFanfare() { [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.5, { type: 'triangle', gain: 0.1, delay: i * 0.16 })); },
  lockedRattle() { noise(0.09, { freq: 2000, gain: 0.09 }); noise(0.09, { freq: 1700, gain: 0.08, delay: 0.12 }); },
  lampToggle() { tone(1200, 0.04, { type: 'square', gain: 0.04 }); },
};
