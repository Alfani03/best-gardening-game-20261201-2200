// Boot and the one loop for Sunpetal Acres. Clicks are routed by where they
// land: a bed uses the tool in hand, a seed card buys that seed, the basket
// sells produce, the tool row switches tools, End Day advances the garden.
//
// ?seed=N fixes the pest pattern. ?shot=cover|play|end (with &seed=N) stages
// that scene instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { BEST_KEY } from './config.js';
import { createRandom } from './random.js';
import { createWorld, EVENT_COIN, EVENT_HARVEST, EVENT_OVER, EVENT_PLANT, EVENT_WATER } from './world.js';
import { ACTION_CONFIRM, ACTION_END_DAY, ACTION_MUTE, ACTION_PAUSE, createInput } from './input.js';
import { createAudio } from './audio.js';
import { bedCellAt, createRenderer, endDayAt, produceAt, SCREEN_OVER, SCREEN_PAUSED, SCREEN_PLAY, SCREEN_TITLE, seedCardAt, toolAt } from './render.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const world = createWorld(createRandom(seed));
const renderer = createRenderer(canvas);
const audio = createAudio();

function readBest() {
  try { return Number.parseInt(window.localStorage.getItem(BEST_KEY) ?? '0', 10) || 0; } catch { return 0; }
}
function saveBest(value) {
  try { window.localStorage.setItem(BEST_KEY, String(value)); } catch { /* private windows: best lasts this visit only */ }
}

function runShot(name) {
  const scene = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(world.state, world, scene.screen, scene.tool, scene.seed, scene.mouse, scene.best);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas);
  let screen = SCREEN_TITLE;
  let best = readBest();
  let started = false;

  function announce(message) { status.textContent = message; }
  function playSound(events) {
    if (events & EVENT_HARVEST) audio.harvest();
    else if (events & EVENT_WATER) audio.water();
    else if (events & EVENT_PLANT) audio.plant();
    else if (events & EVENT_COIN) audio.coin();
  }
  function startGame() {
    world.reset();
    screen = SCREEN_PLAY;
    if (!started) { audio.startMusic(); started = true; }
    announce('Playing. Plant seeds, water them, harvest when ripe.');
  }
  function endGame() {
    screen = SCREEN_OVER;
    audio.bell();
    if (world.score() > best) { best = world.score(); saveBest(best); }
    announce(`Season complete. Score ${world.score()}. Best ${best}.`);
  }
  function useToolAt(point) {
    const state = world.state;
    const cell = bedCellAt(point.x, point.y);
    if (cell) {
      let events = 0;
      if (input.tool === 'plant') events = world.plantAt(cell.col, cell.row, input.seed);
      else if (input.tool === 'water') events = world.waterAt(cell.col, cell.row);
      else if (input.tool === 'harvest') events = world.harvestAt(cell.col, cell.row);
      else events = world.clearAt(cell.col, cell.row);
      if (events === 0) audio.error();
      else playSound(events);
      return;
    }
    const card = seedCardAt(point.x, point.y);
    if (card >= 0) {
      input.setSeed(card);
      if (world.buySeed(card)) audio.coin(); else audio.error();
      return;
    }
    const produce = produceAt(point.x, point.y);
    if (produce >= 0) {
      if (world.sellProduce(produce)) audio.coin(); else audio.error();
      return;
    }
    const tool = toolAt(point.x, point.y);
    if (tool) { input.setTool(tool); return; }
    if (endDayAt(point.x, point.y)) {
      const events = world.endDay();
      audio.bell();
      if (events & EVENT_OVER) endGame();
    }
  }
  function frame() {
    requestAnimationFrame(frame);
    const actions = input.takeActions();
    if (actions & ACTION_MUTE) { const muted = audio.toggleMute(); announce(muted ? 'Muted.' : 'Sound on.'); }
    if (actions & ACTION_PAUSE && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
    else if (actions & (ACTION_PAUSE | ACTION_CONFIRM) && screen === SCREEN_PAUSED) { screen = SCREEN_PLAY; announce('Playing.'); }
    else if (actions & ACTION_CONFIRM && (screen === SCREEN_TITLE || screen === SCREEN_OVER)) startGame();
    else if (actions & ACTION_END_DAY && screen === SCREEN_PLAY) {
      const events = world.endDay();
      audio.bell();
      if (events & EVENT_OVER) endGame();
    }
    const click = input.takeClick();
    if (click) {
      if (screen === SCREEN_TITLE || screen === SCREEN_OVER) startGame();
      else if (screen === SCREEN_PAUSED) screen = SCREEN_PLAY;
      else if (screen === SCREEN_PLAY) useToolAt(click);
    }
    renderer.draw(world.state, world, screen, input.tool, input.seed, { x: input.mouseX, y: input.mouseY }, best);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && screen === SCREEN_PLAY) { screen = SCREEN_PAUSED; announce('Paused.'); }
  });
  announce('Sunpetal Acres. Press Enter or click to start.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
