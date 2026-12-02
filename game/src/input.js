// Sunpatch Garden — keyboard and mouse: tools, beds, shop, buttons.
// Input never touches the canvas pixels directly; it asks the renderer
// where things are (LAYOUT, plotRect) and calls state.js to act.
import { COLS, ROWS, CROPS, TOOLS } from './config.js';
import { buySeed, plantSeed, waterPlot, hoePlot, compostPlot, harvestPlot, endDay } from './state.js';
import { LAYOUT, plotRect } from './render.js';
import { playPlant, playWater, playHarvest, playCoin, playError, playDay, unlockAudio, startMusic } from './audio.js';

function pointIn(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function plotAtPoint(x, y) {
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      if (pointIn(plotRect(col, row), x, y)) return { col, row };
    }
  }
  return null;
}

function toolAtPoint(state, x, y) {
  const p = LAYOUT.leftPanel;
  let ty = p.y + 34;
  for (const tool of TOOLS) {
    if (pointIn({ x: p.x + 8, y: ty, w: p.w - 16, h: 44 }, x, y)) return tool.id;
    ty += 50;
  }
  return null;
}

function seedAtPoint(state, x, y) {
  const p = LAYOUT.leftPanel;
  let sy = p.y + 400 + 14;
  for (const crop of CROPS) {
    if (pointIn({ x: p.x + 8, y: sy, w: p.w - 16, h: 40 }, x, y)) return crop.id;
    sy += 46;
  }
  return null;
}

function useToolOnPlot(state, col, row) {
  const tool = state.selectedTool;
  let result;
  if (tool === 'plant') result = plantSeed(state, col, row);
  else if (tool === 'water') result = waterPlot(state, col, row);
  else if (tool === 'hoe') result = hoePlot(state, col, row);
  else if (tool === 'compost') result = compostPlot(state, col, row);
  else result = harvestPlot(state, col, row);
  if (result.ok) {
    if (tool === 'plant') playPlant(state);
    else if (tool === 'water') playWater(state);
    else if (tool === 'harvest') {
      playHarvest(state);
      playCoin(state);
    } else if (tool === 'hoe' && result.cleared) playCoin(state);
    else if (tool === 'compost') playPlant(state);
  } else {
    playError(state);
  }
  return result;
}

export function handleClick(state, x, y) {
  unlockAudio();
  startMusic(state);
  state.started = true;
  if (state.over) return;
  if (pointIn(LAYOUT.mute, x, y)) {
    state.muted = !state.muted;
    return;
  }
  if (pointIn(LAYOUT.help, x, y)) {
    state.showHelp = !state.showHelp;
    return;
  }
  if (pointIn(LAYOUT.restart, x, y)) {
    window.dispatchEvent(new CustomEvent('sunpatch-restart'));
    return;
  }
  if (state.showHelp) {
    state.showHelp = false;
    return;
  }
  if (pointIn(LAYOUT.endDay, x, y)) {
    const result = endDay(state);
    if (result.ok) playDay(state);
    return;
  }
  const tool = toolAtPoint(state, x, y);
  if (tool) {
    state.selectedTool = tool;
    return;
  }
  const seed = seedAtPoint(state, x, y);
  if (seed) {
    // Clicking a seed you already own selects it; clicking one you do
    // not own buys one seed (and selects it).
    if ((state.seeds[seed] || 0) > 0) {
      state.selectedSeed = seed;
      state.selectedTool = 'plant';
    } else {
      const bought = buySeed(state, seed);
      if (bought.ok) {
        state.selectedTool = 'plant';
        playCoin(state);
      } else playError(state);
    }
    return;
  }
  const plot = plotAtPoint(x, y);
  if (plot) useToolOnPlot(state, plot.col, plot.row);
}

export function handleKey(state, key) {
  const k = key.toLowerCase();
  if (k === 'm') {
    state.muted = !state.muted;
    return;
  }
  if (k === 'h') {
    state.showHelp = !state.showHelp;
    return;
  }
  if (k === 'r') {
    window.dispatchEvent(new CustomEvent('sunpatch-restart'));
    return;
  }
  if (state.over || state.showHelp) return;
  if (k === ' ') {
    const result = endDay(state);
    if (result.ok) playDay(state);
    return;
  }
  const tool = TOOLS.find((t) => t.key === k);
  if (tool) state.selectedTool = tool.id;
}

export function hoverAt(x, y) {
  return plotAtPoint(x, y);
}
