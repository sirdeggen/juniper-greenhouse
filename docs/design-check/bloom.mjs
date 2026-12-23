// Ch4 finale rule: day flowers only open where a bright beam touches them. Light layer + meadow layer together.
import { parseGrid, traceLight, ORIENT, key } from './bed.mjs';
import { solveMeadow } from './route.mjs';
// puz: { grid, flowers:{ch:{species,seed}}, hours:[beam...], tray, offered:[visitors] }
export function meadowOf(puz) {
  const g = puz.g || (puz.g = parseGrid(puz.grid)); const flowers = {};
  for (const k of Object.keys(g.cells)) { const ch = g.cells[k]; if (puz.flowers[ch]) flowers[k] = { ...puz.flowers[ch] }; }
  return { flowers };
}
export function openSet(puz, placed) {
  const g = puz.g || (puz.g = parseGrid(puz.grid)); const t = traceLight(g, placed, puz.hours.flat(), true);
  return { open: new Set(Object.keys(t.lit).filter((k) => t.lit[k] === 2)), t };
}
export function solveBloom(puz, { max = 3000 } = {}) {
  const g = puz.g || (puz.g = parseGrid(puz.grid)); const meadow = meadowOf(puz); const memo = new Map(); const out = new Map();
  function routes(open) { const id = [...open].sort().join('|'); if (!memo.has(id)) memo.set(id, solveMeadow(meadow, puz.offered, open, 400)); return memo.get(id); }
  function dfs(placed, decided, inv) {
    if (out.size >= max) return;
    const { open, t } = openSet(puz, placed);
    let next = null; for (const k of t.frontier) if (!decided.has(k)) { next = k; break; }
    if (!next) {
      const eff = {}; for (const k of Object.keys(placed)) if (t.touched.has(k)) eff[k] = placed[k];
      const id = Object.keys(eff).sort().map((k) => `${k}:${eff[k].kind}${eff[k].o}`).join(' ');
      if (!out.has(id)) { const r = routes(open); if (r.length) out.set(id, { placed: eff, open: [...open], routes: r }); }
      return;
    }
    const d2 = new Set(decided); d2.add(next); dfs(placed, d2, inv);
    for (const kind of Object.keys(inv)) { if (inv[kind] < 1) continue; for (const o of ORIENT[kind]) dfs({ ...placed, [next]: { kind, o } }, d2, { ...inv, [kind]: inv[kind] - 1 }); }
  }
  dfs({}, new Set(), { ...puz.tray });
  return [...out.values()];
}
