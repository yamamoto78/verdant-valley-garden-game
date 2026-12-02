// Verdant Valley — wiring and game loop. One file, one job: own the live
// state, turn input into state changes with particles and sound, and draw
// every frame. ?shot=1..4 stages a garden for screenshots; ?selftest=1 runs
// the rules headlessly and reports PASS/FAIL in the page title.
import { CROPS, seasonForDay } from './config.js';
import { newGame, plantSeed, waterBed, harvestBed, buySeed, endDay, isMature, stageOf } from './state.js';
import { W, H, LAYOUT, drawGame } from './render.js';
import { attachInput } from './input.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(location.search);
const shotNo = Number(params.get('shot') || 0);
let state = shotNo >= 1 && shotNo <= 4 ? stageShot(shotNo) : newGame(7);

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = W;
canvas.height = H;

// Fit the 16:10 canvas in the window without stretching.
function fit() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', fit);
fit();

const ui = {
  time: 0,
  mouse: { x: -1, y: -1 },
  banner: null,
  particles: [],
  floats: [],
};

function burst(x, y, kind, n, spread = 60) {
  for (let i = 0; i < n; i++) {
    ui.particles.push({
      x, y,
      vx: (Math.random() - 0.5) * spread,
      vy: -Math.random() * 70 - 20,
      life: 0.7, maxLife: 0.7,
      kind,
    });
  }
}
function floatText(x, y, text, color) {
  ui.floats.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}
function bedCenter(idx) {
  const r = LAYOUT.beds[idx];
  return { x: r.x + r.w / 2, y: r.y + r.h / 2 };
}
function showBanner() {
  const s = seasonForDay(state.day);
  ui.banner = { text: state.day > 28 ? "Season's End" : `Day ${state.day} · ${s.name}`, t: 1.5 };
}

const ctrl = {
  getState: () => state,
  select(id) {
    state.selected = id;
    sfx('click');
  },
  actOnBed(idx) {
    const plot = state.plots[idx];
    const c = bedCenter(idx);
    if (isMature(plot)) {
      const got = harvestBed(state, idx);
      if (got && got.price) {
        burst(c.x, c.y - 20, 'spark', 12);
        floatText(c.x, c.y - 60, `+${got.price}`, '#e8590c');
        sfx('harvest');
        sfx('coin');
      }
      return;
    }
    if (state.selected === 'can') {
      waterBed(state, idx);
      burst(c.x, c.y - 10, 'drop', 10);
      sfx('water');
    } else if (CROPS[state.selected]) {
      const r = plantSeed(state, idx);
      if (r === 'ok') { burst(c.x, c.y, 'leaf', 8); sfx('plant'); }
      else sfx('error');
    }
  },
  buySeed(id) {
    const r = buySeed(state, id);
    if (r === 'ok') { sfx('coin'); state.selected = id; }
    else sfx('error');
  },
  endDay() {
    endDay(state);
    showBanner();
    sfx('day');
  },
  toggleMute() {
    setMuted(!isMuted());
    sfx('click');
  },
  restart() {
    state = newGame((Date.now() % 100000) + 1);
    showBanner();
  },
};

attachInput(canvas, ctrl);
canvas.addEventListener('mousemove', (e) => {
  const r = canvas.getBoundingClientRect();
  ui.mouse.x = (e.clientX - r.left) * (W / r.width);
  ui.mouse.y = (e.clientY - r.top) * (H / r.height);
});

// Headless self-test: play the rules on a throwaway state and report in the
// page title, so a headless browser run can verify the game without a mouse.
function runSelfTest() {
  const checks = [];
  const ok = (name, cond) => checks.push([name, !!cond]);
  const t = newGame(11);
  t.selected = 'radish';
  ok('plant radish', plantSeed(t, 0) === 'ok');
  ok('seeds spent', t.seeds.radish === 2);
  ok('replant refused', plantSeed(t, 0) === 'taken');
  ok('water sets moisture', waterBed(t, 0) === 'ok' && t.plots[0].moisture === 2);
  endDay(t);
  ok('grew one step', t.plots[0].growth === 1 && t.plots[0].moisture === 1);
  endDay(t);
  ok('mature after 2 days', t.plots[0].growth === 2 && isMature(t.plots[0]));
  const got = harvestBed(t, 0);
  ok('harvest pays 6', got && got.price === 6 && t.coins === 36 && t.earned === 6);
  ok('harvest empty refused', harvestBed(t, 0) === 'notready');
  ok('buy pumpkin', buySeed(t, 'pumpkin') === 'ok' && t.coins === 28 && t.seeds.pumpkin === 2);
  t.selected = 'pumpkin';
  ok('no-seed refused', (() => { t.seeds.pumpkin = 0; return plantSeed(t, 1) === 'noseed'; })());
  ok('dry bed stalls', (() => {
    const u = newGame(3);
    u.selected = 'carrot';
    plantSeed(u, 0);
    endDay(u);
    return u.plots[0].growth === 0;
  })());
  ok('season star doubles', (() => {
    const u = newGame(5);
    u.day = 10; // Summer, tomato is the star
    u.selected = 'tomato';
    plantSeed(u, 0);
    u.plots[0].growth = 5;
    const h = harvestBed(u, 0);
    return h && h.price === 36;
  })());
  for (let d = 0; d < 30; d++) endDay(t);
  ok('game ends day 28', t.over === true && t.day === 29);
  const failed = checks.filter(([, c]) => !c).map(([n]) => n);
  const verdict = failed.length === 0 ? 'SELFTEST PASS' : `SELFTEST FAIL: ${failed.join(', ')}`;
  document.title = verdict;
  const div = document.createElement('div');
  div.id = 'selftest';
  div.textContent = verdict;
  document.body.appendChild(div);
}

if (params.get('selftest') === '1') setTimeout(runSelfTest, 400);

if (params.get('probe') === '1') {
  setTimeout(() => {
    const summary = {
      day: state.day, coins: state.coins, earned: state.earned,
      selected: state.selected, hoverPlot: state.hoverPlot,
      plots: state.plots.map((p) => [p.crop, p.growth, p.moisture]),
    };
    document.title = `PROBE ${JSON.stringify(summary)}`;
  }, 600);
}

let last = performance.now();
let firstFrame = true;
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  ui.time += dt;
  if (ui.banner) {
    ui.banner.t -= dt;
    if (ui.banner.t <= 0) ui.banner = null;
  }
  for (const p of ui.particles) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; }
  ui.particles = ui.particles.filter((p) => p.life > 0);
  for (const f of ui.floats) { f.life -= dt; f.y -= 34 * dt; }
  ui.floats = ui.floats.filter((f) => f.life > 0);
  drawGame(ctx, state, ui);
  if (firstFrame) {
    firstFrame = false;
    // Hooks for the playtest driver: the live state and a ready flag.
    window.__game = { get state() { return state; } };
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
