// Mouse and keyboard input: which bed the pointer is over, which tool is
// in hand, and one-shot actions (end day, pause, mute, seed choice).
import { CROPS, TOOLS } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_END_DAY = 4;
export const ACTION_MUTE = 8;

export function createInput(canvas) {
  let actions = 0;
  let tool = 'plant';
  let seed = 0;
  let mouseX = -1;
  let mouseY = -1;
  let clicked = false;
  let clickX = 0;
  let clickY = 0;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * (canvas.width / rect.width),
      y: (event.clientY - rect.top) * (canvas.height / rect.height),
    };
  }
  canvas.addEventListener('pointermove', (event) => {
    const point = canvasPoint(event);
    mouseX = point.x;
    mouseY = point.y;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const point = canvasPoint(event);
    mouseX = point.x;
    mouseY = point.y;
    clickX = point.x;
    clickY = point.y;
    clicked = true;
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const digit = Number.parseInt(event.key, 10);
    if (digit >= 1 && digit <= CROPS.length) seed = digit - 1;
    else if (event.key === 'z' || event.key === 'Z') tool = 'water';
    else if (event.key === 'x' || event.key === 'X') tool = 'harvest';
    else if (event.key === 'c' || event.key === 'C') tool = 'clear';
    else if (event.key === 'v' || event.key === 'V') tool = 'plant';
    else if (event.key === ' ') { actions |= ACTION_END_DAY; event.preventDefault(); }
    else if (event.key === 'Enter') actions |= ACTION_CONFIRM;
    else if (event.key === 'p' || event.key === 'P' || event.key === 'Escape') actions |= ACTION_PAUSE;
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
  });
  function takeActions() {
    const value = actions;
    actions = 0;
    return value;
  }
  function takeClick() {
    if (!clicked) return null;
    clicked = false;
    return { x: clickX, y: clickY };
  }
  function setTool(next) { tool = next; }
  function setSeed(next) { seed = next; }
  return {
    takeActions, takeClick, setTool, setSeed,
    get tool() { return tool; },
    get seed() { return seed; },
    get mouseX() { return mouseX; },
    get mouseY() { return mouseY; },
    tools: TOOLS,
  };
}
