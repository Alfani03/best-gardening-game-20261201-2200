// Canvas painting for Sunpetal Acres: the garden beds, plants at every
// growth stage, the watering can in hand, the seed and harvest inventory,
// and the season calendar. Geometry helpers live here so clicks map back.
import { CANVAS_HEIGHT, CANVAS_WIDTH, CROPS, DAYS_PER_SEASON, GRID_COLS, GRID_ROWS, SEASONS, SEASON_COUNT, TOOL_NAMES } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

export const GARDEN = { x: 24, y: 92, width: 856, height: 452 };
export const SHOP = { x: 900, y: 92, width: 356, height: 452 };
export const END_DAY = { x: 1060, y: 636, width: 196, height: 56 };

function cellSize() {
  return { w: GARDEN.width / GRID_COLS, h: GARDEN.height / GRID_ROWS };
}
export function bedCellAt(x, y) {
  const { w, h } = cellSize();
  const col = Math.floor((x - GARDEN.x) / w);
  const row = Math.floor((y - GARDEN.y) / h);
  if (col < 0 || row < 0 || col >= GRID_COLS || row >= GRID_ROWS) return null;
  return { col, row };
}
export function bedRect(col, row) {
  const { w, h } = cellSize();
  return { x: GARDEN.x + col * w + 5, y: GARDEN.y + row * h + 5, width: w - 10, height: h - 10 };
}
export function seedCardAt(x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    const rect = { x: SHOP.x + 12, y: SHOP.y + 52 + i * 52, width: SHOP.width - 24, height: 46 };
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) return i;
  }
  return -1;
}
export function produceAt(x, y) {
  for (let i = 0; i < CROPS.length; i += 1) {
    const rect = { x: SHOP.x + 12, y: SHOP.y + 330 + i * 20, width: SHOP.width - 24, height: 18 };
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) return i;
  }
  return -1;
}
export function toolAt(x, y) {
  const tools = ['plant', 'water', 'harvest', 'clear'];
  for (let i = 0; i < tools.length; i += 1) {
    const rect = { x: 24 + i * 128, y: 568, width: 118, height: 52 };
    if (x >= rect.x && x <= rect.x + rect.width && y >= rect.y && y <= rect.y + rect.height) return tools[i];
  }
  return null;
}
export function endDayAt(x, y) {
  return x >= END_DAY.x && x <= END_DAY.x + END_DAY.width && y >= END_DAY.y && y <= END_DAY.y + END_DAY.height;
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

function drawPlant(ctx, crop, fraction, cx, cy, size) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineCap = 'round';
  if (fraction <= 0) {
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-8, 6); ctx.quadraticCurveTo(-12, -8, -4, -12); ctx.moveTo(8, 6); ctx.quadraticCurveTo(12, -8, 4, -12); ctx.stroke();
    // A dot of the crop's own colour, so a sprout is already recognisable.
    ctx.fillStyle = crop.petal;
    ctx.beginPath(); ctx.arc(0, -12, 4, 0, Math.PI * 2); ctx.fill();
  } else if (fraction < 0.5) {
    ctx.strokeStyle = '#2f7d43'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -14); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-11, -4, 11, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11, -4, 11, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.colour;
    ctx.beginPath(); ctx.arc(0, -16, 5, 0, Math.PI * 2); ctx.fill();
  } else if (fraction < 1) {
    ctx.strokeStyle = '#2f7d43'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 12); ctx.lineTo(0, -18); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-13, 0, 13, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(13, 0, 13, 7, 0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.petal;
    ctx.beginPath(); ctx.arc(0, -22, 7, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.strokeStyle = '#2f7d43'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(0, 14); ctx.lineTo(0, -16); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-14, 2, 14, 7, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, 2, 14, 7, 0.4, 0, Math.PI * 2); ctx.fill();
    if (crop.shape === 'flower') {
      ctx.fillStyle = crop.petal;
      for (let i = 0; i < 6; i += 1) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 12, -20 + Math.sin(a) * 12, 7, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = crop.colour; ctx.beginPath(); ctx.arc(0, -20, 8, 0, Math.PI * 2); ctx.fill();
    } else if (crop.shape === 'melon' || crop.shape === 'squash') {
      ctx.fillStyle = crop.colour;
      ctx.beginPath(); ctx.ellipse(0, -18, 16, 13, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = crop.petal; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -18, 9, 0, Math.PI * 2); ctx.stroke();
    } else if (crop.shape === 'berry') {
      ctx.fillStyle = crop.colour;
      for (const [dx, dy] of [[-9, -24], [9, -24], [0, -14]]) { ctx.beginPath(); ctx.arc(dx, dy, 7, 0, Math.PI * 2); ctx.fill(); }
    } else {
      ctx.fillStyle = crop.colour;
      ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(10, -12); ctx.lineTo(-10, -12); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#fff8c9';
    ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('✦ ripe!', 0, 30);
  }
  ctx.restore();
}

