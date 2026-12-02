// Verdant Valley — mouse and keyboard. One file, one job: turn pointer and
// key events into game actions, using the hit-testing render.js exports.
import { W, H, bedAtPoint, toolAtPoint, endDayAtPoint, pouchRowAtPoint } from './render.js';
import { CROPS } from './config.js';

// ctrl: { getState(), select(id), actOnBed(idx), buySeed(id), endDay(),
//         toggleMute(), restart() } — main.js builds it around its live state.
export function attachInput(canvas, ctrl) {
  function toGame(e) {
    const r = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - r.left) * (W / r.width),
      y: (e.clientY - r.top) * (H / r.height),
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toGame(e);
    const st = ctrl.getState();
    st.hoverPlot = bedAtPoint(p.x, p.y);
    const overSomething = st.hoverPlot >= 0 || toolAtPoint(p.x, p.y) || endDayAtPoint(p.x, p.y) || pouchRowAtPoint(p.x, p.y);
    canvas.style.cursor = overSomething ? 'pointer' : 'default';
  });

  canvas.addEventListener('mouseleave', () => {
    ctrl.getState().hoverPlot = -1;
  });

  canvas.addEventListener('click', (e) => {
    const p = toGame(e);
    const st = ctrl.getState();
    if (st.over) return;
    const row = pouchRowAtPoint(p.x, p.y);
    if (row) { ctrl.buySeed(row); return; }
    const tool = toolAtPoint(p.x, p.y);
    if (tool) { ctrl.select(tool); return; }
    if (endDayAtPoint(p.x, p.y)) { ctrl.endDay(); return; }
    const bed = bedAtPoint(p.x, p.y);
    if (bed >= 0) ctrl.actOnBed(bed);
  });

  window.addEventListener('keydown', (e) => {
    const st = ctrl.getState();
    if (e.key === ' ') { e.preventDefault(); if (!st.over) ctrl.endDay(); return; }
    if (e.key === 'Enter' && !st.over) { ctrl.endDay(); return; }
    if (e.key === 'm' || e.key === 'M') { ctrl.toggleMute(); return; }
    if (e.key === 'r' || e.key === 'R') { ctrl.restart(); return; }
    if (st.over) return;
    const k = e.key.toLowerCase();
    if (k >= '1' && k <= '4') {
      const id = ['radish', 'carrot', 'tomato', 'pumpkin'][Number(k) - 1];
      ctrl.select(id);
    } else if (k === 'w' || k === '5') ctrl.select('can');
    else if (k === 'h' || k === '6') ctrl.select('hand');
  });
}
