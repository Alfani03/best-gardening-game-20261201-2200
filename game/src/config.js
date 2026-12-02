// Sunpatch Garden — game tuning: crops, seasons, tools and economy.
// Every number the rules use lives here, so balancing is one file.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 800;
export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const TOTAL_DAYS = DAYS_PER_SEASON * SEASON_COUNT;
export const START_COINS = 30;
export const GOAL_COINS = 150;

export const SEASONS = [
  { id: 'spring', name: 'Spring', color: '#7ec850', light: '#e8f7d9', days: 'Days 1-7' },
  { id: 'summer', name: 'Summer', color: '#f2b705', light: '#fdf3cf', days: 'Days 8-14' },
  { id: 'autumn', name: 'Autumn', color: '#e07b39', light: '#fdeeda', days: 'Days 15-21' },
  { id: 'winter', name: 'Winter', color: '#7fb3d5', light: '#e2eef7', days: 'Days 22-28' },
];

// Crops: cost to buy one seed, days of watered growth to ripen, base sell
// price, and the season that pays a 50% bonus. Schedules differ on purpose:
// Sproutbean is fast and cheap, Moonmelon is slow and rich.
export const CROPS = [
  { id: 'bean', name: 'Sproutbean', cost: 2, sell: 5, growDays: 2, bonusSeason: null, leaf: '#3f9e4d', fruit: '#7ed957', blurb: 'Fast & cheap' },
  { id: 'petal', name: 'Sunpetal', cost: 4, sell: 10, growDays: 3, bonusSeason: 'summer', leaf: '#2f8f3a', fruit: '#ffb703', blurb: 'Summer star' },
  { id: 'carrot', name: 'Ember Carrot', cost: 3, sell: 8, growDays: 3, bonusSeason: 'autumn', leaf: '#4c9a2a', fruit: '#ff7b24', blurb: 'Autumn ember' },
  { id: 'berry', name: 'Dewberry', cost: 5, sell: 14, growDays: 4, bonusSeason: 'spring', leaf: '#5b7d3a', fruit: '#8e44ad', blurb: 'Spring jewel' },
  { id: 'melon', name: 'Moonmelon', cost: 8, sell: 22, growDays: 5, bonusSeason: 'summer', leaf: '#2e7d32', fruit: '#b8e986', blurb: 'Slow & rich' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

export const TOOLS = [
  { id: 'plant', name: 'Plant', key: '1', hint: 'Click a bed to plant the chosen seed' },
  { id: 'water', name: 'Watering Can', key: '2', hint: 'Click a bed to water it (crops only grow when damp)' },
  { id: 'hoe', name: 'Hoe', key: '3', hint: 'Click a weed or aphids to clear them' },
  { id: 'compost', name: 'Compost', key: '4', hint: 'Click a growing crop to feed it +1 growth day' },
  { id: 'harvest', name: 'Harvest', key: '5', hint: 'Click a glowing ripe crop to pick it' },
];

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', effect: 'Crops grow as watered' },
  { id: 'rain', name: 'Rainy', effect: 'Rain waters every bed +1' },
  { id: 'cloud', name: 'Cloudy', effect: 'Soil dries slowly' },
  { id: 'dry', name: 'Dry Spell', effect: 'Soil dries an extra step' },
];

export function seasonOfDay(day) {
  return SEASONS[Math.min(SEASON_COUNT - 1, Math.floor((day - 1) / DAYS_PER_SEASON))];
}

export function seasonBonus(crop, day) {
  if (!crop.bonusSeason) return 0;
  return seasonOfDay(day).id === crop.bonusSeason ? Math.round(crop.sell / 2) : 0;
}

export function sellPrice(crop, day) {
  return crop.sell + seasonBonus(crop, day);
}
