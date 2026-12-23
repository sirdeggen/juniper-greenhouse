// One place that knows, for every kind of puzzle, what a placement looks like (the shape saved in
// cur.placed), whether it is a clean one, whether it solves the puzzle, and how a stored solution
// is turned into that shape. Pure: no DOM, no storage. Tests, hints, the save sanitiser and the
// test hook all go through here, so they cannot disagree.
import { PUZZLES, PLANTS } from './puzzles.js';
import { STORED } from './stored.js';
import { ALL } from './solutions.js';
import { evaluate, parseGrid, key as cellKey } from './rules/bed.js';
import { runRoute, VISITORS, FLOWERS, targets } from './rules/route.js';
import { meadowOf, openSet } from './rules/bloom.js';
import { land, SETTINGS } from './rules/seeds.js';
import { checkPlan } from './rules/plan.js';
import { HEIGHT, THRIVES, FACTORS, solvedFair, truth } from './rules/fairtest.js';
import { happy } from './rules/bed.js';

export const byId = (id) => PUZZLES.find((p) => p.id === id) || null;
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** The meadow of p11 (a bare grid with a legend). p12 builds its own through meadowOf. */
export function meadowFor(p) {
  if (p.kind === 'bloom') return meadowOf(p);
  if (p._meadow) return p._meadow;
  const flowers = {};
  p.grid.forEach((row, r) => [...row].forEach((ch, c) => {
    if (p.legend[ch]) flowers[cellKey(c, r)] = { species: p.legend[ch][0], seed: p.legend[ch][1] };
  }));
  p._meadow = { flowers };
  return p._meadow;
}

export const TRIAL_SLOTS = 4;
export const emptyPlacement = (p) => {
  switch (p.kind) {
    case 'tutorial': return { steps: [] };
    case 'meadow': return { route: [] };
    case 'bloom': return { pieces: {}, routes: { bee: [], butterfly: [] } };
    case 'fairtest': return { trials: Array.from({ length: TRIAL_SLOTS }, () => ({ set: null, cm: null })), week: 0, pins: { light: null, water: null, soil: null }, bed: null };
    default: return {};
  }
};

const SETS = { light: ['shade', 'sun'], water: ['a little', 'a lot'], soil: ['poor', 'rich'] };
const cleanSet = (s) => (isObj(s) && FACTORS.every((f) => SETS[f].includes(s[f])) ? { light: s.light, water: s.water, soil: s.soil } : null);

function cleanPieces(p, raw) {
  const g = p.g || (p.g = parseGrid(p.grid));
  const out = {}; const used = {};
  if (!isObj(raw)) return null;
  for (const [k, v] of Object.entries(raw)) {
    if (g.cells[k] !== '.' || !isObj(v)) return null;
    const kinds = { mirror: ['/', '\\'], blind: [''], muslin: [''], straight: ['H', 'V'], elbow: ['NE', 'ES', 'SW', 'WN'], tee: ['N', 'E', 'S', 'W'] };
    if (!kinds[v.kind] || !kinds[v.kind].includes(v.o)) return null;
    used[v.kind] = (used[v.kind] || 0) + 1;
    if (used[v.kind] > (p.tray[v.kind] || 0)) return null;
    out[k] = { kind: v.kind, o: v.o };
  }
  return out;
}

