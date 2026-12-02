// Verdant Valley — everything the eye sees: the garden, the gardener with the
// watering can, the HUD (seed pouch, harvest basket, season calendar) and the
// overlays. All drawing is canvas 2D, no image files. One file, one job.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, SEASONS, GOAL_COINS, seasonForDay, salePrice } from './config.js';
import { stageOf, isMature } from './state.js';

export const W = 1280;
export const H = 800;

const FONT = '"Trebuchet MS", Verdana, sans-serif';

// ---- layout: every rect the mouse can hit, computed once ----
const BED_W = 200, BED_H = 144, BED_GAP_X = 16, BED_GAP_Y = 14, BED_X0 = 24, BED_Y0 = 72;
const TOOL_W = 118, TOOL_H = 68, TOOL_GAP = 10, TOOL_X0 = 24, TOOL_Y0 = 648;
const PANEL_X = 896, PANEL_W = 360;

function bedRect(i) {
  const col = i % GRID_COLS, row = Math.floor(i / GRID_COLS);
  return { x: BED_X0 + col * (BED_W + BED_GAP_X), y: BED_Y0 + row * (BED_H + BED_GAP_Y), w: BED_W, h: BED_H };
}
function toolRect(i) {
  return { x: TOOL_X0 + i * (TOOL_W + TOOL_GAP), y: TOOL_Y0, w: TOOL_W, h: TOOL_H };
}
export const LAYOUT = {
  beds: Array.from({ length: GRID_COLS * GRID_ROWS }, (_, i) => bedRect(i)),
  tools: ['radish', 'carrot', 'tomato', 'pumpkin', 'can', 'hand'].map((id, i) => ({ id, ...toolRect(i) })),
  endDay: { x: PANEL_X, y: TOOL_Y0, w: PANEL_W, h: TOOL_H },
  pouch: { x: PANEL_X, y: 72, w: PANEL_W, h: 258, rowH: 58, rowY0: 106 },
  basket: { x: PANEL_X, y: 342, w: PANEL_W, h: 178 },
  star: { x: PANEL_X, y: 532, w: PANEL_W, h: 104 },
  gardener: { x: 762, y: 640 },
};

function inside(r, x, y) { return x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h; }
export function bedAtPoint(x, y) {
  for (let i = 0; i < LAYOUT.beds.length; i++) if (inside(LAYOUT.beds[i], x, y)) return i;
  return -1;
}
export function toolAtPoint(x, y) {
  for (const t of LAYOUT.tools) if (inside(t, x, y)) return t.id;
  return null;
}
export function endDayAtPoint(x, y) { return inside(LAYOUT.endDay, x, y); }
export function pouchRowAtPoint(x, y) {
  const p = LAYOUT.pouch;
  if (x < p.x || x >= p.x + p.w) return null;
  const i = Math.floor((y - p.rowY0) / p.rowH);
  if (i < 0 || i >= CROP_ORDER.length) return null;
  if (y < p.rowY0 || y >= p.rowY0 + CROP_ORDER.length * p.rowH) return null;
  return CROP_ORDER[i];
}

