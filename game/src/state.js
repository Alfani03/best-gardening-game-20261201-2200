// Sunpatch Garden — the garden itself: state, planting, watering,
// harvesting, weeds, aphids, weather and the day cycle.
// The renderer only draws this state; it never changes it.
import {
  COLS, ROWS, PLOT_COUNT, TOTAL_DAYS, START_COINS, GOAL_COINS,
  CROPS, CROP_BY_ID, SEASONS, seasonOfDay, sellPrice,
} from './config.js';
import { makeRandom, pickRandom } from './random.js';

export const STAGE_SEED = 0;
export const STAGE_SPROUT = 1;
export const STAGE_GROWING = 2;
export const STAGE_MATURE = 3;
export const STAGE_READY = 4;

export function stageOfPlot(plot) {
  if (!plot.crop) return -1;
  if (plot.growth >= CROP_BY_ID[plot.crop].growDays) return STAGE_READY;
  const crop = CROP_BY_ID[plot.crop];
  const ratio = plot.growth / crop.growDays;
  if (ratio <= 0) return STAGE_SEED;
  if (ratio < 0.4) return STAGE_SPROUT;
  if (ratio < 0.75) return STAGE_GROWING;
  return STAGE_MATURE;
}

export function emptyPlot() {
  return { crop: null, growth: 0, moisture: 0, weed: false, aphid: false };
}

export function createGarden(seed) {
  const random = makeRandom(seed || 20261201);
  const plots = [];
  for (let i = 0; i < PLOT_COUNT; i += 1) plots.push(emptyPlot());
  return {
    seed: seed || 20261201,
    random,
    day: 1,
    coins: START_COINS,
    earned: 0,
    harvestedTotal: 0,
    plantedTotal: 0,
    wateredTotal: 0,
    seeds: { bean: 3, petal: 3, carrot: 1, berry: 0, melon: 0 },
    harvested: { bean: 0, petal: 0, carrot: 0, berry: 0, melon: 0 },
    compost: 1,
    plots,
    weather: 'sunny',
    weatherName: 'Sunny',
    selectedTool: 'water',
    selectedSeed: 'bean',
    message: 'Welcome to Sunpatch Garden! Plant a seed, water it, harvest it.',
    log: ['Day 1 — Spring. Mira opens the old garden gate.'],
    over: false,
    started: false,
    muted: false,
    showHelp: false,
    lastEvent: null,
  };
}

export function seasonName(state) {
  return seasonOfDay(state.day).name;
}

export function plotAt(state, col, row) {
  if (col < 0 || col >= COLS || row < 0 || row >= ROWS) return null;
  return state.plots[row * COLS + col];
}

export function readyCount(state) {
  return state.plots.filter((p) => p.crop && stageOfPlot(p) === STAGE_READY).length;
}

export function growingCount(state) {
  return state.plots.filter((p) => p.crop && stageOfPlot(p) < STAGE_READY).length;
}

function say(state, text) {
  state.message = text;
  state.log.push(text);
  if (state.log.length > 6) state.log.shift();
}

export function buySeed(state, cropId) {
  const crop = CROP_BY_ID[cropId];
  if (!crop) return { ok: false, reason: 'no-crop' };
  if (state.coins < crop.cost) {
    say(state, `Not enough coins for a ${crop.name} seed (${crop.cost} coins).`);
    return { ok: false, reason: 'no-coins' };
  }
  state.coins -= crop.cost;
  state.seeds[cropId] += 1;
  state.selectedSeed = cropId;
  say(state, `Bought 1 ${crop.name} seed for ${crop.cost} coins. Click a bed to plant it.`);
  return { ok: true };
}

export function plantSeed(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'no-plot' };
  if (plot.crop) {
    say(state, 'That bed is already planted.');
    return { ok: false, reason: 'occupied' };
  }
  if (plot.weed) {
    say(state, 'Clear the weed with the Hoe first.');
    return { ok: false, reason: 'weed' };
  }
  const cropId = state.selectedSeed;
  if ((state.seeds[cropId] || 0) <= 0) {
    say(state, `No ${CROP_BY_ID[cropId].name} seeds left — buy one in the seed shop.`);
    return { ok: false, reason: 'no-seed' };
  }
  state.seeds[cropId] -= 1;
  plot.crop = cropId;
  plot.growth = 0;
  plot.moisture = Math.max(plot.moisture, 1);
  state.plantedTotal += 1;
  say(state, `Planted ${CROP_BY_ID[cropId].name}. Water it so it grows overnight.`);
  return { ok: true, crop: cropId };
}

export function waterPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'no-plot' };
  if (plot.moisture >= 2) {
    say(state, 'That bed is already soaked.');
    return { ok: false, reason: 'soaked' };
  }
  plot.moisture += 1;
  state.wateredTotal += 1;
  if (plot.crop) say(state, `Watered the ${CROP_BY_ID[plot.crop].name}. It will grow tonight.`);
  else say(state, 'Watered an empty bed — damp soil is ready for seeds.');
  return { ok: true };
}

export function hoePlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'no-plot' };
  if (plot.aphid) {
    plot.aphid = false;
    state.compost += 1;
    say(state, 'Brushed the aphids off — and gained 1 compost.');
    return { ok: true, cleared: 'aphid' };
  }
  if (plot.weed) {
    plot.weed = false;
    state.compost += 1;
    say(state, 'Pulled the weed — and gained 1 compost.');
    return { ok: true, cleared: 'weed' };
  }
  if (plot.crop) {
    say(state, 'Nothing to hoe here — this crop is fine.');
    return { ok: false, reason: 'nothing' };
  }
  say(state, 'Hoed the empty bed. Nice and tidy.');
  return { ok: true, cleared: 'soil' };
}

