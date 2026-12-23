// Where a beam or a stream actually runs, as drawable segments. Same walk as traceLight and
// traceWater in bed.js, but recording every step. Pure; the board art and the tests use it.
import { DX, DY, key } from './bed.js';

export const OPEN_SIDES = {
  straight: { H: [1, 3], V: [0, 2] },
  elbow: { NE: [0, 1], ES: [1, 2], SW: [2, 3], WN: [3, 0] },
  tee: { N: [1, 2, 3], E: [0, 2, 3], S: [0, 1, 3], W: [0, 1, 2] },
};
const MIRROR = { '/': { 1: 0, 0: 1, 3: 2, 2: 3 }, '\\': { 1: 2, 2: 1, 3: 0, 0: 3 } };
const inside = (g, c, r) => c >= 0 && r >= 0 && c < g.cols && r < g.rows;

/**
 * Segments of every beam in cell units (a cell centre is an integer pair): { x0, y0, x1, y1, level }.
 * A beam starts at the outer edge of the glass it comes through. `ends` are the places it stops, with a kind.
 */
export function beamSegments(g, placed, beams, through = false) {
  const segs = []; const ends = []; const seen = new Set(); const stack = beams.map((b) => ({ ...b }));
  while (stack.length) {
    let { c, r, dir, level } = stack.pop();
    let sx = c - DX[dir] * 0.5; let sy = r - DY[dir] * 0.5;
    const push = (x, y, lv) => { if (Math.abs(x - sx) + Math.abs(y - sy) > 1e-6) segs.push({ x0: sx, y0: sy, x1: x, y1: y, level: lv }); };
    for (;;) {
      if (!inside(g, c, r) || level < 1) { push(c - DX[dir] * 0.5, r - DY[dir] * 0.5, level); break; }
      const id = `${c},${r},${dir},${level}`; if (seen.has(id)) break; seen.add(id);
      const k = key(c, r); const ch = g.cells[k];
      if (ch === '#') { push(c - DX[dir] * 0.5, r - DY[dir] * 0.5, level); ends.push({ c, r, kind: 'shadow', dir }); break; }
      if (ch !== '.') { push(c, r, level); ends.push({ c, r, kind: 'pot', level }); if (through) { sx = c; sy = r; c += DX[dir]; r += DY[dir]; continue; } break; }
      const p = placed[k];
      if (p?.kind === 'mirror') { push(c, r, level); dir = MIRROR[p.o][dir]; sx = c; sy = r; }
      else if (p?.kind === 'blind') { push(c, r, level); ends.push({ c, r, kind: 'blind', dir }); break; }
      else if (p?.kind === 'muslin') { push(c, r, level); level -= 1; if (level < 1) { ends.push({ c, r, kind: 'muslin' }); break; } sx = c; sy = r; }
      c += DX[dir]; r += DY[dir];
    }
  }
  return { segs, ends };
}

/**
 * The water: every piece it runs through with the sips it carries, and where it spills.
 * Returns { flows: [{c, r, from, outs, amt}], spills: [{c, r, dir, amt}], clashes: [{c, r}], feeds: [{c, r, amt}] }.
 */
export function waterFlows(g, placed, sources) {
  const flows = []; const spills = []; const clashes = []; const feeds = []; const visited = new Set();
  const open = (p) => OPEN_SIDES[p.kind]?.[p.o];
  function enter(c, r, from, amt) {
    const k = key(c, r);
    if (!inside(g, c, r) || g.cells[k] === '#') { spills.push({ c: c - DX[(from + 2) % 4], r: r - DY[(from + 2) % 4], dir: (from + 2) % 4, amt, wall: true }); return; }
    if (g.cells[k] !== '.') { feeds.push({ c, r, amt }); return; }
    const p = placed[k]; const o = p && open(p);
    if (!o || !o.includes(from)) { spills.push({ c: c - DX[(from + 2) % 4], r: r - DY[(from + 2) % 4], dir: (from + 2) % 4, amt }); return; }
    if (visited.has(k)) { clashes.push({ c, r }); return; }
    visited.add(k);
    const outs = o.filter((d) => d !== from); const share = amt / outs.length;
    flows.push({ c, r, from, outs, amt });
    for (const d of outs) enter(c + DX[d], r + DY[d], (d + 2) % 4, share);
  }
  for (const s of sources) enter(s.c + DX[s.dir], s.r + DY[s.dir], (s.dir + 2) % 4, s.units);
  return { flows, spills, clashes, feeds };
}
