// Screenshot scenes behind ?shot=cover|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of days, steered by a
// simple autopilot (plant empty beds, water everything, clear pests), so the
// frame is what a real game looks like and the same seed always gives the
// same frame.
import { CROPS } from './config.js';
import { bedRect } from './render.js';

function autopilotDay(world) {
  const state = world.state;
  // Harvest what's ripe first, so the basket and the harvest count grow
  // through the season instead of staying at zero.
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const bed = world.bedAt(col, row);
      if (bed.crop >= 0 && world.isRipe(bed)) world.harvestAt(col, row);
    }
  }
  // Every fourth morning the autopilot takes the basket to market, so
  // coins and earnings grow through the season instead of piling up unsold.
  if (world.state.day % 4 === 0) {
    for (let i = 0; i < CROPS.length; i += 1) {
      while (world.state.produce[i] > 0) world.sellProduce(i);
    }
  }
  // Start the crop rotation on a different crop each day, so no one seed
  // is always spent first and the seed counts stay balanced.
  let crop = world.state.day % CROPS.length;
  for (let row = 0; row < 4; row += 1) {
    for (let col = 0; col < 8; col += 1) {
      const bed = world.bedAt(col, row);
      if (bed.crop < 0) {
        // Leave roughly one bed in five unplanted, rotating by day: a real
        // garden is never all-planted at once, and the seed purse stays
        // visibly stocked instead of reading empty in the screenshots.
        if ((col + row + world.state.day) % 5 === 0) continue;
        // Skip the priciest seed on some beds so stages stay visibly mixed.
        if (state.seeds[crop] <= 0) world.buySeed(crop);
        world.plantAt(col, row, crop);
        crop = (crop + 1) % CROPS.length;
      } else if (bed.pest || bed.weed) {
        world.clearAt(col, row);
      }
      world.waterAt(col, row);
    }
  }
  world.endDay();
}

function centreOf(col, row) {
  const rect = bedRect(col, row);
  return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
}

export function stageShot(name, world) {
  world.reset();
  // A realistic purse for the autopilot: enough to stock the first beds,
  // then harvest income funds the rest of the season.
  world.state.coins = 150;
  world.state.seeds = CROPS.map(() => 10);
  if (name === 'play') {
    for (let day = 0; day < 11; day += 1) autopilotDay(world);
    return { screen: 'play', best: 0, tool: 'harvest', seed: 2, mouse: centreOf(1, 0) };
  }
  if (name === 'end') {
    for (let day = 0; day < 27; day += 1) autopilotDay(world);
    world.endDay();
    return { screen: 'over', best: world.score(), tool: 'plant', seed: 0, mouse: { x: -1, y: -1 } };
  }
  for (let day = 0; day < 3; day += 1) autopilotDay(world);
  return { screen: 'play', best: 0, tool: 'water', seed: 0, mouse: centreOf(3, 1) };
}
