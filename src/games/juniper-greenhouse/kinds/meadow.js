// p11: fly the bee. Tap flowers in order to draw the route; the bee carries pollen only between flowers of
// the same kind, so a daisy then a daisy lands a seed and a daisy then a lavender does not. Phlox are too
// deep for a bee. The key lets her go.
import { FLOWERS, VISITORS, runRoute } from '../rules/route.js';
import { meadowFor } from '../judge.js';
import { fitGrid } from '../layout.js';
import { medallion, flowerHead } from '../art/pieces.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, plate, glowAt, ghostAt, clearMarks, pageCentre, shake } from './common.js';

export const SPECIES_COL = { daisy: P.cream, lavender: P.indigoPale, phlox: P.madder, honeysuckle: P.goldPale };
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));

export function meadow(kc) {
  const { p, lay, L } = kc;
  const m = meadowFor(p); const rows = p.grid.length; const cols = p.grid[0].length;
  // wide: the bee waits in a column at the left; on a phone it waits in a row on top so the cells stay 64 px
  const narrow = lay.board.w < 520 && !lay.compact; // a phone on its side is short, not narrow: the bee waits in a column
  const g = narrow ? fitGrid({ x: 0, y: 0, w: lay.board.w, h: lay.board.h }, lay.frame + 4, cols, rows + 1, 120) : fitGrid({ x: 0, y: 0, w: lay.board.w, h: lay.board.h }, lay.frame + 4, cols + 1, rows, 120);
  const R = narrow ? (c, r) => ({ x: g.x + c * g.cell, y: g.y + (r + 1) * g.cell, w: g.cell, h: g.cell }) : (c, r) => ({ x: g.x + (c + 1) * g.cell, y: g.y + r * g.cell, w: g.cell, h: g.cell });
  let flying = null; let done = null;
  const route = () => kc.placed.route;
  const pol = () => runRoute(m, 'bee', route(), null) || new Set();
  function board() {
    let s = plate(g.x - 4, g.y - 8, g.w + 8, g.h + 16);
    const rt = route(); const pollinated = pol();
    for (const [k, fl] of Object.entries(m.flowers)) {
      const [c, r] = k.split(',').map(Number); const q = R(c, r);
      const deep = FLOWERS[fl.species].depth > VISITORS.bee.tongue;
      s += `<g opacity="${deep ? 0.55 : 1}" transform="translate(${f(q.x + q.w * 0.05)} ${f(q.y + q.h * 0.04)}) scale(${f(q.w * 0.9 / 100)})">${flowerHead(fl.species)}</g>`;
      s += `<path d="M ${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.62)} V ${f(q.y + q.h * 0.92)}" stroke="${P.olive}" stroke-width="4"/>`;
      if (fl.seed) s += `<g transform="translate(${f(q.x + q.w * 0.84)} ${f(q.y + q.h * 0.18)})"><circle r="${f(q.w * 0.12)}" fill="${pollinated.has(k) ? P.gold : P.cream}" stroke="${P.ink}" stroke-width="2.2"/><path d="M -3 2 q 3 -8 6 0" stroke="${P.ink}" stroke-width="1.8" fill="none"/>${pollinated.has(k) ? `<circle r="${f(q.w * 0.2)}" fill="none" stroke="${P.gold}" stroke-width="2.4" stroke-dasharray="2 5"/>` : ''}</g>`;
      if (deep) s += `<path d="M ${f(q.x + q.w * 0.2)} ${f(q.y + q.h * 0.2)} l ${f(q.w * 0.6)} ${f(q.h * 0.6)}" stroke="${P.ink}" stroke-width="2" opacity=".35"/>`;
    }
    // the cells the bee can reach from its last stop wear a faint dotted ring
    if (rt.length && !kc.solved) for (const k of Object.keys(m.flowers)) if (valid(k)) { const [c, r] = k.split(',').map(Number); const q = R(c, r); s += `<circle cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h * 0.4)}" r="${f(q.w * 0.47)}" fill="none" stroke="${P.goldPale}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round" opacity=".85"/>`; }
    // the route
    if (rt.length) {
      const pts = rt.map((k) => { const [c, r] = k.split(',').map(Number); const q = R(c, r); return [q.x + q.w / 2, q.y + q.h / 2]; });
      const start = narrow ? [g.x + g.cell * 0.5, g.y + g.cell * 0.5] : [g.x + g.cell * 0.5, pts[0][1]];
      const all = [start, ...pts];
      s += `<path d="${all.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')}" fill="none" stroke="${P.madderDk}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`;
      pts.forEach(([x, y], i) => { s += `<g transform="translate(${f(x)} ${f(y)})"><circle r="15" fill="${P.ink}" opacity=".85"/><text y="6" text-anchor="middle" font-family="Andika" font-weight="700" font-size="17" fill="${P.goldPale}">${i + 1}</text></g>`; });
    }
    // the bee's pollen load while it flies
    return s;
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (const k of Object.keys(m.flowers)) { const [c, r] = k.split(',').map(Number); const t = document.createElement('div'); t.className = 'target'; t.dataset.target = k; t.dataset.r = `flower-${k}`; place(t, R(c, r)); layer.appendChild(t); }
    const b = document.createElement('div'); b.className = 'piece placed bee-home'; b.dataset.piece = 'bee'; b.dataset.from = 'tray'; b.dataset.r = 'bee'; place(b, narrow ? { x: g.x + 2, y: g.y + 2, w: g.cell - 4, h: g.cell - 4 } : { x: g.x + 2, y: g.y + g.h / 2 - g.cell * 0.5, w: g.cell, h: g.cell }); b.innerHTML = medallion('bee'); b.setAttribute('role', 'img'); b.setAttribute('aria-label', 'the bee: drag it to a flower'); layer.appendChild(b);
    // before her first stop one reachable flower breathes a ring
    if (!route().length && !kc.solved) { const first = Object.keys(m.flowers).find(valid); if (first) { const [c, r] = first.split(',').map(Number); const q = R(c, r); const ring = document.createElement('div'); ring.className = 'cue-ring'; place(ring, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 8 }); layer.appendChild(ring); } }
    if (flying) { const e = document.createElement('div'); e.className = 'piece bee-fly'; place(e, flying); e.innerHTML = medallion('bee'); layer.appendChild(e); }
    kc.renderTray([]);
  }
  const valid = (k) => {
    const rt = route(); const fl = m.flowers[k]; if (!fl || rt.includes(k) || rt.length >= VISITORS.bee.stamina) return false;
    if (FLOWERS[fl.species].depth > VISITORS.bee.tongue) return false;
    if (rt.length && cheb(rt[rt.length - 1].split(',').map(Number), k.split(',').map(Number)) > VISITORS.bee.range) return false;
    return true;
  };
  return {
    render,
    accept: (pid, tid) => (typeof tid === 'string' && valid(tid)),
    drop(pid, from, tid) { return this.tapTarget(tid); },
    tapTarget(tid, near) {
      if (!tid && typeof near === 'string') tid = near;
      if (!tid || kc.busy || kc.solved) return;
      if (!valid(tid)) { shake(kc, tid); kc.cue('tuck'); return; }
      const prev = route().length ? m.flowers[route()[route().length - 1]].species : null;
      const sp = m.flowers[tid].species;
      const n = { route: [...route(), tid] };
      const line = !prev ? L.place.carry : prev === sp ? L.place.hit : L.place.miss;
      kc.commit(n, { cue: 'bee', line }); kc.mood('reach', 700);
    },
    hint(level, step) { clearMarks(kc); const [c, r] = step.value.split(',').map(Number); if (level === 1) glowAt(kc, R(c, r)); else ghostAt(kc, R(c, r), `<circle cx="50" cy="50" r="30" fill="${P.gold}"/>`); },
    clearHints: () => clearMarks(kc),
    locate(step) { const [c, r] = step.value.split(',').map(Number); return { type: 'tap', label: `flower ${step.value}`, from: pageCentre(kc, R(c, r)) }; },
    async turnDay() {
      const rt = route(); if (!rt.length) { await new Promise((r) => kc.later(r, 900)); return; }
      kc.cue('bee');
      for (const k of rt) {
        const [c, r] = k.split(',').map(Number); const q = R(c, r);
        flying = { x: q.x + q.w * 0.1, y: q.y - q.h * 0.2, w: q.w * 0.8, h: q.h * 0.8 }; render(); kc.cue('seed');
        await new Promise((res) => kc.later(res, 480));
      }
      flying = null; render(); done = true; void done;
    },
    unmount() {},
  };
}