// ---- small drawing helpers ----
function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, bold = false, align = 'left') {
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}
function ellipse(ctx, x, y, rx, ry, color) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}
function leaf(ctx, x, y, len, ang, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  ctx.beginPath();
  ctx.ellipse(len / 2, 0, len / 2, len / 4.5, 0, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

// ---- crops: one recognisable silhouette per crop, per growth stage ----
function drawCrop(ctx, cropId, stage, x, y, s) {
  const c = CROPS[cropId];
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = c.stem;
  ctx.fillStyle = c.stem;
  ctx.lineWidth = 2;
  if (stage === 0) {
    ellipse(ctx, -6, -2, 2.5, 1.8, '#6b4a2b');
    ellipse(ctx, 0, -3, 2.5, 1.8, '#6b4a2b');
    ellipse(ctx, 6, -2, 2.5, 1.8, '#6b4a2b');
    leaf(ctx, 0, -4, 8, -0.9, '#7ec850');
    leaf(ctx, 0, -4, 8, -2.2, '#7ec850');
  } else if (stage === 1) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -16); ctx.stroke();
    leaf(ctx, 0, -8, 14, -0.7, '#5dbb45');
    leaf(ctx, 0, -12, 14, -2.4, '#7ec850');
    leaf(ctx, 0, -16, 10, -1.57, '#8fd45e');
  } else if (stage === 2) {
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -22); ctx.stroke();
    leaf(ctx, -2, -10, 18, -0.5, '#5dbb45');
    leaf(ctx, 2, -14, 18, -2.6, '#7ec850');
    leaf(ctx, 0, -20, 16, -1.2, '#8fd45e');
    leaf(ctx, 0, -22, 14, -1.9, '#5dbb45');
    ellipse(ctx, -8, -24, 4, 3.5, c.leaf);
    ellipse(ctx, 8, -26, 4, 3.5, c.leaf);
  } else {
    if (cropId === 'radish') {
      leaf(ctx, -4, -16, 20, -0.6, '#5dbb45');
      leaf(ctx, 4, -18, 20, -2.5, '#7ec850');
      leaf(ctx, 0, -22, 18, -1.3, '#8fd45e');
      ellipse(ctx, -7, -4, 8, 6, c.fruit);
      ellipse(ctx, 7, -4, 8, 6, '#e85d75');
      ellipse(ctx, 0, -2, 7, 5, c.fruit);
    } else if (cropId === 'carrot') {
      ctx.lineWidth = 1.6;
      for (const a of [-1.9, -1.57, -1.25]) {
        ctx.beginPath(); ctx.moveTo(0, -8); ctx.lineTo(Math.cos(a) * 16, -8 + Math.sin(a) * 20); ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(-7, -6); ctx.lineTo(7, -6); ctx.lineTo(0, 8); ctx.closePath();
      ctx.fillStyle = c.fruit; ctx.fill();
    } else if (cropId === 'tomato') {
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-6, -26); ctx.moveTo(0, 0); ctx.lineTo(7, -24); ctx.stroke();
      leaf(ctx, -6, -14, 16, -0.6, '#5dbb45');
      leaf(ctx, 7, -12, 16, -2.5, '#7ec850');
      ellipse(ctx, -9, -24, 7, 6.5, c.fruit);
      ellipse(ctx, 8, -22, 7, 6.5, c.fruit);
      ellipse(ctx, 0, -30, 7, 6.5, '#f25555');
    } else {
      leaf(ctx, -14, -8, 26, -0.4, '#5dbb45');
      leaf(ctx, 14, -8, 26, -2.7, '#7ec850');
      leaf(ctx, 0, -16, 24, -1.57, '#8fd45e');
      ellipse(ctx, -8, -6, 16, 11, c.fruit);
      ellipse(ctx, 12, -4, 12, 9, '#f59f00');
      ctx.strokeStyle = '#d9480f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-8, -16); ctx.quadraticCurveTo(-8, -6, -8, 4); ctx.stroke();
    }
  }
  ctx.restore();
}

