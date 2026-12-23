// The Bed: the one material of the game. A grid under glass. Pure rules, no DOM.
// Layers of rules arrive one chapter at a time: needs (Ch1), light (Ch2), water (Ch3),
// flowers + visitors (Ch4), seeds that travel (Ch5). The builder ports this file verbatim to
// src/games/juniper-greenhouse/bed.js and the tests import it.
export const N = 0, E = 1, S = 2, W = 3;
export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
export const key = (c, r) => `${c},${r}`;
const MIRROR = { '/': { [E]: N, [N]: E, [W]: S, [S]: W }, '\\': { [E]: S, [S]: E, [W]: N, [N]: W } };

// ---- parse: rows of strings. '.' free glass cell, '#' pillar, digit/letter = fixed pot (see puzzle.pots)
export function parseGrid(rows) {
  const cells = {};
  rows.forEach((row, r) => [...row].forEach((ch, c) => { cells[key(c, r)] = ch; }));
  return { cols: rows[0].length, rows: rows.length, cells };
}
export const isFree = (g, c, r) => g.cells[key(c, r)] === '.';
const inside = (g, c, r) => c >= 0 && r >= 0 && c < g.cols && r < g.rows;

// ---- piece catalogue: kind -> list of orientations
export const ORIENT = {
  mirror: ['/', '\\'], pane: ['/', '\\'], blind: [''], muslin: [''],
  straight: ['H', 'V'], elbow: ['NE', 'ES', 'SW', 'WN'], tee: ['N', 'E', 'S', 'W'] /* side that is closed */, cross: [''],
};
const OPEN = {
  straight: { H: [E, W], V: [N, S] },
  elbow: { NE: [N, E], ES: [E, S], SW: [S, W], WN: [W, N] },
  tee: { N: [E, S, W], E: [N, S, W], S: [N, E, W], W: [N, E, S] },
  cross: { '': [N, E, S, W] },
};

// ---- light ------------------------------------------------------------------
// beam {c,r,dir,level}: enters cell (c,r) travelling dir. level 2 bright, 1 dim.
export function traceLight(g, placed, beams, through = false) {
  const lit = {}; const touched = new Set(); const frontier = new Set(); const seen = new Set();
  const stack = beams.map((b) => ({ ...b }));
  while (stack.length) {
    let { c, r, dir, level } = stack.pop();
    for (;;) {
      if (!inside(g, c, r) || level < 1) break;
      const id = `${c},${r},${dir},${level}`; if (seen.has(id)) break; seen.add(id);
      const k = key(c, r); const ch = g.cells[k];
      if (ch === '#') break;
      if (ch !== '.') { lit[k] = Math.max(lit[k] || 0, level); if (through) { c += DX[dir]; r += DY[dir]; continue; } break; } // a pot drinks the light; a flower lets it through
      const p = placed[k];
      if (!p) { frontier.add(k); c += DX[dir]; r += DY[dir]; continue; }
      touched.add(k);
      if (p.kind === 'mirror') { dir = MIRROR[p.o][dir]; }
      else if (p.kind === 'blind') break;
      else if (p.kind === 'muslin') { level -= 1; }
      else if (p.kind === 'pane') { level -= 1; if (level < 1) break; const d2 = MIRROR[p.o][dir]; stack.push({ c: c + DX[d2], r: r + DY[d2], dir: d2, level }); }
      c += DX[dir]; r += DY[dir];
    }
  }
  return { lit, touched, frontier };
}

// ---- water ------------------------------------------------------------------
// source {c,r,dir,units}: a barrel/can at cell (c,r) pouring into the neighbour in dir.
export function traceWater(g, placed, sources) {
  const got = {}; const touched = new Set(); const frontier = new Set(); const visited = new Set();
  let spill = 0; let clash = 0;
  function enter(c, r, from, amt) { // water arrives in cell (c,r) travelling away from side `from`'s opposite
    if (!inside(g, c, r)) { spill += amt; return; }
    const k = key(c, r); const ch = g.cells[k];
    if (ch === '#') { spill += amt; return; }
    if (ch !== '.') { got[k] = (got[k] || 0) + amt; return; }
    const p = placed[k];
    if (!p) { frontier.add(k); spill += amt; return; }
    touched.add(k);
    const open = OPEN[p.kind]?.[p.o];
    if (!open) { spill += amt; return; }              // light pieces do not carry water
    if (!open.includes(from)) { spill += amt; return; }
    if (visited.has(k)) { clash += amt; return; }
    visited.add(k);
    const outs = open.filter((d) => d !== from);
    const share = amt / outs.length;
    for (const d of outs) enter(c + DX[d], r + DY[d], (d + 2) % 4, share);
  }
  for (const s of sources) enter(s.c + DX[s.dir], s.r + DY[s.dir], (s.dir + 2) % 4, s.units);
  return { got, touched, frontier, spill, clash };
}