/** Re-validates a saved or stored placement against its puzzle. Returns a clean copy, or null. */
export function clean(p, raw) {
  if (!isObj(raw)) return null;
  switch (p.kind) {
    case 'tutorial': {
      if (!Array.isArray(raw.steps)) return null;
      const want = STORED.p00.steps;
      const steps = raw.steps.slice(0, 4);
      return steps.every((s, i) => s === want[i]) ? { steps } : null;
    }
    case 'inset': {
      const out = {}; const used = new Set();
      for (const [slot, part] of Object.entries(raw)) {
        if (!p.slots.includes(slot) || !p.pieces.includes(part) || used.has(part)) return null;
        used.add(part); out[slot] = part;
      }
      return out;
    }
    case 'order': {
      const out = {}; const used = new Set();
      for (const [slot, st] of Object.entries(raw)) {
        if (!['1', '2', '3', '4', '5'].includes(slot) || !p.stages.includes(st) || used.has(st)) return null;
        used.add(st); out[slot] = st;
      }
      return out;
    }
    case 'match': {
      const out = {}; const used = new Set();
      for (const [spot, pl] of Object.entries(raw)) {
        if (!p.spots[spot] || !p.plants.includes(pl) || used.has(pl)) return null;
        used.add(pl); out[spot] = pl;
      }
      return out;
    }
    case 'bed': return cleanPieces(p, raw);
    case 'tongues': {
      const out = {}; const used = new Set();
      for (const [v, f] of Object.entries(raw)) {
        if (!p.visitors.includes(v) || !p.flowers.includes(f) || used.has(f)) return null;
        used.add(f); out[v] = f;
      }
      return out;
    }
    case 'meadow': {
      if (!Array.isArray(raw.route)) return null;
      const m = meadowFor(p); const seen = new Set();
      for (const k of raw.route) { if (!m.flowers[k] || seen.has(k)) return null; seen.add(k); }
      return raw.route.length <= VISITORS.bee.stamina ? { route: raw.route.slice() } : null;
    }
    case 'bloom': {
      const pieces = cleanPieces(p, raw.pieces || {});
      if (!pieces || !isObj(raw.routes)) return null;
      const m = meadowFor(p); const routes = {};
      for (const v of p.offered) {
        const r = raw.routes[v] || [];
        if (!Array.isArray(r) || r.length > VISITORS[v].stamina) return null;
        const seen = new Set();
        for (const k of r) { if (!m.flowers[k] || seen.has(k)) return null; seen.add(k); }
        routes[v] = r.slice();
      }
      return { pieces, routes };
    }
    case 'seeds': {
      const out = {};
      for (const [id, s] of Object.entries(raw)) {
        const par = p.parents[id]; if (!par) return null;
        const ok = SETTINGS[par.kind].includes(s);
        if (!ok) return null;
        out[id] = s;
      }
      return out;
    }
    case 'fairtest': {
      if (!Array.isArray(raw.trials) || raw.trials.length !== TRIAL_SLOTS) return null;
      const trials = raw.trials.map((t) => {
        const set = cleanSet(t?.set);
        return { set, cm: set && typeof t.cm === 'number' && t.cm === HEIGHT(set) ? t.cm : null };
      });
      const pins = { light: null, water: null, soil: null };
      for (const f of FACTORS) pins[f] = raw.pins?.[f] === true ? true : raw.pins?.[f] === false ? false : null;
      const week = Number.isInteger(raw.week) && raw.week >= 0 && raw.week < 100 ? raw.week : 0;
      return { trials, week, pins, bed: cleanSet(raw.bed) };
    }
    case 'plan': {
      const out = {}; const used = new Set(); const rows = p.bed;
      for (const [k, name] of Object.entries(raw)) {
        const [c, r] = k.split(',').map(Number);
        if (rows[r]?.[c] !== '.' || !p.plants.includes(name) || used.has(name)) return null;
        used.add(name); out[k] = name;
      }
      return out;
    }
    default: return null;
  }
}

/** How many pieces are on the board, for the test hook and the line "placed". */
export function count(p, placed) {
  if (!placed) return 0;
  switch (p.kind) {
    case 'tutorial': return placed.steps.length;
    case 'meadow': return placed.route.length;
    case 'bloom': return Object.keys(placed.pieces).length + Object.values(placed.routes).reduce((a, r) => a + r.length, 0);
    case 'fairtest': return placed.trials.filter((t) => t.set).length;
    default: return Object.keys(placed).length;
  }
}

/** The verdict. solved is the only thing the key needs; the rest is what the plants show. */
export function judge(p, placed) {
  const none = { solved: false };
  if (!placed) return none;
  switch (p.kind) {
    case 'tutorial': return { solved: placed.steps.length === 4 };
    case 'inset': return { solved: p.slots.every((s) => placed[s] === s) };
    case 'order': return { solved: p.stages.every((s, i) => placed[String(i + 1)] === s) };
    case 'match': {
      const ok = {};
      for (const [spot, pl] of Object.entries(placed)) ok[spot] = happy(PLANTS[pl].need, p.spots[spot]);
      return { solved: Object.keys(p.spots).every((s) => ok[s]), ok };
    }
    case 'bed': { const ev = evaluate(p, placed); return { solved: ev.solved, ev }; }
    case 'tongues': {
      const ok = {};
      for (const [v, f] of Object.entries(placed)) ok[v] = FLOWERS[f].depth <= VISITORS[v].tongue;
      return { solved: p.visitors.every((v) => ok[v]), ok };
    }
    case 'meadow': {
      const pol = runRoute(meadowFor(p), 'bee', placed.route, null);
      const need = targets(meadowFor(p));
      return { solved: !!pol && need.every((k) => pol.has(k)), pol };
    }
    case 'bloom': {
      const m = meadowFor(p); const { open } = openSet(p, placed.pieces); const pol = new Set(); let valid = true;
      for (const v of p.offered) {
        const r = placed.routes[v] || [];
        if (!r.length) continue;
        const got = runRoute(m, v, r, open);
        if (!got) { valid = false; continue; }
        got.forEach((k) => pol.add(k));
      }
      return { solved: valid && targets(m).every((k) => pol.has(k)), open, pol, valid };
    }
    case 'seeds': {
      const g = { rows: p.garden }; const landed = {}; const tgt = [];
      p.garden.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'T') tgt.push(`${c},${r}`); }));
      for (const [id, s] of Object.entries(placed)) { const l = land(g, p.parents[id], s); if (l) landed[id] = `${l[0]},${l[1]}`; }
      const cells = Object.values(landed);
      const unique = new Set(cells).size === cells.length;
      return { solved: unique && tgt.every((t) => cells.includes(t)), landed, tgt };
    }
    case 'fairtest': {
      const run = placed.trials.filter((t) => t.set && t.cm != null);
      const bed = placed.bed;
      const solved = !!bed && solvedFair(p.sick, bed, placed.pins, run);
      return { solved, thrives: !!bed && HEIGHT(bed) >= THRIVES };
    }
    case 'plan': {
      const bad = checkPlan(p.bed, placed);
      return { solved: Object.keys(placed).length === p.plants.length && bad.length === 0, bad };
    }
    default: return none;
  }
}

