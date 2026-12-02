// Tiny WebAudio sounds and a gentle music loop, all synthesised in code:
// no audio files, no network. Mute with M.
export function createAudio() {
  let context = null;
  let muted = false;
  let musicTimer = 0;
  const MELODY = [523, 587, 659, 784, 659, 587, 523, 440];
  function ensure() {
    if (!context) {
      try { context = new (window.AudioContext || window.webkitAudioContext)(); } catch { context = null; }
    }
    if (context && context.state === 'suspended') context.resume();
    return context;
  }
  function tone(freq, seconds, type, gainValue, when = 0) {
    const audio = ensure();
    if (!audio || muted) return;
    const start = audio.currentTime + when;
    const osc = audio.createOscillator();
    const gain = audio.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(gainValue, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + seconds);
    osc.connect(gain).connect(audio.destination);
    osc.start(start);
    osc.stop(start + seconds + 0.05);
  }
  function plant() { tone(330, 0.12, 'triangle', 0.12); tone(495, 0.1, 'triangle', 0.08, 0.06); }
  function water() { tone(880, 0.08, 'sine', 0.06); tone(1175, 0.08, 'sine', 0.05, 0.07); tone(1568, 0.1, 'sine', 0.04, 0.14); }
  function harvest() { tone(523, 0.12, 'triangle', 0.12); tone(659, 0.12, 'triangle', 0.12, 0.08); tone(784, 0.2, 'triangle', 0.12, 0.16); }
  function coin() { tone(988, 0.09, 'square', 0.05); tone(1319, 0.16, 'square', 0.05, 0.07); }
  function bell() { tone(392, 0.3, 'sine', 0.1); tone(523, 0.4, 'sine', 0.08, 0.15); }
  function error() { tone(180, 0.15, 'sawtooth', 0.06); }
  function musicStep() {
    if (muted) return;
    const note = MELODY[musicTimer % MELODY.length];
    tone(note, 0.5, 'sine', 0.03);
    musicTimer += 1;
  }
  function startMusic() {
    window.setInterval(() => musicStep(), 620);
  }
  function toggleMute() {
    muted = !muted;
    return muted;
  }
  return { plant, water, harvest, coin, bell, error, startMusic, toggleMute, get muted() { return muted; } };
}