// ---- needs ------------------------------------------------------------------
// need = { bright:[lo,hi], dim:[lo,hi], drops:[lo,hi] } counted over the day's hours. Missing = no rule.
const within = (v, [lo, hi]) => v >= lo - 1e-9 && v <= hi + 1e-9;
export function happy(need, tally) {
  if (need.bright && !within(tally.bright, need.bright)) return false;
  if (need.dim && !within(tally.dim, need.dim)) return false;
  if (need.drops && !within(tally.drops, need.drops)) return false;
  return true;
}
// What is wrong, for the plant's own body language. Returns a list of 'pale','scorched','droop','soggy'.
export function ailments(need, tally) {
  const out = [];
  if (need.bright && tally.bright < need.bright[0]) out.push('pale');
  if (need.bright && tally.bright > need.bright[1]) out.push('scorched');
  if (need.dim && tally.dim < need.dim[0] && !(need.bright && tally.bright >= need.bright[0])) out.push('pale');
  if (need.drops && tally.drops < need.drops[0] - 1e-9) out.push('droop');
  if (need.drops && tally.drops > need.drops[1] + 1e-9) out.push('soggy');
  return out;
}

// ---- one evaluation of a whole bed ------------------------------------------
// puzzle: { grid, pots:{ch:{plant,need}}, hours:[beam...], barrels:[source...], tray:{kind:n} }
export function evaluate(puz, placed) {
  const g = puz.g || (puz.g = parseGrid(puz.grid));
  const tallies = {}; const frontier = new Set(); const touched = new Set();
  for (const k of Object.keys(g.cells)) { const ch = g.cells[k]; if (ch !== '.' && ch !== '#') tallies[k] = { bright: 0, dim: 0, drops: 0 }; }
  for (const hour of puz.hours || []) {
    const t = traceLight(g, placed, Array.isArray(hour) ? hour : [hour]);
    for (const k of Object.keys(t.lit)) tallies[k][t.lit[k] === 2 ? 'bright' : 'dim'] += 1;
    t.frontier.forEach((k) => frontier.add(k)); t.touched.forEach((k) => touched.add(k));
  }
  let spill = 0; let clash = 0;
  if (puz.barrels?.length) {
    const w = traceWater(g, placed, puz.barrels);
    for (const k of Object.keys(w.got)) tallies[k].drops += w.got[k];
    w.frontier.forEach((k) => frontier.add(k)); w.touched.forEach((k) => touched.add(k));
    spill = w.spill; clash = w.clash;
  }
  const plants = {};
  let all = true;
  for (const k of Object.keys(tallies)) {
    const pot = puz.pots[g.cells[k]]; if (!pot) continue;
    const ok = happy(pot.need, tallies[k]);
    plants[k] = { plant: pot.plant, ok, tally: tallies[k], ailments: ailments(pot.need, tallies[k]) };
    if (!ok) all = false;
  }
  if (puz.barrels?.length && (spill > 1e-9 || clash > 1e-9)) all = false;
  return { plants, solved: all, spill, clash, frontier, touched };
}

// ---- solver: lazy depth-first search over the cells a beam or a stream actually reaches ----
export function solve(puz, { max = 5000, ban = [] } = {}) {
  const inv0 = { ...puz.tray }; for (const b of ban) delete inv0[b];
  const out = new Map();
  function dfs(placed, decided, inv) {
    if (out.size >= max) return;
    const ev = evaluate(puz, placed);
    let next = null; for (const k of ev.frontier) if (!decided.has(k)) { next = k; break; }
    if (!next) {
      if (ev.solved) { // keep only pieces that something reaches
        const eff = {}; for (const k of Object.keys(placed)) if (ev.touched.has(k)) eff[k] = placed[k];
        const id = Object.keys(eff).sort().map((k) => `${k}:${eff[k].kind}${eff[k].o}`).join(' ');
        if (!out.has(id)) out.set(id, eff);
      }
      return;
    }
    const d2 = new Set(decided); d2.add(next);
    dfs(placed, d2, inv);
    for (const kind of Object.keys(inv)) {
      if (inv[kind] < 1) continue;
      for (const o of ORIENT[kind]) dfs({ ...placed, [next]: { kind, o } }, d2, { ...inv, [kind]: inv[kind] - 1 });
    }
  }
  dfs({}, new Set(), inv0);
  return [...out.values()];
}
export const validSolution = (puz, placed) => evaluate(puz, placed).solved;

// Light and water never share a piece, so a bed with both is solved as two small searches that are then
// joined on "no cell used twice". (The game itself never needs this; it is how the tests stay fast.)
const LIGHT_KINDS = ['mirror', 'blind', 'muslin', 'pane']; const WATER_KINDS = ['straight', 'elbow', 'tee', 'cross'];
export function solveLayered(puz, opts = {}) {
  if (!(puz.hours?.length && puz.barrels?.length)) return solve(puz, opts);
  const strip = (keep) => Object.fromEntries(Object.entries(puz.pots).map(([ch, p]) => [ch, { ...p, need: Object.fromEntries(Object.entries(p.need).filter(([n]) => keep.includes(n))) }]));
  const trayOf = (kinds) => Object.fromEntries(Object.entries(puz.tray).filter(([k]) => kinds.includes(k) && !(opts.ban || []).includes(k)));
  const lp = { ...puz, g: undefined, barrels: [], pots: strip(['bright', 'dim']), tray: trayOf(LIGHT_KINDS) };
  const wp = { ...puz, g: undefined, hours: [], pots: strip(['drops']), tray: trayOf(WATER_KINDS) };
  const ls = solve(lp, { max: 20000 }); const ws = solve(wp, { max: 20000 }); const out = [];
  for (const a of ls) for (const b of ws) { if (Object.keys(a).some((k) => k in b)) continue; out.push({ ...a, ...b }); if (out.length >= (opts.max || 5000)) return out; }
  return out;
}
