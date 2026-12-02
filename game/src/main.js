// Sunpatch Garden — boot: canvas, loop, mouse, and screenshot scenes.
// A plain module script: no build step, no network, no library.
import { CANVAS_WIDTH, CANVAS_HEIGHT } from './config.js';
import { createGarden } from './state.js';
import { drawGame } from './render.js';
import { handleClick, handleKey, hoverAt } from './input.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed') || '20261201');

let state = shotName ? stageShot(shotName, seedParam) : createGarden(20261201);
let hover = null;
let mouse = null;

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH,
    y: ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT,
  };
}

canvas.addEventListener('mousemove', (event) => {
  const p = canvasPoint(event);
  mouse = p;
  hover = hoverAt(p.x, p.y);
});

canvas.addEventListener('mouseleave', () => {
  hover = null;
  mouse = null;
});

canvas.addEventListener('click', (event) => {
  const p = canvasPoint(event);
  handleClick(state, p.x, p.y);
});

window.addEventListener('keydown', (event) => {
  if (event.key === ' ') event.preventDefault();
  handleKey(state, event.key);
});

window.addEventListener('sunpatch-restart', () => {
  state = createGarden(20261201);
});

function announce() {
  if (!status) return;
  status.textContent = `Day ${state.day} of 28. ${state.coins} coins. ${state.message}`;
}

let lastAnnounce = '';
function frame(time) {
  drawGame(ctx, state, hover, mouse, time);
  if (state.message !== lastAnnounce) {
    lastAnnounce = state.message;
    announce();
  }
  window.requestAnimationFrame(frame);
}

drawGame(ctx, state, hover, mouse, 0);
announce();
window.__sunpatchReady = true;
window.requestAnimationFrame(frame);