// ---- the gardener: straw hat, overalls, and the watering can in hand ----
function drawGardener(ctx, state, ui) {
  const g = LAYOUT.gardener;
  const x = g.x, y = g.y; // feet
  const can = state.selected === 'can';
  const seed = CROPS[state.selected];
  // shadow
  ellipse(ctx, x, y + 2, 34, 7, 'rgba(0,0,0,0.18)');
  // legs
  ctx.fillStyle = '#3b5bdb';
  ctx.fillRect(x - 13, y - 34, 11, 32);
  ctx.fillRect(x + 3, y - 34, 11, 32);
  // body: overalls + shirt
  rr(ctx, x - 17, y - 66, 34, 36, 8); ctx.fillStyle = '#e8590c'; ctx.fill();
  rr(ctx, x - 14, y - 52, 28, 26, 6); ctx.fillStyle = '#4a7c59'; ctx.fill();
  // head + straw hat
  ellipse(ctx, x, y - 74, 13, 13, '#f2c89b');
  ellipse(ctx, x, y - 82, 22, 6, '#e9c46a');
  ctx.beginPath(); ctx.arc(x, y - 84, 11, Math.PI, 0); ctx.fillStyle = '#e9c46a'; ctx.fill();
  ctx.fillStyle = '#b98a56'; ctx.fillRect(x - 11, y - 88, 22, 3);
  // arm toward the beds, holding the tool
  const armX = x - 16, armY = y - 58;
  ctx.strokeStyle = '#e8590c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(armX, armY); ctx.lineTo(armX - 22, armY + (can ? -6 : 6)); ctx.stroke();
  const hx = armX - 24, hy = armY + (can ? -6 : 6);
  if (can) {
    // watering can, tipped toward the beds
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.35);
    rr(ctx, -14, -10, 26, 20, 5); ctx.fillStyle = '#7fb3d5'; ctx.fill();
    ctx.strokeStyle = '#5d8fb0'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(-13, -4); ctx.lineTo(-26, -12); ctx.stroke();
    ellipse(ctx, -28, -13, 5, 3.5, '#5d8fb0');
    ctx.beginPath(); ctx.arc(8, -2, 8, -1.2, 1.2); ctx.stroke();
    ctx.restore();
  } else if (seed) {
    rr(ctx, hx - 10, hy - 14, 18, 22, 3); ctx.fillStyle = '#fff8e7'; ctx.fill();
    ctx.strokeStyle = seed.fruit; ctx.lineWidth = 2; ctx.strokeRect(hx - 10, hy - 14, 18, 22);
    ellipse(ctx, hx - 1, hy - 3, 5, 4, seed.leaf);
  }
  if (!can) {
    // The can rides at the gardener's hip whenever another tool is in hand,
    // so the watering can is visible in every screenshot, not just when it
    // is the active tool.
    ctx.save(); ctx.translate(x + 21, y - 34);
    rr(ctx, -8, -7, 16, 13, 3); ctx.fillStyle = '#7fb3d5'; ctx.fill();
    ctx.strokeStyle = '#5d8fb0'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-7, -2); ctx.lineTo(-14, -7); ctx.stroke();
    ctx.restore();
  }
  // water droplets arcing from the can to the hovered bed
  if (can && state.hoverPlot >= 0 && !state.over) {
    const bed = LAYOUT.beds[state.hoverPlot];
    const tx = bed.x + bed.w / 2, ty = bed.y + bed.h / 2;
    const sx = hx - 28, sy = hy - 12;
    for (let i = 0; i < 4; i++) {
      const f = ((ui.time * 0.9 + i * 0.25) % 1);
      const dx = sx + (tx - sx) * f;
      const dy = sy + (ty - sy) * f - Math.sin(f * Math.PI) * 46;
      ellipse(ctx, dx, dy, 3.2, 4.2, 'rgba(66, 135, 245, 0.85)');
    }
  }
}

