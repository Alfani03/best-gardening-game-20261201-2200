// Sunpatch Garden — everything the player sees, drawn on one canvas.
// The beds are the hero: the panels stay quiet so the garden reads at a
// glance, even shrunk to a contact sheet.
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, COLS, ROWS, TOTAL_DAYS, DAYS_PER_SEASON, GOAL_COINS,
  CROPS, CROP_BY_ID, TOOLS, SEASONS, seasonOfDay, sellPrice,
} from './config.js';
import { stageOfPlot, STAGE_READY, readyCount, growingCount, gardenRating, bestCrop } from './state.js';

export const LAYOUT = {
  header: { x: 0, y: 0, w: CANVAS_WIDTH, h: 62 },
  calendar: { x: 8, y: 66, w: CANVAS_WIDTH - 16, h: 42 },
  leftPanel: { x: 8, y: 116, w: 200, h: 676 },
  garden: { x: 216, y: 116, w: 808, h: 524 },
  rightPanel: { x: 1032, y: 116, w: 240, h: 676 },
  bottom: { x: 216, y: 648, w: 808, h: 144 },
  endDay: { x: 836, y: 668, w: 180, h: 56 },
  mute: { x: 1130, y: 14, w: 44, h: 34 },
  help: { x: 1180, y: 14, w: 44, h: 34 },
  restart: { x: 1230, y: 14, w: 44, h: 34 },
};

const PLOT_W = 122;
const PLOT_H = 112;
const PLOT_GAP = 8;

