// The garden's state and rules: planting, watering, growth, pests, days,
// seasons and the market. No drawing and no input lives here.
import { CROPS, DAYS_PER_SEASON, GRID_COLS, GRID_ROWS, SEASON_COUNT, START_COINS } from './config.js';

export const EVENT_NONE = 0;
export const EVENT_PLANT = 1;
export const EVENT_WATER = 2;
export const EVENT_HARVEST = 4;
export const EVENT_COIN = 8;
export const EVENT_DAY = 16;
export const EVENT_SEASON = 32;
export const EVENT_OVER = 64;
export const EVENT_PEST = 128;

export function emptyBed() {
  return { crop: -1, growth: 0, water: 0, pest: false, weed: false };
}

export function createWorld(random) {
  const state = freshState();
  function freshState() {
    return {
      day: 1,
      coins: START_COINS,
      seeds: CROPS.map(() => 2),
      produce: CROPS.map(() => 0),
      harvested: 0,
      earned: 0,
      planted: 0,
      watered: 0,
      beds: Array.from({ length: GRID_COLS * GRID_ROWS }, () => emptyBed()),
      message: 'Pick a seed, then click a bed to plant it.',
      over: false,
    };
  }
  function seasonIndex() {
    return Math.floor((state.day - 1) / DAYS_PER_SEASON) % SEASON_COUNT;
  }
  function dayInSeason() {
    return ((state.day - 1) % DAYS_PER_SEASON) + 1;
  }
  function totalDays() {
    return DAYS_PER_SEASON * SEASON_COUNT;
  }
  function bedAt(col, row) {
    if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return null;
    return state.beds[row * GRID_COLS + col];
  }
  function seasonBonus(crop) {
    return crop.favourite === seasonIndex() ? 1.5 : 1;
  }
  function sellPrice(cropIndex) {
    const crop = CROPS[cropIndex];
    return Math.round(crop.sell * seasonBonus(crop));
  }
  function buySeed(cropIndex) {
    const crop = CROPS[cropIndex];
    if (state.coins < crop.seedCost) {
      state.message = `Not enough coins for ${crop.name} seeds (${crop.seedCost}c).`;
      return false;
    }
    state.coins -= crop.seedCost;
    state.seeds[cropIndex] += 1;
    state.message = `Bought 1 ${crop.name} seed for ${crop.seedCost}c.`;
    return true;
  }
  function plantAt(col, row, cropIndex) {
    const bed = bedAt(col, row);
    if (!bed || bed.crop >= 0) return EVENT_NONE;
    if (state.seeds[cropIndex] <= 0) {
      state.message = `No ${CROPS[cropIndex].name} seeds left — buy more below.`;
      return EVENT_NONE;
    }
    state.seeds[cropIndex] -= 1;
    bed.crop = cropIndex;
    bed.growth = 0;
    bed.water = 1;
    state.planted += 1;
    state.message = `Planted ${CROPS[cropIndex].name}. Water it every day so it grows.`;
    return EVENT_PLANT;
  }
  function waterAt(col, row) {
    const bed = bedAt(col, row);
    if (!bed || bed.crop < 0) return EVENT_NONE;
    if (bed.water >= 2) {
      state.message = 'That bed is already soaked.';
      return EVENT_NONE;
    }
    bed.water = 2;
    state.watered += 1;
    state.message = 'Watered. Moist soil carries into tomorrow.';
    return EVENT_WATER;
  }
  function isRipe(bed) {
    return bed.crop >= 0 && bed.growth >= CROPS[bed.crop].growDays;
  }
  function harvestAt(col, row) {
    const bed = bedAt(col, row);
    if (!bed || !isRipe(bed)) return EVENT_NONE;
    const cropIndex = bed.crop;
    // Harvest goes into the basket, not straight into coins: selling it
    // from the basket is a separate choice, at the season's market price.
    state.produce[cropIndex] += 1;
    state.harvested += 1;
    state.message = `Harvested ${CROPS[cropIndex].name} into your basket — click it there to sell.`;
    state.beds[row * GRID_COLS + col] = emptyBed();
    return EVENT_HARVEST;
  }
  function clearAt(col, row) {
    const bed = bedAt(col, row);
    if (!bed || (!bed.pest && !bed.weed)) return EVENT_NONE;
    bed.pest = false;
    bed.weed = false;
    state.message = 'Cleared with the trowel. The bed can breathe again.';
    return EVENT_PLANT;
  }
  function sellProduce(cropIndex) {
    if (state.produce[cropIndex] <= 0) return EVENT_NONE;
    const price = sellPrice(cropIndex);
    state.produce[cropIndex] -= 1;
    state.coins += price;
    state.earned += price;
    state.message = `Sold 1 ${CROPS[cropIndex].name} from the basket for ${price}c.`;
    return EVENT_COIN;
  }
  function endDay() {
    if (state.over) return EVENT_NONE;
    let grew = 0;
    let events = EVENT_DAY;
    const winter = seasonIndex() === 3;
    for (const bed of state.beds) {
      if (bed.crop < 0) continue;
      if (bed.pest || bed.weed) continue;
      if (bed.water > 0) {
        bed.growth += winter ? 0.5 : 1;
        bed.water -= 1;
        grew += 1;
      }
    }
    // A dry night invites trouble on a random planted bed.
    if (random.chance(0.35)) {
      const planted = state.beds.filter((b) => b.crop >= 0 && !b.pest && !b.weed);
      if (planted.length > 0) {
        const bed = random.pick(planted);
        if (random.chance(0.5)) bed.pest = true; else bed.weed = true;
        events |= EVENT_PEST;
      }
    }
    state.day += 1;
    if (state.day > totalDays()) {
      state.over = true;
      state.day = totalDays();
      state.message = `Season done! ${state.harvested} crops harvested, ${state.earned}c earned.`;
      return events | EVENT_OVER;
    }
    if (dayInSeason() === 1) {
      events |= EVENT_SEASON;
      state.message = `A new season begins — check which crop it favours.`;
    } else {
      state.message = grew > 0 ? `Day ${state.day}: ${grew} plants grew overnight.` : `Day ${state.day}: thirsty plants did not grow. Water them!`;
    }
    return events;
  }
  function score() {
    return state.coins + state.earned + state.harvested * 5;
  }
  function reset() {
    const next = freshState();
    Object.assign(state, next);
  }
  return {
    state, seasonIndex, dayInSeason, totalDays, bedAt, sellPrice, seasonBonus,
    buySeed, plantAt, waterAt, harvestAt, clearAt, sellProduce, endDay, isRipe, score, reset,
  };
}