// ---- the whole frame ----
export function drawGame(ctx, state, ui) {
  const season = seasonForDay(state.day);
  // sky
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, season.skyTop);
  sky.addColorStop(1, season.skyBot);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  // sun + clouds
  ellipse(ctx, 1180, 60, 30, 30, '#ffd43b');
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ellipse(ctx, 180, 42, 46, 14, 'rgba(255,255,255,0.85)');
  ellipse(ctx, 700, 30, 54, 15, 'rgba(255,255,255,0.7)');
  // grass
  ctx.fillStyle = season.grass;
  ctx.fillRect(0, 60, W, H - 60);
  // fence
  ctx.fillStyle = '#a4713b';
  ctx.fillRect(0, 64, W, 6);
  for (let x = 40; x < W; x += 90) ctx.fillRect(x, 56, 8, 22);

  // beds
  for (let i = 0; i < state.plots.length; i++) {
    const plot = state.plots[i];
    const r = LAYOUT.beds[i];
    const soil = plot.moisture === 2 ? '#6e4423' : plot.moisture === 1 ? '#8a5a33' : '#b98a56';
    rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fillStyle = soil; ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 2; ctx.stroke();
    // furrows
    ctx.strokeStyle = 'rgba(0,0,0,0.12)'; ctx.lineWidth = 3;
    for (let f = 1; f <= 3; f++) {
      ctx.beginPath(); ctx.moveTo(r.x + 14, r.y + f * (r.h / 4)); ctx.lineTo(r.x + r.w - 14, r.y + f * (r.h / 4)); ctx.stroke();
    }
    if (plot.flower && !plot.crop) {
      ellipse(ctx, r.x + 26, r.y + 24, 5, 5, '#ff8fa3');
      ellipse(ctx, r.x + r.w - 26, r.y + r.h - 22, 5, 5, '#ffd43b');
    }
    if (plot.stone && !plot.crop) ellipse(ctx, r.x + r.w - 30, r.y + 26, 7, 5, '#9c9c9c');
    if (plot.crop) {
      const stage = stageOf(plot);
      drawCrop(ctx, plot.crop, stage, r.x + r.w / 2, r.y + r.h - 26, 1.5);
      if (isMature(plot)) {
        text(ctx, 'Ready!', r.x + r.w / 2, r.y + 24, 15, '#fff3bf', true, 'center');
      }
    } else {
      text(ctx, 'empty', r.x + r.w / 2, r.y + r.h - 12, 13, 'rgba(255,255,255,0.75)', false, 'center');
    }
    if (plot.moisture === 2) ellipse(ctx, r.x + r.w - 20, r.y + 20, 7, 9, 'rgba(66,135,245,0.9)');
    if (i === state.hoverPlot && !state.over) {
      rr(ctx, r.x - 3, r.y - 3, r.w + 6, r.h + 6, 16);
      ctx.strokeStyle = '#ffd43b'; ctx.lineWidth = 3; ctx.stroke();
    }
  }

  drawGardener(ctx, state, ui);

  // particles + floating texts
  for (const p of ui.particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.globalAlpha = a;
    if (p.kind === 'drop') ellipse(ctx, p.x, p.y, 3, 4, '#4290f5');
    else if (p.kind === 'leaf') ellipse(ctx, p.x, p.y, 4, 2.5, '#5dbb45');
    else ellipse(ctx, p.x, p.y, 3.5, 3.5, '#ffd43b');
    ctx.globalAlpha = 1;
  }
  for (const f of ui.floats) {
    ctx.globalAlpha = Math.max(0, f.life / f.maxLife);
    text(ctx, f.text, f.x, f.y, 20, f.color, true, 'center');
    ctx.globalAlpha = 1;
  }

  drawTopBar(ctx, state, season);
  drawPouch(ctx, state, ui);
  drawBasket(ctx, state);
  drawStar(ctx, state, season);
  drawToolBelt(ctx, state, ui);
  drawHints(ctx);

  // hover tooltip over a bed — only once the mouse has actually moved, so a
  // staged screenshot never hides the title behind a tooltip.
  if (state.hoverPlot >= 0 && !state.over && ui.mouse && ui.mouse.x >= 0) {
    const plot = state.plots[state.hoverPlot];
    let line;
    if (!plot.crop) line = state.selected && CROPS[state.selected] ? `Empty bed — plant ${CROPS[state.selected].name}` : 'Empty bed';
    else if (isMature(plot)) line = `${CROPS[plot.crop].name} is ready — click to harvest!`;
    else line = `${CROPS[plot.crop].name} · growing ${plot.growth}/${CROPS[plot.crop].days} · ${plot.moisture > 0 ? 'moist' : 'dry — water it'}`;
    ctx.font = `14px ${FONT}`;
    const w = ctx.measureText(line).width + 20;
    const tx = Math.min(Math.max(8, ui.mouse.x + 14), W - w - 8);
    const ty = Math.min(ui.mouse.y + 18, H - 40);
    rr(ctx, tx, ty, w, 26, 8); ctx.fillStyle = 'rgba(33,37,41,0.92)'; ctx.fill();
    text(ctx, line, tx + 10, ty + 18, 14, '#ffffff');
  }

  // day banner
  if (ui.banner) {
    ctx.globalAlpha = Math.min(1, ui.banner.t * 1.4);
    ctx.fillStyle = 'rgba(33,37,41,0.55)';
    ctx.fillRect(0, 0, W, H);
    text(ctx, ui.banner.text, W / 2, H / 2 - 8, 44, '#ffffff', true, 'center');
    text(ctx, 'tend the beds, then end the day', W / 2, H / 2 + 34, 20, '#ffe8cc', false, 'center');
    ctx.globalAlpha = 1;
  }

  // game over
  if (state.over) {
    ctx.fillStyle = 'rgba(33,37,41,0.6)';
    ctx.fillRect(0, 0, W, H);
    rr(ctx, W / 2 - 260, H / 2 - 130, 520, 260, 18);
    ctx.fillStyle = '#fff8e7'; ctx.fill();
    ctx.strokeStyle = season.accent; ctx.lineWidth = 4; ctx.stroke();
    text(ctx, state.won ? 'Harvest Festival!' : "Season's End", W / 2, H / 2 - 78, 34, '#343a40', true, 'center');
    text(ctx, state.won ? 'You beat the goal — a bumper harvest!' : 'The year is over — the garden rests.', W / 2, H / 2 - 40, 17, '#495057', false, 'center');
    text(ctx, `Earned ${state.earned} coins  ·  goal ${GOAL_COINS}  ·  ${Object.values(state.harvested).reduce((a, b) => a + b, 0)} crops picked`, W / 2, H / 2 + 2, 17, '#343a40', false, 'center');
    text(ctx, 'Press R to play again', W / 2, H / 2 + 52, 18, '#e8590c', true, 'center');
  }
}