function drawWateringCan(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f7fb8';
  roundRect(ctx, -22, -14, 40, 26, 8); ctx.fill();
  ctx.strokeStyle = '#2f5f8a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(18, -6); ctx.lineTo(38, -22); ctx.stroke();
  ctx.fillStyle = '#7fb8e0';
  ctx.beginPath(); ctx.arc(40, -24, 6, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#2f5f8a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(-26, -2, 12, Math.PI * 0.6, Math.PI * 1.5); ctx.stroke();
  ctx.fillStyle = '#9fd4ff';
  for (const [dx, dy] of [[44, -10], [50, -2], [42, 4]]) { ctx.beginPath(); ctx.arc(dx, dy, 2.5, 0, Math.PI * 2); ctx.fill(); }
  ctx.restore();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;

  function drawCalendar(world, season) {
    const total = DAYS_PER_SEASON * SEASON_COUNT;
    const x0 = 730; const y0 = 14; const cw = 17; const ch = 22;
    ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#5a4632';
    ctx.fillText('SEASON CALENDAR', x0, y0 - 2);
    for (let d = 1; d <= total; d += 1) {
      const s = Math.floor((d - 1) / DAYS_PER_SEASON);
      const x = x0 + ((d - 1) % DAYS_PER_SEASON) * (cw + 2) + Math.floor((d - 1) / DAYS_PER_SEASON) * 8;
      const y = y0 + 4;
      ctx.fillStyle = SEASONS[s].accent;
      if (d === world.state.day) { ctx.fillStyle = '#fff'; ctx.strokeStyle = '#3a2a18'; ctx.lineWidth = 2; }
      roundRect(ctx, x, y, cw, ch, 3); ctx.fill();
      if (d === world.state.day) ctx.stroke();
      ctx.fillStyle = d === world.state.day ? '#3a2a18' : '#fff';
      ctx.font = 'bold 10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(String(d), x + cw / 2, y + 14);
    }
    ctx.font = '11px sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = '#5a4632';
    ctx.fillText(`${SEASONS[season].name} · Day ${world.dayInSeason()} of ${DAYS_PER_SEASON}`, x0, y0 + 40);
  }

  function draw(state, world, screen, tool, seed, mouse, best) {
    const season = world.seasonIndex();
    const sky = SEASONS[season].sky;
    ctx.fillStyle = sky; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    // Top bar
    ctx.fillStyle = 'rgba(255,252,240,0.92)'; ctx.fillRect(0, 0, CANVAS_WIDTH, 64);
    ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🌻 Sunpetal Acres', 20, 30);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#5a4632';
    ctx.fillText(`Day ${state.day} / ${world.totalDays()}  ·  ${SEASONS[season].name}`, 20, 52);
    ctx.font = 'bold 18px sans-serif'; ctx.fillStyle = '#8a5a00';
    ctx.fillText(`🪙 ${state.coins} coins`, 330, 30);
    ctx.font = '14px sans-serif'; ctx.fillStyle = '#5a4632';
    ctx.fillText(`🧺 ${state.harvested} harvested  ·  Score ${world.score()}  ·  Best ${best}`, 330, 52);
    drawCalendar(world, season);
    // Garden beds
    ctx.fillStyle = 'rgba(255,252,240,0.55)';
    roundRect(ctx, GARDEN.x - 8, GARDEN.y - 8, GARDEN.width + 16, GARDEN.height + 16, 14); ctx.fill();
    for (let row = 0; row < GRID_ROWS; row += 1) {
      for (let col = 0; col < GRID_COLS; col += 1) {
        const bed = world.bedAt(col, row);
        const rect = bedRect(col, row);
        ctx.fillStyle = bed.water > 0 ? '#5d3a22' : '#8a5a33';
        roundRect(ctx, rect.x, rect.y, rect.width, rect.height, 10); ctx.fill();
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1;
        for (let i = 1; i < 4; i += 1) {
          ctx.beginPath(); ctx.moveTo(rect.x + 8, rect.y + (rect.height / 4) * i); ctx.lineTo(rect.x + rect.width - 8, rect.y + (rect.height / 4) * i); ctx.stroke();
        }
        if (bed.water > 0) {
          ctx.fillStyle = 'rgba(120,180,255,0.55)';
          ctx.font = '11px sans-serif'; ctx.textAlign = 'left';
          ctx.fillText(bed.water === 2 ? '💧💧 moist' : '💧 moist', rect.x + 6, rect.y + 14);
        }
        if (bed.crop >= 0) {
          const crop = CROPS[bed.crop];
          const fraction = Math.min(1, bed.growth / crop.growDays);
          drawPlant(ctx, crop, fraction, rect.x + rect.width / 2, rect.y + rect.height / 2 + 6, 1);
          ctx.fillStyle = '#fff'; ctx.font = 'bold 11px sans-serif'; ctx.textAlign = 'center';
          ctx.fillText(world.isRipe(bed) ? 'READY' : `${crop.name} ${Math.floor(fraction * 100)}%`, rect.x + rect.width / 2, rect.y + rect.height - 6);
        }
        if (bed.pest) { ctx.font = '22px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('🐛', rect.x + rect.width - 4, rect.y + 30); }
        if (bed.weed) { ctx.font = '22px sans-serif'; ctx.textAlign = 'right'; ctx.fillText('🌿', rect.x + rect.width - 4, rect.y + 30); }
      }
    }
    // Right panel: seed shop + harvest basket
    ctx.fillStyle = 'rgba(255,252,240,0.92)';
    roundRect(ctx, SHOP.x, SHOP.y, SHOP.width, SHOP.height, 14); ctx.fill();
    ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🌱 Seed Inventory — click to buy (1–5)', SHOP.x + 12, SHOP.y + 24);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#5a4632';
    ctx.fillText('Season favourite pays +50% at market', SHOP.x + 12, SHOP.y + 42);
    CROPS.forEach((crop, i) => {
      const y = SHOP.y + 52 + i * 52;
      const selected = i === seed;
      ctx.fillStyle = selected ? '#ffe9a8' : '#fff';
      roundRect(ctx, SHOP.x + 12, y, SHOP.width - 24, 46, 8); ctx.fill();
      if (selected) { ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = crop.colour; ctx.beginPath(); ctx.arc(SHOP.x + 32, y + 23, 10, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`${i + 1}. ${crop.name}`, SHOP.x + 48, y + 18);
      ctx.font = '12px sans-serif'; ctx.fillStyle = '#5a4632';
      const fav = crop.favourite === season ? ' ★ season favourite' : '';
      ctx.fillText(`${crop.growDays}d · ${crop.seedCost}c seed · sells ${world.sellPrice(i)}c${fav}`, SHOP.x + 48, y + 35);
      ctx.font = 'bold 13px sans-serif'; ctx.fillStyle = '#3a2a18'; ctx.textAlign = 'right';
      ctx.fillText(`x${state.seeds[i]}`, SHOP.x + SHOP.width - 22, y + 27);
    });
    ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText('🧺 Harvest Basket — click a crop to sell it', SHOP.x + 12, SHOP.y + 322);
    CROPS.forEach((crop, i) => {
      const y = SHOP.y + 330 + i * 20;
      ctx.fillStyle = '#5a4632'; ctx.font = '12px sans-serif'; ctx.textAlign = 'left';
      ctx.fillText(`${crop.name}: x${state.produce[i]}  (sells ${world.sellPrice(i)}c each)`, SHOP.x + 12, y + 12);
    });
    // Bottom bar: tools + message + End Day
    ctx.fillStyle = 'rgba(255,252,240,0.92)'; ctx.fillRect(0, 560, CANVAS_WIDTH, 160);
    const tools = ['plant', 'water', 'harvest', 'clear'];
    const toolIcons = { plant: '🌱 Plant (V)', water: '🚿 Water (Z)', harvest: '🧺 Harvest (X)', clear: '🔧 Trowel (C)' };
    tools.forEach((name, i) => {
      const x = 24 + i * 128; const y = 568;
      ctx.fillStyle = tool === name ? '#ffe9a8' : '#fff';
      roundRect(ctx, x, y, 118, 52, 10); ctx.fill();
      if (tool === name) { ctx.strokeStyle = '#e08a1e'; ctx.lineWidth = 2; ctx.stroke(); }
      ctx.fillStyle = '#3a2a18'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(toolIcons[name], x + 59, y + 30);
    });
    ctx.fillStyle = '#3a2a18'; ctx.font = '14px sans-serif'; ctx.textAlign = 'left';
    ctx.fillText(`Tool: ${TOOL_NAMES[tool]}  ·  Seed: ${CROPS[seed].name}  ·  ${state.message}`, 24, 648);
    ctx.font = '12px sans-serif'; ctx.fillStyle = '#5a4632';
    ctx.fillText('Click a bed to use the tool. Space = End Day. Winter growth is half speed — water every day.', 24, 670);
    ctx.fillStyle = '#3f9e57';
    roundRect(ctx, END_DAY.x, END_DAY.y, END_DAY.width, END_DAY.height, 12); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('☀ End Day (Space)', END_DAY.x + END_DAY.width / 2, END_DAY.y + 35);
    // Watering can follows the pointer when the water tool is in hand.
    if (screen === SCREEN_PLAY && tool === 'water' && mouse.x >= 0) {
      drawWateringCan(ctx, mouse.x, mouse.y, 1);
    }
    if (screen === SCREEN_TITLE) {
      ctx.fillStyle = 'rgba(30,40,20,0.55)'; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 52px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌻 Sunpetal Acres', CANVAS_WIDTH / 2, 250);
      ctx.font = '20px sans-serif';
      ctx.fillText('A tiny original gardening game — plant, water, harvest, sell.', CANVAS_WIDTH / 2, 292);
      ctx.fillText('28 days, 4 seasons, 5 crops. Season favourites pay +50%.', CANVAS_WIDTH / 2, 322);
      ctx.font = 'bold 22px sans-serif'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText('Click or press Enter to start  ·  1–5 pick a seed  ·  Space ends the day', CANVAS_WIDTH / 2, 380);
    } else if (screen === SCREEN_PAUSED) {
      ctx.fillStyle = 'rgba(30,40,20,0.55)'; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('Paused', CANVAS_WIDTH / 2, 340);
      ctx.font = '18px sans-serif'; ctx.fillText('Press P or click to keep gardening.', CANVAS_WIDTH / 2, 380);
    } else if (screen === SCREEN_OVER) {
      ctx.fillStyle = 'rgba(30,40,20,0.6)'; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      ctx.fillStyle = '#fff'; ctx.font = 'bold 44px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('🌻 Season Complete!', CANVAS_WIDTH / 2, 280);
      ctx.font = '22px sans-serif';
      ctx.fillText(`${state.harvested} crops harvested  ·  ${state.earned}c earned  ·  Score ${world.score()}`, CANVAS_WIDTH / 2, 330);
      ctx.fillText(`Best score: ${best}`, CANVAS_WIDTH / 2, 364);
      ctx.font = 'bold 20px sans-serif'; ctx.fillStyle = '#ffe9a8';
      ctx.fillText('Click or press Enter to plant a new year.', CANVAS_WIDTH / 2, 420);
    }
  }
  return { draw };
}