export function plotRect(col, row) {
  const gx = LAYOUT.garden.x + 12;
  const gy = LAYOUT.garden.y + 34;
  return {
    x: gx + col * (PLOT_W + PLOT_GAP),
    y: gy + row * (PLOT_H + PLOT_GAP),
    w: PLOT_W,
    h: PLOT_H,
  };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.font = `${weight || 'normal'} ${size}px system-ui, sans-serif`;
  ctx.fillStyle = color || '#2b2118';
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

function soilColor(moisture) {
  if (moisture >= 2) return '#4e3018';
  if (moisture === 1) return '#6b4423';
  return '#8a6b4a';
}

function drawPlant(ctx, crop, stage, cx, baseY, size, time) {
  const s = size / 60;
  ctx.save();
  ctx.translate(cx, baseY);
  if (stage === 0) {
    // Seeds: three little dots in the soil.
    ctx.fillStyle = crop.fruit;
    for (const dx of [-14, 0, 14]) {
      ctx.beginPath();
      ctx.arc(dx * s, -4 * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    return;
  }
  // Stem.
  ctx.strokeStyle = crop.leaf;
  ctx.lineWidth = 4 * s;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  const top = stage === 1 ? -18 : stage === 2 ? -32 : -44;
  ctx.quadraticCurveTo(4 * s, top * 0.6, 0, top * s);
  ctx.stroke();
  // Leaves.
  ctx.fillStyle = crop.leaf;
  for (const dir of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(dir * 12 * s, -14 * s - (stage >= 2 ? 8 * s : 0), 11 * s, 5 * s, dir * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  if (stage === 1) {
    ctx.beginPath();
    ctx.ellipse(-8 * s, -18 * s, 7 * s, 4 * s, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(8 * s, -18 * s, 7 * s, 4 * s, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    return;
  }
  // Fruit / flower, distinct per crop so each plant reads at every stage.
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'bean') {
    for (const [dx, dy] of [[-10, -34], [8, -40], [0, -28]]) {
      ctx.beginPath();
      ctx.ellipse(dx * s, dy * s, 7 * s, 4.5 * s, dx * 0.05, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (crop.id === 'petal') {
    for (let i = 0; i < 8; i += 1) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(Math.cos(a) * 13 * s, -44 * s + Math.sin(a) * 13 * s, 7 * s, 4 * s, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = '#7a4a12';
    ctx.beginPath();
    ctx.arc(0, -44 * s, 8 * s, 0, Math.PI * 2);
    ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.beginPath();
    ctx.moveTo(-7 * s, -26 * s);
    ctx.lineTo(7 * s, -26 * s);
    ctx.lineTo(0, -8 * s);
    ctx.closePath();
    ctx.fill();
  } else if (crop.id === 'berry') {
    for (const [dx, dy] of [[-11, -36], [9, -42], [0, -30], [12, -28]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 6 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Moonmelon: one big pale melon resting on the soil.
    ctx.beginPath();
    ctx.ellipse(0, -12 * s, 20 * s, 15 * s, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#7cb342';
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.ellipse(0, -12 * s, 13 * s, 9 * s, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  if (stage === 4) {
    // Ripe glow + sparkles, so ripe beds shout from across the screen.
    const tw = 0.5 + 0.5 * Math.sin(time / 300);
    ctx.fillStyle = `rgba(255, 215, 0, ${0.5 + 0.4 * tw})`;
    for (const [dx, dy] of [[-24, -48], [24, -40], [18, -58]]) {
      ctx.beginPath();
      ctx.arc(dx * s, dy * s, 2.5 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawWeed(ctx, x, y, w, h) {
  ctx.strokeStyle = '#5c6650';
  ctx.lineWidth = 3;
  for (let i = 0; i < 5; i += 1) {
    const bx = x + w * (0.2 + i * 0.15);
    ctx.beginPath();
    ctx.moveTo(bx, y + h - 14);
    ctx.quadraticCurveTo(bx + (i % 2 === 0 ? -8 : 8), y + h - 34, bx + (i % 2 === 0 ? -12 : 12), y + h - 44);
    ctx.stroke();
  }
  text(ctx, 'WEED', x + w / 2, y + 16, 11, '#5c6650', 'bold', 'center');
}

function drawWateringCan(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = color || '#3f7fbf';
  roundRect(ctx, -14, -10, 26, 20, 5);
  ctx.fill();
  ctx.strokeStyle = color || '#3f7fbf';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-14, -4);
  ctx.quadraticCurveTo(-26, -14, -20, -26);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(12, -6);
  ctx.quadraticCurveTo(26, -12, 24, -2);
  ctx.stroke();
  ctx.fillStyle = '#7ec8f7';
  for (const [dx, dy] of [[-22, -28], [-16, -30], [-26, -24]]) {
    ctx.beginPath();
    ctx.arc(dx, dy, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b8860b';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '¢', x, y + 1, Math.round(r * 1.1), '#7a5a00', 'bold', 'center');
}

function drawHeader(ctx, state) {
  const season = seasonOfDay(state.day);
  ctx.fillStyle = '#2e4d2a';
  ctx.fillRect(0, 0, CANVAS_WIDTH, LAYOUT.header.h);
  text(ctx, 'Sunpatch Garden', 16, 24, 26, '#fdf6d8', 'bold');
  text(ctx, "Mira's hillside garden — plant, water, harvest", 16, 46, 13, '#cfe8b8');
  text(ctx, `Day ${state.day} / ${TOTAL_DAYS}`, 560, 24, 20, '#ffffff', 'bold', 'center');
  text(ctx, `${season.name} · ${state.weatherName}`, 560, 46, 13, '#ffe9a8', 'center');
  drawCoin(ctx, 950, 31, 13);
  text(ctx, `${state.coins}`, 970, 31, 20, '#ffffff', 'bold');
  text(ctx, `Score ${state.earned}`, 1050, 31, 15, '#d9f2c2');
  // Small header buttons: mute, help, restart.
  for (const [rect, label] of [[LAYOUT.mute, state.muted ? 'Muted' : 'Sound'], [LAYOUT.help, '?'], [LAYOUT.restart, 'R']]) {
    ctx.fillStyle = '#3c6b35';
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 6);
    ctx.fill();
    text(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, label.length > 2 ? 11 : 15, '#ffffff', 'bold', 'center');
  }
}

function drawCalendar(ctx, state) {
  const { x, y, w, h } = LAYOUT.calendar;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, x, y, w, h, 8);
  ctx.fill();
  text(ctx, 'Season calendar', x + 10, y + h / 2, 13, '#5a4632', 'bold');
  const stripX = x + 128;
  const cellW = (w - 128 - 16) / TOTAL_DAYS;
  for (let d = 1; d <= TOTAL_DAYS; d += 1) {
    const s = seasonOfDay(d);
    const cx = stripX + (d - 1) * cellW;
    ctx.fillStyle = d === state.day ? s.color : s.light;
    roundRect(ctx, cx + 1, y + 8, cellW - 2, h - 16, 4);
    ctx.fill();
    if (d === state.day) {
      ctx.strokeStyle = '#7a4a12';
      ctx.lineWidth = 2;
      roundRect(ctx, cx + 1, y + 8, cellW - 2, h - 16, 4);
      ctx.stroke();
    }
    text(ctx, `${d}`, cx + cellW / 2, y + h / 2, 11, d === state.day ? '#ffffff' : '#5a4632', d === state.day ? 'bold' : 'normal', 'center');
  }
  let lx = stripX;
  for (const s of SEASONS) {
    text(ctx, s.name, lx + (cellW * DAYS_PER_SEASON) / 2, y + h - 4, 9, '#8a7a66', 'normal', 'center');
    lx += cellW * DAYS_PER_SEASON;
  }
}

function drawTools(ctx, state) {
  const p = LAYOUT.leftPanel;
  text(ctx, 'TOOLS  (keys 1-5)', p.x + 10, p.y + 16, 13, '#5a4632', 'bold');
  let ty = p.y + 34;
  for (const tool of TOOLS) {
    const selected = state.selectedTool === tool.id;
    ctx.fillStyle = selected ? '#ffe9a8' : '#ffffff';
    roundRect(ctx, p.x + 8, ty, p.w - 16, 44, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#e07b39';
      ctx.lineWidth = 2;
      roundRect(ctx, p.x + 8, ty, p.w - 16, 44, 8);
      ctx.stroke();
    }
    if (tool.id === 'water') drawWateringCan(ctx, p.x + 28, ty + 24, 0.75, selected ? '#2f6fb2' : '#7a97ad');
    else {
      ctx.fillStyle = selected ? '#e07b39' : '#8a7a66';
      ctx.beginPath();
      ctx.arc(p.x + 30, ty + 22, 9, 0, Math.PI * 2);
      ctx.fill();
      text(ctx, tool.key, p.x + 30, ty + 23, 12, '#ffffff', 'bold', 'center');
    }
    text(ctx, tool.name, p.x + 58, ty + 16, 14, '#2b2118', 'bold');
    text(ctx, `key ${tool.key}`, p.x + 58, ty + 33, 11, '#8a7a66');
    ty += 50;
  }
  // Mira, the gardener, holding the watering can.
  const my = ty + 8;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, p.x + 8, my, p.w - 16, 86, 8);
  ctx.fill();
  ctx.fillStyle = '#e07b39';
  ctx.beginPath();
  ctx.arc(p.x + 40, my + 28, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f7fbf';
  roundRect(ctx, p.x + 28, my + 42, 24, 30, 6);
  ctx.fill();
  drawWateringCan(ctx, p.x + 78, my + 58, 0.9);
  text(ctx, 'Mira, holding', p.x + 108, my + 26, 12, '#2b2118', 'bold');
  text(ctx, 'her watering can', p.x + 108, my + 44, 12, '#2b2118');
  text(ctx, 'Water is the heart', p.x + 108, my + 62, 11, '#8a7a66');
  text(ctx, 'of this garden.', p.x + 108, my + 76, 11, '#8a7a66');
}

function drawSeedShop(ctx, state) {
  const p = LAYOUT.leftPanel;
  const y0 = p.y + 400;
  text(ctx, 'SEED SHOP — click to buy', p.x + 10, y0, 13, '#5a4632', 'bold');
  let sy = y0 + 14;
  for (const crop of CROPS) {
    const selected = state.selectedSeed === crop.id;
    ctx.fillStyle = selected ? '#e8f7d9' : '#ffffff';
    roundRect(ctx, p.x + 8, sy, p.w - 16, 40, 8);
    ctx.fill();
    if (selected) {
      ctx.strokeStyle = '#7ec850';
      ctx.lineWidth = 2;
      roundRect(ctx, p.x + 8, sy, p.w - 16, 40, 8);
      ctx.stroke();
    }
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 26, sy + 20, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, p.x + 42, sy + 12, 13, '#2b2118', 'bold');
    text(ctx, `${crop.cost}¢ · sells ${sellPrice(crop, state.day)}¢ · ${crop.growDays}d`, p.x + 42, sy + 28, 11, '#8a7a66');
    text(ctx, `x${state.seeds[crop.id] || 0}`, p.x + p.w - 20, sy + 20, 14, '#2b2118', 'bold', 'right');
    sy += 46;
  }
}

function drawGarden(ctx, state, hover, time) {
  const g = LAYOUT.garden;
  ctx.fillStyle = '#a8c686';
  roundRect(ctx, g.x, g.y, g.w, g.h, 12);
  ctx.fill();
  text(ctx, 'The beds', g.x + 16, g.y + 18, 14, '#2e4d2a', 'bold');
  text(ctx, `${readyCount(state)} ripe · ${growingCount(state)} growing`, g.x + g.w - 16, g.y + 18, 12, '#2e4d2a', 'normal', 'right');
  for (let row = 0; row < ROWS; row += 1) {
    for (let col = 0; col < COLS; col += 1) {
      const plot = state.plots[row * COLS + col];
      const r = plotRect(col, row);
      ctx.fillStyle = soilColor(plot.moisture);
      roundRect(ctx, r.x, r.y, r.w, r.h, 10);
      ctx.fill();
      ctx.strokeStyle = 'rgba(0,0,0,0.15)';
      ctx.lineWidth = 2;
      for (let f = 1; f <= 3; f += 1) {
        ctx.beginPath();
        ctx.moveTo(r.x + 10, r.y + (r.h / 4) * f);
        ctx.lineTo(r.x + r.w - 10, r.y + (r.h / 4) * f);
        ctx.stroke();
      }
      // Moisture drops.
      for (let d = 0; d < plot.moisture; d += 1) {
        ctx.fillStyle = '#7ec8f7';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 14 - d * 14, r.y + 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (plot.crop) {
        const stage = stageOfPlot(plot);
        if (stage === STAGE_READY) {
          ctx.save();
          ctx.shadowColor = 'rgba(255, 215, 0, 0.9)';
          ctx.shadowBlur = 18;
          ctx.fillStyle = 'rgba(255, 215, 0, 0.25)';
          roundRect(ctx, r.x + 2, r.y + 2, r.w - 4, r.h - 4, 10);
          ctx.fill();
          ctx.restore();
        }
        drawPlant(ctx, CROP_BY_ID[plot.crop], stage, r.x + r.w / 2, r.y + r.h - 16, 60, time);
        text(ctx, CROP_BY_ID[plot.crop].name, r.x + r.w / 2, r.y + r.h - 8, 10, '#fdf6d8', 'bold', 'center');
        if (stage === STAGE_READY) text(ctx, 'READY', r.x + r.w / 2, r.y + 16, 11, '#ffd700', 'bold', 'center');
      }
      if (plot.weed) drawWeed(ctx, r.x, r.y, r.w, r.h);
      if (plot.aphid) {
        ctx.fillStyle = '#c0392b';
        ctx.beginPath();
        ctx.arc(r.x + r.w - 16, r.y + r.h - 16, 9, 0, Math.PI * 2);
        ctx.fill();
        text(ctx, '!', r.x + r.w - 16, r.y + r.h - 15, 13, '#ffffff', 'bold', 'center');
        text(ctx, 'APHIDS', r.x + r.w / 2, r.y + 30, 10, '#c0392b', 'bold', 'center');
      }
      if (hover && hover.col === col && hover.row === row) {
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;
        roundRect(ctx, r.x + 1, r.y + 1, r.w - 2, r.h - 2, 10);
        ctx.stroke();
      }
    }
  }
}

function drawHarvest(ctx, state) {
  const p = LAYOUT.rightPanel;
  text(ctx, 'HARVEST', p.x + 10, p.y + 16, 13, '#5a4632', 'bold');
  let hy = p.y + 34;
  for (const crop of CROPS) {
    ctx.fillStyle = '#ffffff';
    roundRect(ctx, p.x + 8, hy, p.w - 16, 36, 8);
    ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath();
    ctx.arc(p.x + 26, hy + 18, 8, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, crop.name, p.x + 42, hy + 18, 13, '#2b2118', 'bold');
    text(ctx, `x${state.harvested[crop.id] || 0}`, p.x + p.w - 20, hy + 18, 14, '#2b2118', 'bold', 'right');
    hy += 42;
  }
  const season = seasonOfDay(state.day);
  const bonusCrop = CROPS.find((c) => c.bonusSeason === season.id);
  const by = hy + 8;
  ctx.fillStyle = season.light;
  roundRect(ctx, p.x + 8, by, p.w - 16, 92, 8);
  ctx.fill();
  text(ctx, `${season.name} bonus`, p.x + 20, by + 18, 13, '#5a4632', 'bold');
  text(ctx, bonusCrop ? `${bonusCrop.name} pays +50%` : 'No bonus crop', p.x + 20, by + 38, 12, '#2b2118');
  text(ctx, bonusCrop ? `sells ${sellPrice(bonusCrop, state.day)}¢ instead of ${bonusCrop.sell}¢` : 'this season', p.x + 20, by + 56, 11, '#8a7a66');
  text(ctx, `Compost: ${state.compost}`, p.x + 20, by + 76, 12, '#2b2118', 'bold');
  const gy = by + 104;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, p.x + 8, gy, p.w - 16, 96, 8);
  ctx.fill();
  text(ctx, `Goal: earn ${GOAL_COINS}¢ by Day 28`, p.x + 20, gy + 18, 12, '#5a4632', 'bold');
  const progress = Math.min(1, state.earned / GOAL_COINS);
  ctx.fillStyle = '#e8ddc0';
  roundRect(ctx, p.x + 20, gy + 36, p.w - 40, 14, 7);
  ctx.fill();
  ctx.fillStyle = '#7ec850';
  roundRect(ctx, p.x + 20, gy + 36, (p.w - 40) * progress, 14, 7);
  ctx.fill();
  text(ctx, `${state.earned}¢ earned · ${state.harvestedTotal} harvested`, p.x + 20, gy + 66, 12, '#2b2118');
  text(ctx, state.earned >= GOAL_COINS ? 'Goal reached!' : `${GOAL_COINS - state.earned}¢ to go`, p.x + 20, gy + 84, 12, state.earned >= GOAL_COINS ? '#2f8f3a' : '#8a7a66', 'bold');
  const ly = gy + 108;
  text(ctx, 'GARDEN LOG', p.x + 10, ly, 13, '#5a4632', 'bold');
  let yy = ly + 18;
  for (const line of state.log.slice(-4)) {
    text(ctx, line.length > 34 ? line.slice(0, 34) + '…' : line, p.x + 10, yy, 11, '#5a4632');
    yy += 16;
  }
}

function drawBottom(ctx, state) {
  const b = LAYOUT.bottom;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, b.x, b.y, b.w, b.h, 12);
  ctx.fill();
  text(ctx, state.message, b.x + 16, b.y + 26, 15, '#2b2118', 'bold');
  const tool = TOOLS.find((t) => t.id === state.selectedTool);
  text(ctx, `Tool: ${tool.name} — ${tool.hint}`, b.x + 16, b.y + 52, 12, '#8a7a66');
  text(ctx, 'Click a bed to use the tool · 1-5 tools · Space ends the day · H help · M sound', b.x + 16, b.y + 74, 12, '#8a7a66');
  text(ctx, 'Water carries between days: damp soil grows, dry soil waits.', b.x + 16, b.y + 96, 12, '#8a7a66');
  const e = LAYOUT.endDay;
  ctx.fillStyle = state.over ? '#b0a58f' : '#e07b39';
  roundRect(ctx, e.x, e.y, e.w, e.h, 10);
  ctx.fill();
  text(ctx, state.over ? 'Year over' : 'End Day  →', e.x + e.w / 2, e.y + e.h / 2, 18, '#ffffff', 'bold', 'center');
  text(ctx, 'Space', e.x + e.w / 2, e.y + e.h + 18, 11, '#8a7a66', 'normal', 'center');
}

function drawResults(ctx, state) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 640;
  const h = 460;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = (CANVAS_HEIGHT - h) / 2;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  const rating = gardenRating(state);
  const best = bestCrop(state);
  text(ctx, 'The year in Sunpatch Garden', x + w / 2, y + 44, 26, '#2b2118', 'bold', 'center');
  text(ctx, '★'.repeat(rating.stars) + '☆'.repeat(5 - rating.stars), x + w / 2, y + 84, 28, '#f2b705', 'bold', 'center');
  text(ctx, rating.title, x + w / 2, y + 118, 20, '#e07b39', 'bold', 'center');
  const rows = [
    ['Coins earned', `${state.earned}¢`],
    ['Crops harvested', `${state.harvestedTotal}`],
    ['Seeds planted', `${state.plantedTotal}`],
    ['Beds watered', `${state.wateredTotal}`],
    ['Favourite crop', best ? best.name : '—'],
    ['Goal', state.earned >= GOAL_COINS ? 'Reached!' : `${GOAL_COINS - state.earned}¢ short`],
  ];
  let ry = y + 160;
  for (const [label, value] of rows) {
    text(ctx, label, x + 60, ry, 16, '#5a4632');
    text(ctx, value, x + w - 60, ry, 16, '#2b2118', 'bold', 'right');
    ry += 34;
  }
  text(ctx, 'Press R to plant a new year', x + w / 2, y + h - 36, 15, '#8a7a66', 'normal', 'center');
}

function drawHelp(ctx) {
  ctx.fillStyle = 'rgba(30, 40, 20, 0.72)';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  const w = 620;
  const h = 420;
  const x = (CANVAS_WIDTH - w) / 2;
  const y = (CANVAS_HEIGHT - h) / 2;
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, x, y, w, h, 16);
  ctx.fill();
  text(ctx, 'How to play', x + w / 2, y + 40, 24, '#2b2118', 'bold', 'center');
  const lines = [
    '1  Plant — pick a seed in the shop, click an empty bed.',
    '2  Watering Can — water a bed; crops grow only when damp.',
    '3  Hoe — clear weeds and aphids (each gives 1 compost).',
    '4  Compost — feed a growing crop to jump it a day ahead.',
    '5  Harvest — pick glowing ripe crops for coins.',
    '',
    'Seasons change every 7 days. One crop each season pays +50%.',
    'Rain waters every bed for free; dry spells dry them out.',
    'End the day (Space) to grow watered crops overnight.',
    'The year ends after Day 28 — earn 150 coins to win the goal.',
    '',
    'Keys: 1-5 tools · Space end day · M sound · R restart · H help',
  ];
  let ly = y + 84;
  for (const line of lines) {
    text(ctx, line, x + 36, ly, 15, '#2b2118');
    ly += 28;
  }
  text(ctx, 'Press H to close', x + w / 2, y + h - 30, 14, '#8a7a66', 'normal', 'center');
}

function drawCursorTool(ctx, state, mouse) {
  if (!mouse) return;
  const tool = state.selectedTool;
  if (tool === 'water') drawWateringCan(ctx, mouse.x + 14, mouse.y + 8, 0.8);
  else if (tool === 'plant') {
    ctx.fillStyle = '#7ed957';
    ctx.beginPath();
    ctx.arc(mouse.x + 14, mouse.y + 8, 6, 0, Math.PI * 2);
    ctx.fill();
  } else if (tool === 'hoe') {
    ctx.strokeStyle = '#8a7a66';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mouse.x + 8, mouse.y + 18);
    ctx.lineTo(mouse.x + 20, mouse.y + 2);
    ctx.stroke();
  } else if (tool === 'compost') {
    ctx.fillStyle = '#6b4423';
    ctx.beginPath();
    ctx.arc(mouse.x + 14, mouse.y + 8, 7, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#e07b39';
    ctx.beginPath();
    ctx.arc(mouse.x + 14, mouse.y + 8, 7, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '✂', mouse.x + 14, mouse.y + 9, 10, '#ffffff', 'bold', 'center');
  }
}

export function drawGame(ctx, state, hover, mouse, time) {
  ctx.fillStyle = '#d9e8b8';
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  drawHeader(ctx, state);
  drawCalendar(ctx, state);
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, LAYOUT.leftPanel.x, LAYOUT.leftPanel.y, LAYOUT.leftPanel.w, LAYOUT.leftPanel.h, 12);
  ctx.fill();
  ctx.fillStyle = '#fdf6d8';
  roundRect(ctx, LAYOUT.rightPanel.x, LAYOUT.rightPanel.y, LAYOUT.rightPanel.w, LAYOUT.rightPanel.h, 12);
  ctx.fill();
  drawTools(ctx, state);
  drawSeedShop(ctx, state);
  drawGarden(ctx, state, hover, time);
  drawHarvest(ctx, state);
  drawBottom(ctx, state);
  drawCursorTool(ctx, state, mouse);
  if (state.showHelp) drawHelp(ctx);
  if (state.over) drawResults(ctx, state);
}
