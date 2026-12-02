// Verdant Valley — game state and rules. Pure logic, no DOM: Node can import
// this file and play the whole game, which is how it is unit-tested.
import { CROPS, CROP_ORDER, GRID_COLS, GRID_ROWS, GOAL_COINS, START_COINS, START_SEEDS, TOTAL_DAYS, seasonForDay, salePrice } from './config.js';

export { CROP_ORDER, seasonForDay, salePrice };

// Tiny seeded RNG, only for decoration (flowers, stones) so a fresh garden
// looks the same every time it is dealt.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function newGame(seed = 7) {
  const rng = mulberry32(seed);
  const plots = [];
  for (let i = 0; i < GRID_COLS * GRID_ROWS; i++) {
    plots.push({ crop: null, growth: 0, moisture: 0, flower: rng() < 0.16, stone: rng() < 0.1 });
  }
  return {
    day: 1,
    coins: START_COINS,
    earned: 0,
    seeds: { ...START_SEEDS },
    harvested: { radish: 0, carrot: 0, tomato: 0, pumpkin: 0 },
    plots,
    selected: 'radish',
    hoverPlot: -1,
    over: false,
    won: false,
  };
}

export function plotAt(state, col, row) {
  return state.plots[row * GRID_COLS + col];
}

// Growth stage of a plot's crop: 0 seed, 1 sprout, 2 bush, 3 mature; -1 empty.
export function stageOf(plot) {
  if (!plot.crop) return -1;
  const crop = CROPS[plot.crop];
  if (plot.growth >= crop.days) return 3;
  if (plot.growth === 0) return 0;
  return plot.growth / crop.days < 0.5 ? 1 : 2;
}

export function isMature(plot) {
  return !!plot.crop && plot.growth >= CROPS[plot.crop].days;
}

// Plant the selected seed in a plot. Returns 'ok' or a reason it refused.
export function plantSeed(state, idx) {
  const plot = state.plots[idx];
  if (plot.crop) return 'taken';
  const id = state.selected;
  const crop = CROPS[id];
  if (!crop) return 'tool';
  if (state.seeds[id] <= 0) return 'noseed';
  state.seeds[id] -= 1;
  plot.crop = id;
  plot.growth = 0;
  return 'ok';
}

// Water a bed: soil holds moisture for two days of growth.
export function waterBed(state, idx) {
  state.plots[idx].moisture = 2;
  return 'ok';
}

// Harvest a mature crop. Returns { price, id } or a refusal reason.
export function harvestBed(state, idx) {
  const plot = state.plots[idx];
  if (!isMature(plot)) return 'notready';
  const id = plot.crop;
  const price = salePrice(id, state.day);
  state.coins += price;
  state.earned += price;
  state.harvested[id] += 1;
  plot.crop = null;
  plot.growth = 0;
  return { price, id };
}

// Buy one more seed of a crop from the pouch.
export function buySeed(state, id) {
  const crop = CROPS[id];
  if (state.coins < crop.seedCost) return 'poor';
  state.coins -= crop.seedCost;
  state.seeds[id] += 1;
  return 'ok';
}

// End the day: every watered crop grows one step, every bed dries one notch.
// Water carries between days — a bed watered today is still moist tomorrow.
export function endDay(state) {
  for (const plot of state.plots) {
    if (plot.crop && plot.moisture > 0) plot.growth += 1;
    plot.moisture = Math.max(0, plot.moisture - 1);
  }
  state.day += 1;
  if (state.day > TOTAL_DAYS) {
    state.over = true;
    state.won = state.earned >= GOAL_COINS;
  }
  return state.day;
}

// Stage a plot directly (used by the screenshot stager to build a real,
// reachable garden state through the game's own fields).
export function setPlot(state, idx, crop, growth, moisture) {
  const plot = state.plots[idx];
  plot.crop = crop;
  plot.growth = growth;
  plot.moisture = moisture;
}
