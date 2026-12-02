// Seeded random numbers, so a screenshot seed always replays the same garden.
export function createRandom(seed) {
  let value = seed >>> 0;
  if (value === 0) value = 0x9e3779b9;
  function next() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  }
  function pick(list) {
    return list[Math.floor(next() * list.length)];
  }
  function chance(p) {
    return next() < p;
  }
  function range(min, max) {
    return min + next() * (max - min);
  }
  return { next, pick, chance, range };
}
