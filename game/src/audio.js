// Sunpatch Garden — tiny synthesised sounds and music.
// No audio files: every blip is an oscillator through WebAudio, so the
// game ships no sound assets and still answers every action at once.
let ctx = null;
let musicTimer = null;
let musicStep = 0;

function audioContext() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  return ctx;
}

function tone(freq, seconds, type, gainValue, when) {
  const ac = audioContext();
  if (!ac) return;
  const t = ac.currentTime + (when || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, t);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(gainValue || 0.12, t + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.05);
}

export function playPlant(state) {
  if (state && state.muted) return;
  tone(392, 0.12, 'triangle', 0.14);
  tone(523, 0.16, 'triangle', 0.12, 0.07);
}

export function playWater(state) {
  if (state && state.muted) return;
  tone(880, 0.1, 'sine', 0.06);
  tone(660, 0.12, 'sine', 0.06, 0.08);
  tone(520, 0.14, 'sine', 0.05, 0.16);
}

export function playHarvest(state) {
  if (state && state.muted) return;
  tone(523, 0.12, 'triangle', 0.14);
  tone(659, 0.12, 'triangle', 0.14, 0.08);
  tone(784, 0.2, 'triangle', 0.14, 0.16);
}

export function playCoin(state) {
  if (state && state.muted) return;
  tone(988, 0.1, 'square', 0.05);
  tone(1319, 0.18, 'square', 0.05, 0.08);
}

export function playError(state) {
  if (state && state.muted) return;
  tone(196, 0.15, 'sawtooth', 0.05);
}

export function playDay(state) {
  if (state && state.muted) return;
  tone(330, 0.14, 'triangle', 0.1);
  tone(440, 0.14, 'triangle', 0.1, 0.1);
  tone(554, 0.22, 'triangle', 0.1, 0.2);
}

// A gentle pentatonic loop: one soft note every half second, cycling a
// little melody Mira hums while she works. Starts on first user gesture.
const MELODY = [523, 587, 659, 784, 880, 784, 659, 587, 523, 659, 784, 659];
export function startMusic(state) {
  if (musicTimer) return;
  musicTimer = window.setInterval(() => {
    if (!state || state.muted) return;
    const ac = audioContext();
    if (!ac || ac.state !== 'running') return;
    const note = MELODY[musicStep % MELODY.length];
    musicStep += 1;
    tone(note, 0.5, 'sine', 0.035);
  }, 500);
}

export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume();
}