/** Stored solutions come in each kind's own shape; this gives the shape cur.placed uses. */
export function fromStored(p, s) {
  switch (p.kind) {
    case 'tutorial': return { steps: s.steps.slice() };
    case 'order': return Object.fromEntries(s.map((st, i) => [String(i + 1), st]));
    case 'meadow': return { route: (Array.isArray(s) ? s : [s]).find((x) => x.visitor === 'bee').route.slice() };
    case 'bloom': {
      const routes = { bee: [], butterfly: [] };
      for (const x of s.route || s.routes[0] || []) routes[x.visitor] = x.route.slice();
      return { pieces: structuredClone(s.placed), routes };
    }
    case 'fairtest': {
      const trials = Array.from({ length: TRIAL_SLOTS }, (_, i) => (s.trials[i] ? { set: { ...s.trials[i] }, cm: HEIGHT(s.trials[i]) } : { set: null, cm: null }));
      return { trials, week: 1, pins: { ...s.pins }, bed: { ...s.bed } };
    }
    default: return structuredClone(s);
  }
}

export const storedOf = (p) => fromStored(p, STORED[p.id]);

/** Every distinct stored solution, in cur.placed shape. */
export function solutionsOf(p) {
  const list = ALL[p.id] || [];
  const out = [];
  for (const s of list) {
    if (p.kind === 'bloom') for (const r of s.routes) out.push(fromStored(p, { placed: s.placed, route: r }));
    else out.push(fromStored(p, s));
  }
  return out;
}

/**
 * Flat id -> value view of a placement. The hint ladder compares these, so one routine works for
 * every kind: what is missing, what is in the way, and which piece comes next.
 */
export function flatten(p, placed) {
  const f = {};
  if (!placed) return f;
  switch (p.kind) {
    case 'tutorial': placed.steps.forEach((s, i) => { f[String(i)] = s; }); break;
    case 'bed': for (const [k, v] of Object.entries(placed)) f[k] = `${v.kind}|${v.o}`; break;
    case 'meadow': placed.route.forEach((k, i) => { f[`bee:${i}`] = k; }); break;
    case 'bloom':
      for (const [k, v] of Object.entries(placed.pieces)) f[`m:${k}`] = `${v.kind}|${v.o}`;
      for (const [v, r] of Object.entries(placed.routes)) r.forEach((k, i) => { f[`${v}:${i}`] = k; });
      break;
    case 'fairtest':
      placed.trials.forEach((t, i) => { if (t.set) f[`t${i}`] = FACTORS.map((x) => t.set[x]).join('|'); });
      if (placed.bed) f.bed = FACTORS.map((x) => placed.bed[x]).join('|');
      for (const x of FACTORS) if (placed.pins[x] != null) f[`pin:${x}`] = String(placed.pins[x]);
      break;
    default: for (const [k, v] of Object.entries(placed)) f[k] = String(v);
  }
  return f;
}

export const chapterOf = (id) => byId(id)?.ch || 1;
export const PUZZLE_IDS = PUZZLES.map((p) => p.id);
export const nextId = (id) => PUZZLE_IDS[PUZZLE_IDS.indexOf(id) + 1] || null;
export { truth };

/** Put one flat id/value (see flatten) into a placement; the inverse of flatten for one entry. */
export function setFlat(p, placed, id, value) {
  const n = structuredClone(placed);
  switch (p.kind) {
    case 'tutorial': n.steps = n.steps.slice(0, Number(id)); n.steps[Number(id)] = value; break;
    case 'bed': { const [kind, o] = value.split('|'); n[id] = { kind, o }; break; }
    case 'meadow': { const i = Number(id.split(':')[1]); n.route = n.route.slice(0, i); n.route[i] = value; break; }
    case 'bloom': {
      if (id.startsWith('m:')) { const [kind, o] = value.split('|'); n.pieces[id.slice(2)] = { kind, o }; break; }
      const [v, i] = id.split(':'); n.routes[v] = n.routes[v].slice(0, Number(i)); n.routes[v][Number(i)] = value; break;
    }
    case 'seeds': n[id] = /^\d+$/.test(value) ? Number(value) : value; break;
    default: n[id] = value;
  }
  return n;
}
/** Take one flat id out of a placement. */
export function unsetFlat(p, placed, id) {
  const n = structuredClone(placed);
  if (p.kind === 'bed') delete n[id];
  else if (p.kind === 'bloom' && id.startsWith('m:')) delete n.pieces[id.slice(2)];
  else if (p.kind === 'bloom' || p.kind === 'meadow') {
    const [v, i] = id.split(':'); if (p.kind === 'meadow') n.route = n.route.slice(0, Number(i)); else n.routes[v] = n.routes[v].slice(0, Number(i));
  } else delete n[id];
  return n;
}