function drawTopBar(ctx, state, season) {
  ctx.fillStyle = 'rgba(255,248,231,0.96)';
  ctx.fillRect(0, 0, W, 58);
  ctx.fillStyle = season.accent;
  ctx.fillRect(0, 58, W, 3);
  text(ctx, 'Verdant Valley', 24, 36, 26, '#343a40', true);
  text(ctx, `Day ${Math.min(state.day, 28)} · ${season.name}`, 252, 35, 18, '#495057', true);
  // season calendar: four blocks, seven day cells each
  let cx = 430;
  for (const s of SEASONS) {
    const active = s.id === season.id;
    rr(ctx, cx, 8, 104, 42, 8);
    ctx.fillStyle = active ? '#fff3bf' : '#f1f3f5'; ctx.fill();
    ctx.strokeStyle = active ? season.accent : '#ced4da'; ctx.lineWidth = active ? 2.5 : 1; ctx.stroke();
    text(ctx, s.name, cx + 8, 24, 13, '#343a40', true);
    ellipse(ctx, cx + 92, 19, 5, 5, CROPS[s.featured].fruit);
    for (let d = 0; d < 7; d++) {
      const dayNo = s.firstDay + d;
      const cellX = cx + 8 + d * 13;
      ctx.fillStyle = dayNo === state.day ? season.accent : dayNo < state.day ? '#adb5bd' : '#dee2e6';
      ctx.fillRect(cellX, 30, 11, 12);
    }
    cx += 110;
  }
  // coins
  ellipse(ctx, 920, 30, 12, 12, '#ffd43b');
  ctx.strokeStyle = '#f08c00'; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `${state.coins}`, 938, 36, 20, '#343a40', true);
  // goal progress
  text(ctx, `Goal ${GOAL_COINS}`, 1000, 26, 14, '#495057', true);
  rr(ctx, 1000, 32, 232, 12, 6); ctx.fillStyle = '#dee2e6'; ctx.fill();
  rr(ctx, 1000, 32, Math.max(8, 232 * Math.min(1, state.earned / GOAL_COINS)), 12, 6); ctx.fillStyle = season.accent; ctx.fill();
  text(ctx, `earned ${state.earned}`, 1000, 58, 12, '#868e96');
}

function drawPouch(ctx, state, ui) {
  const p = LAYOUT.pouch;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fillStyle = 'rgba(255,248,231,0.96)'; ctx.fill();
  text(ctx, 'Seed Pouch — click a packet to buy one', p.x + 14, p.y + 22, 15, '#343a40', true);
  for (let i = 0; i < CROP_ORDER.length; i++) {
    const id = CROP_ORDER[i];
    const c = CROPS[id];
    const y = p.rowY0 + i * p.rowH;
    const sel = state.selected === id;
    if (sel) { rr(ctx, p.x + 8, y - 4, p.w - 16, p.rowH - 6, 8); ctx.fillStyle = '#fff3bf'; ctx.fill(); }
    ellipse(ctx, p.x + 28, y + 22, 13, 13, c.fruit);
    drawCrop(ctx, id, 2, p.x + 28, y + 34, 0.55);
    text(ctx, c.name, p.x + 52, y + 18, 16, '#343a40', true);
    text(ctx, `${c.days} days · sells ${c.sell}`, p.x + 52, y + 38, 13, '#868e96');
    text(ctx, `×${state.seeds[id]}`, p.x + p.w - 96, y + 22, 17, '#343a40', true);
    text(ctx, `buy ${c.seedCost}`, p.x + p.w - 96, y + 40, 13, '#e8590c', true);
    if (sel) text(ctx, 'in hand', p.x + p.w - 52, y + 22, 12, '#e8590c', true);
  }
}

