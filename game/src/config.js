// Sunpetal Acres — crop, season and tuning data.
// One clear job: everything the world and renderer need to know about a
// crop or a season lives here, so balancing never touches game logic.
export const CANVAS_WIDTH = 1280;
export const CANVAS_HEIGHT = 720;
export const GRID_COLS = 8;
export const GRID_ROWS = 4;
export const START_COINS = 42;
export const DAYS_PER_SEASON = 7;
export const SEASON_COUNT = 4;
export const SEASONS = [
  { name: 'Spring', short: 'SPR', sky: '#bfe8c9', soil: '#7a5230', accent: '#3f9e57', leaf: '#57b368' },
  { name: 'Summer', short: 'SUM', sky: '#ffe9a8', soil: '#8a5a33', accent: '#e08a1e', leaf: '#2f9e4f' },
  { name: 'Autumn', short: 'AUT', sky: '#ffd9a0', soil: '#7c4a28', accent: '#c25e1e', leaf: '#d97b2b' },
  { name: 'Winter', short: 'WIN', sky: '#dfeef7', soil: '#6b4a35', accent: '#4a7fa5', leaf: '#7fae8a' },
];
// Crops pay off on different schedules: fast cheap ones fund the slow rich ones.
// favourite is the season that pays +50% at market; winter halves growth.
export const CROPS = [
  { id: 'sunpetal', name: 'Sunpetal', seedCost: 3, growDays: 2, sell: 8, favourite: 1, colour: '#f2c230', petal: '#ffd94d', leaf: '#3f9e57', shape: 'flower' },
  { id: 'embercarrot', name: 'Ember Carrot', seedCost: 5, growDays: 3, sell: 14, favourite: 2, colour: '#e86a1e', petal: '#ff8c42', leaf: '#2f7d43', shape: 'root' },
  { id: 'dewberry', name: 'Dewberry', seedCost: 7, growDays: 4, sell: 20, favourite: 0, colour: '#7a5cff', petal: '#9b7bff', leaf: '#3f9e57', shape: 'berry' },
  { id: 'moonmelon', name: 'Moonmelon', seedCost: 9, growDays: 5, sell: 30, favourite: 2, colour: '#3fae6a', petal: '#7ed491', leaf: '#2f7d43', shape: 'melon' },
  { id: 'starsquash', name: 'Star Squash', seedCost: 12, growDays: 6, sell: 42, favourite: 1, colour: '#f2a007', petal: '#ffc53d', leaf: '#57b368', shape: 'squash' },
];
export const TOOLS = ['plant', 'water', 'harvest', 'clear'];
export const TOOL_NAMES = { plant: 'Plant', water: 'Water', harvest: 'Harvest', clear: 'Trowel' };
export const STEP = 1 / 60;
export const BEST_KEY = 'sunpetal-acres-best';
