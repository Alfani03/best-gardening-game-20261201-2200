// Sunpatch Garden — small seeded random number generator.
// The game and its screenshot scenes share it so a scene is the same
// every time it is staged from the same seed.
export function makeRandom(seed) {
  let s = (seed >>> 0) || 1;
  return function random() {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pickRandom(random, list) {
  return list[Math.floor(random() * list.length)];
}

export function shuffleCopy(random, list) {
  const out = list.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}