function drawBasket(ctx, state) {
  const p = LAYOUT.basket;
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fillStyle = 'rgba(255,248,231,0.96)'; ctx.fill();
  text(ctx, 'Harvest Basket', p.x + 14, p.y + 22, 15, '#343a40', true);
  let x = p.x + 16;
  for (const id of CROP_ORDER) {
    const c = CROPS[id];
    ellipse(ctx, x + 16, p.y + 52, 14, 14, c.fruit);
    drawCrop(ctx, id, 3, x + 16, p.y + 66, 0.5);
    text(ctx, `×${state.harvested[id]}`, x, p.y + 96, 15, '#343a40', true, 'center');
    text(ctx, c.name, x, p.y + 116, 12, '#868e96', false, 'center');
    x += 86;
  }
  text(ctx, `Total earned: ${state.earned} coins`, p.x + 14, p.y + 150, 15, '#343a40', true);
}

function drawStar(ctx, state, season) {
  const p = LAYOUT.star;
  const c = CROPS[season.featured];
  rr(ctx, p.x, p.y, p.w, p.h, 12); ctx.fillStyle = '#fff3bf'; ctx.fill();
  ctx.strokeStyle = season.accent; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, `★ Season's Star: ${c.name}`, p.x + 14, p.y + 26, 17, '#343a40', true);
  text(ctx, `sells DOUBLE in ${season.name} — ${c.sell} → ${c.sell * 2} coins`, p.x + 14, p.y + 52, 14, '#495057');
  drawCrop(ctx, season.featured, 3, p.x + p.w - 44, p.y + 78, 1.0);
  text(ctx, 'Plant it now, cash in before the season turns.', p.x + 14, p.y + 84, 13, '#868e96');
}

function drawToolBelt(ctx, state, ui) {
  for (const t of LAYOUT.tools) {
    const active = state.selected === t.id;
    rr(ctx, t.x, t.y, t.w, t.h, 10);
    ctx.fillStyle = active ? '#ffe8cc' : 'rgba(255,248,231,0.96)'; ctx.fill();
    ctx.strokeStyle = active ? '#e8590c' : '#ced4da'; ctx.lineWidth = active ? 2.5 : 1; ctx.stroke();
    if (t.id === 'can') {
      rr(ctx, t.x + 22, t.y + 22, 26, 18, 4); ctx.fillStyle = '#7fb3d5'; ctx.fill();
      ctx.strokeStyle = '#5d8fb0'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(t.x + 22, t.y + 28); ctx.lineTo(t.x + 10, t.y + 20); ctx.stroke();
      text(ctx, 'Watering can', t.x + t.w / 2, t.y + 56, 13, '#343a40', true, 'center');
      text(ctx, '[W]', t.x + t.w - 10, t.y + 16, 12, '#868e96', false, 'right');
    } else if (t.id === 'hand') {
      ellipse(ctx, t.x + t.w / 2, t.y + 28, 13, 13, '#f2c89b');
      text(ctx, 'Hand', t.x + t.w / 2, t.y + 56, 13, '#343a40', true, 'center');
      text(ctx, '[H]', t.x + t.w - 10, t.y + 16, 12, '#868e96', false, 'right');
    } else {
      const c = CROPS[t.id];
      drawCrop(ctx, t.id, 2, t.x + t.w / 2, t.y + 34, 0.7);
      text(ctx, c.name, t.x + t.w / 2, t.y + 56, 13, '#343a40', true, 'center');
      text(ctx, `[${CROP_ORDER.indexOf(t.id) + 1}]`, t.x + t.w - 10, t.y + 16, 12, '#868e96', false, 'right');
    }
  }
  // End Day button
  const b = LAYOUT.endDay;
  rr(ctx, b.x, b.y, b.w, b.h, 12); ctx.fillStyle = '#2b8a3e'; ctx.fill();
  text(ctx, 'End Day  →', b.x + b.w / 2, b.y + 32, 22, '#ffffff', true, 'center');
  text(ctx, 'crops grow · soil dries  (Space)', b.x + b.w / 2, b.y + 56, 13, '#d3f9d8', false, 'center');
}

function drawHints(ctx) {
  text(ctx, 'Click a bed to plant, water or harvest  ·  1–4 pick a seed  ·  W watering can  ·  H hand  ·  Space end day  ·  M sound', 24, 762, 14, 'rgba(255,255,255,0.95)');
}
