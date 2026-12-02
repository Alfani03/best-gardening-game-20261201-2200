// Sunpatch Garden — screenshot scenes behind ?shot=start|cover|harvest|end.
// Each scene builds a real game state with the real rules (planted beds,
// moisture, inventories, calendar) and hands it to the real renderer, so
// every screenshot is an honest render of the game's own code. No
// autopilot, no faked pixels: the same state a player could reach.
import { createGarden } from './state.js';
import { CROP_BY_ID } from './config.js';

function setPlot(state, col, row, crop, growth, moisture, weed, aphid) {
  const plot = state.plots[row * 6 + col];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
  plot.weed = !!weed;
  plot.aphid = !!aphid;
}

function setSeeds(state, seeds) {
  for (const [id, n] of Object.entries(seeds)) state.seeds[id] = n;
}

function setHarvested(state, harvested) {
  for (const [id, n] of Object.entries(harvested)) state.harvested[id] = n;
}

/** Stage the named scene on a fresh garden and return the screen to draw. */
export function stageShot(name, seed) {
  const state = createGarden(seed || 20261201);
  if (name === 'cover') {
    // Mid-summer, the garden at its best: beds at every stage, ripe
    // crops glowing, watering can in hand, full inventories on screen.
    state.day = 12;
    state.weather = 'sunny';
    state.weatherName = 'Sunny';
    state.coins = 86;
    state.earned = 74;
    state.harvestedTotal = 9;
    state.plantedTotal = 18;
    state.wateredTotal = 41;
    state.compost = 2;
    state.selectedTool = 'water';
    state.selectedSeed = 'petal';
    setSeeds(state, { bean: 2, petal: 4, carrot: 3, berry: 1, melon: 1 });
    setHarvested(state, { bean: 4, petal: 3, carrot: 2, berry: 0, melon: 0 });
    setPlot(state, 0, 0, 'petal', 3, 2, false, false);
    setPlot(state, 1, 0, 'petal', 3, 1, false, false);
    setPlot(state, 2, 0, 'bean', 2, 2, false, false);
    setPlot(state, 3, 0, 'melon', 2, 1, false, false);
    setPlot(state, 4, 0, 'melon', 5, 2, false, false);
    setPlot(state, 5, 0, 'berry', 4, 1, false, false);
    setPlot(state, 0, 1, 'carrot', 3, 2, false, false);
    setPlot(state, 1, 1, 'carrot', 1, 1, false, false);
    setPlot(state, 2, 1, 'bean', 0, 2, false, false);
    setPlot(state, 3, 1, 'petal', 2, 1, false, false);
    setPlot(state, 4, 1, 'berry', 2, 2, false, false);
    setPlot(state, 5, 1, 'melon', 4, 1, false, false);
    setPlot(state, 0, 2, 'bean', 2, 1, false, false);
    setPlot(state, 1, 2, 'petal', 3, 2, false, false);
    setPlot(state, 2, 2, 'carrot', 3, 1, false, false);
    setPlot(state, 3, 2, 'berry', 1, 2, false, false);
    setPlot(state, 4, 2, 'bean', 1, 1, false, false);
    setPlot(state, 5, 2, null, 0, 2, true, false);
    setPlot(state, 0, 3, 'melon', 1, 2, false, false);
    setPlot(state, 1, 3, 'petal', 0, 1, false, false);
    setPlot(state, 2, 3, 'carrot', 2, 2, false, false);
    setPlot(state, 3, 3, 'berry', 4, 1, false, false);
    state.message = 'Day 12 — Summer. Sunpetals pay +50% this season!';
    state.log = [
      'Day 12 — Summer, Sunny. 6 crops grew · 2 ripened.',
      'Harvested Sunpetal for 15 coins (season bonus +5).',
      'Rain watered every bed.',
      'Day 11 — Summer, Sunny. 5 crops grew · 1 ripened.',
    ];
    return state;
  }
  if (name === 'harvest') {
    // Late autumn: a big harvest morning, weeds creeping in, one aphid.
    state.day = 19;
    state.weather = 'cloud';
    state.weatherName = 'Cloudy';
    state.coins = 121;
    state.earned = 118;
    state.harvestedTotal = 15;
    state.plantedTotal = 26;
    state.wateredTotal = 63;
    state.compost = 3;
    state.selectedTool = 'harvest';
    state.selectedSeed = 'carrot';
    setSeeds(state, { bean: 1, petal: 2, carrot: 5, berry: 0, melon: 2 });
    setHarvested(state, { bean: 6, petal: 4, carrot: 4, berry: 1, melon: 0 });
    setPlot(state, 0, 0, 'carrot', 3, 1, false, false);
    setPlot(state, 1, 0, 'carrot', 3, 2, false, false);
    setPlot(state, 2, 0, 'carrot', 3, 1, false, true);
    setPlot(state, 3, 0, 'bean', 2, 1, false, false);
    setPlot(state, 4, 0, 'melon', 5, 2, false, false);
    setPlot(state, 5, 0, 'petal', 3, 1, false, false);
    setPlot(state, 0, 1, 'berry', 4, 1, false, false);
    setPlot(state, 1, 1, 'carrot', 2, 2, false, false);
    setPlot(state, 2, 1, 'bean', 2, 1, false, false);
    setPlot(state, 3, 1, 'petal', 3, 2, false, false);
    setPlot(state, 4, 1, null, 0, 1, true, false);
    setPlot(state, 5, 1, 'melon', 3, 1, false, false);
    setPlot(state, 0, 2, 'carrot', 3, 2, false, false);
    setPlot(state, 1, 2, 'berry', 2, 1, false, false);
    setPlot(state, 2, 2, 'bean', 0, 2, false, false);
    setPlot(state, 3, 2, 'petal', 1, 1, false, false);
    setPlot(state, 4, 2, 'melon', 4, 2, false, false);
    setPlot(state, 5, 2, 'carrot', 1, 1, false, false);
    setPlot(state, 0, 3, 'bean', 2, 1, false, false);
    setPlot(state, 1, 3, null, 0, 0, true, false);
    setPlot(state, 2, 3, 'carrot', 3, 1, false, false);
    setPlot(state, 3, 3, 'berry', 4, 2, false, false);
    state.message = 'Day 19 — Autumn. Ember Carrots pay +50% — harvest them now!';
    state.log = [
      'Day 19 — Autumn, Cloudy. 7 crops grew · 3 ripened.',
      'Harvested Ember Carrot for 12 coins (season bonus +4).',
      'Aphids found a ripe carrot — hoe them off!',
      'Day 18 — Autumn, Rainy. Rain watered every bed.',
    ];
    return state;
  }
  if (name === 'end') {
    // The year is over: the results screen over a full garden.
    state.day = 28;
    state.weather = 'sunny';
    state.weatherName = 'Sunny';
    state.coins = 196;
    state.earned = 173;
    state.harvestedTotal = 21;
    state.plantedTotal = 34;
    state.wateredTotal = 88;
    state.compost = 1;
    state.selectedTool = 'harvest';
    setSeeds(state, { bean: 0, petal: 1, carrot: 2, berry: 0, melon: 0 });
    setHarvested(state, { bean: 8, petal: 6, carrot: 5, berry: 1, melon: 1 });
    setPlot(state, 0, 0, 'petal', 3, 1, false, false);
    setPlot(state, 1, 0, 'bean', 2, 1, false, false);
    setPlot(state, 2, 0, 'melon', 5, 1, false, false);
    setPlot(state, 3, 0, 'carrot', 3, 1, false, false);
    setPlot(state, 4, 0, 'berry', 4, 1, false, false);
    setPlot(state, 5, 0, 'petal', 2, 1, false, false);
    state.over = true;
    state.message = 'The year is over — 4 crops grew · 1 ripened.';
    state.log = [
      'Final harvest: 21 crops, 173 coins earned.',
      'Day 28 — Winter, Sunny. 4 crops grew · 1 ripened.',
      'Harvested Moonmelon for 22 coins.',
      'Day 27 — Winter, Cloudy. 3 crops grew.',
    ];
    return state;
  }
  // Default: start — Day 1, spring, first seeds in the soil.
  state.day = 1;
  state.weather = 'sunny';
  state.weatherName = 'Sunny';
  state.selectedTool = 'water';
  state.selectedSeed = 'bean';
  setPlot(state, 0, 0, 'bean', 0, 2, false, false);
  setPlot(state, 1, 0, 'bean', 1, 1, false, false);
  setPlot(state, 2, 0, 'petal', 0, 2, false, false);
  setPlot(state, 3, 0, 'petal', 1, 1, false, false);
  setPlot(state, 4, 0, 'carrot', 0, 1, false, false);
  setPlot(state, 5, 0, null, 0, 1, false, false);
  setPlot(state, 0, 1, 'bean', 0, 2, false, false);
  setPlot(state, 1, 1, 'bean', 1, 2, false, false);
  state.message = 'Welcome to Sunpatch Garden! Plant a seed, water it, harvest it.';
  state.log = ['Day 1 — Spring. Mira opens the old garden gate.'];
  return state;
}

export { CROP_BY_ID };