export function compostPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'no-plot' };
  if (state.compost <= 0) {
    say(state, 'No compost left — clear weeds or aphids to earn more.');
    return { ok: false, reason: 'no-compost' };
  }
  if (!plot.crop || stageOfPlot(plot) === STAGE_READY) {
    say(state, 'Compost only helps a crop that is still growing.');
    return { ok: false, reason: 'no-crop' };
  }
  state.compost -= 1;
  plot.growth += 1;
  plot.moisture = Math.max(plot.moisture, 1);
  say(state, `Fed the ${CROP_BY_ID[plot.crop].name} compost — it surged a whole day ahead.`);
  return { ok: true };
}

export function harvestPlot(state, col, row) {
  const plot = plotAt(state, col, row);
  if (!plot) return { ok: false, reason: 'no-plot' };
  if (!plot.crop) {
    say(state, 'Nothing to harvest in this bed.');
    return { ok: false, reason: 'empty' };
  }
  if (stageOfPlot(plot) !== STAGE_READY) {
    say(state, `The ${CROP_BY_ID[plot.crop].name} is not ripe yet — let it grow.`);
    return { ok: false, reason: 'unripe' };
  }
  const crop = CROP_BY_ID[plot.crop];
  let price = sellPrice(crop, state.day);
  if (plot.aphid) price = Math.max(1, Math.floor(price / 2));
  state.coins += price;
  state.earned += price;
  state.harvested[crop.id] += 1;
  state.harvestedTotal += 1;
  const bonus = price > crop.sell ? ` (season bonus +${price - crop.sell})` : '';
  say(state, `Harvested ${crop.name} for ${price} coins${bonus}.`);
  state.plots[row * COLS + col] = { ...emptyPlot(), moisture: plot.moisture };
  return { ok: true, crop: crop.id, price };
}

function rollWeather(state) {
  const roll = state.random();
  let id = 'sunny';
  if (roll < 0.2) id = 'rain';
  else if (roll < 0.45) id = 'cloud';
  else if (roll < 0.58) id = 'dry';
  state.weather = id;
  state.weatherName = id === 'rain' ? 'Rainy' : id === 'cloud' ? 'Cloudy' : id === 'dry' ? 'Dry Spell' : 'Sunny';
  return id;
}

export function endDay(state) {
  if (state.over) return { ok: false, reason: 'over' };
  const weather = rollWeather(state);
  let grown = 0;
  let ripened = 0;
  let thirsty = 0;
  for (const plot of state.plots) {
    // A crop grows overnight only when its soil is damp and no weed
    // is choking it; dry soil makes it wait a day.
    if (plot.crop && !plot.weed) {
      if (plot.moisture > 0) {
        const before = stageOfPlot(plot);
        plot.growth += 1;
        grown += 1;
        if (before !== STAGE_READY && stageOfPlot(plot) === STAGE_READY) ripened += 1;
      } else {
        thirsty += 1;
      }
    }
    // Moisture carries between days: rain soaks (+1, no drying), a dry
    // spell parches (-2), sun dries (-1), cloud holds (0).
    if (weather === 'rain') plot.moisture = Math.min(2, plot.moisture + 1);
    else if (weather === 'dry') plot.moisture = Math.max(0, plot.moisture - 2);
    else if (weather === 'sunny') plot.moisture = Math.max(0, plot.moisture - 1);
  }
  // Weeds creep in overnight; aphids sometimes find a ripe crop.
  const weedRolls = 1 + (state.random() < 0.35 ? 1 : 0);
  for (let i = 0; i < weedRolls; i += 1) {
    const plot = state.plots[Math.floor(state.random() * PLOT_COUNT)];
    if (!plot.weed && !plot.crop) plot.weed = true;
  }
  if (state.random() < 0.3) {
    const ripe = state.plots.filter((p) => p.crop && stageOfPlot(p) === STAGE_READY && !p.aphid);
    if (ripe.length > 0) {
      ripe[Math.floor(state.random() * ripe.length)].aphid = true;
      state.lastEvent = 'aphids';
    }
  }
  state.day += 1;
  const bits = [];
  bits.push(`${grown} crop${grown === 1 ? '' : 's'} grew`);
  if (ripened > 0) bits.push(`${ripened} ripened`);
  if (thirsty > 0) bits.push(`${thirsty} stayed thirsty (dry soil)`);
  if (weather === 'rain') bits.push('rain watered every bed');
  const summary = bits.join(' · ');
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.day = TOTAL_DAYS;
    say(state, `The year is over — ${summary}.`);
    state.log.push(`Final harvest: ${state.harvestedTotal} crops, ${state.earned} coins earned.`);
  } else {
    const season = seasonOfDay(state.day);
    say(state, `Day ${state.day} — ${season.name}, ${state.weatherName}. ${summary}.`);
  }
  return { ok: true, weather, grown, ripened };
}

export function gardenRating(state) {
  if (state.earned >= 260) return { title: 'Sunpatch Legend', stars: 5 };
  if (state.earned >= 200) return { title: 'Master Gardener', stars: 4 };
  if (state.earned >= GOAL_COINS) return { title: 'Bloom Keeper', stars: 3 };
  if (state.earned >= 90) return { title: 'Sprout Tender', stars: 2 };
  return { title: 'First Seedling', stars: 1 };
}

export function bestCrop(state) {
  let best = null;
  for (const crop of CROPS) {
    if (!best || state.harvested[crop.id] > state.harvested[best.id]) best = crop;
  }
  return best;
}

export { SEASONS };
