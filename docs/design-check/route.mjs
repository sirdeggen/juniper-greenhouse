// Ch4 rule: flowers, visitors, pollen. Pure. Flowers sit in pot cells of a Bed (or a bare meadow grid).
export const VISITORS = {
  hoverfly: { tongue: 3, range: 2, stamina: 6 },
  bee: { tongue: 9, range: 2, stamina: 6 },
  butterfly: { tongue: 15, range: 3, stamina: 4 },
  moth: { tongue: 30, range: 3, stamina: 4 },
};
export const FLOWERS = { // species -> nectar depth in mm (rounded, simplified for the game)
  daisy: { depth: 3 }, foxglove: { depth: 9 }, buddleia: { depth: 15 }, honeysuckle: { depth: 30 },
};
const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
// meadow: { flowers: { 'c,r': {species, seed:bool} } }  open: Set of keys that are open (default all)
export function runRoute(meadow, visitor, route, open) {
  const v = VISITORS[visitor]; const pollinated = new Set();
  if (route.length > v.stamina) return null;
  let load = null; let prev = null; const seen = new Set();
  for (const k of route) {
    const f = meadow.flowers[k]; if (!f || seen.has(k)) return null;
    if (open && !open.has(k)) return null;
    if (FLOWERS[f.species].depth > v.tongue) return null;
    const p = k.split(',').map(Number);
    if (prev && cheb(prev, p) > v.range) return null;
    if (load === f.species) pollinated.add(k);
    load = f.species; prev = p; seen.add(k);
  }
  return pollinated;
}
// all routes (as pollinated sets) for one visitor over the open flowers
export function allRoutes(meadow, visitor, open) {
  const v = VISITORS[visitor]; const keys = Object.keys(meadow.flowers).filter((k) => (!open || open.has(k)) && FLOWERS[meadow.flowers[k].species].depth <= v.tongue);
  const res = []; const pts = Object.fromEntries(keys.map((k) => [k, k.split(',').map(Number)]));
  function go(route, load, seen, pol) {
    if (route.length >= 2) res.push({ route: [...route], pol: new Set(pol) });
    if (route.length >= v.stamina) return;
    for (const k of keys) {
      if (seen.has(k)) continue;
      if (route.length && cheb(pts[route[route.length - 1]], pts[k]) > v.range) continue;
      const hit = load === meadow.flowers[k].species;
      seen.add(k); route.push(k); if (hit) pol.add(k);
      go(route, meadow.flowers[k].species, seen, pol);
      route.pop(); seen.delete(k); if (hit) pol.delete(k);
    }
  }
  go([], null, new Set(), new Set());
  return res;
}
export const targets = (meadow) => Object.keys(meadow.flowers).filter((k) => meadow.flowers[k].seed);
// Pollinate every target using the visitors offered (each at most once, any order).
export function solveMeadow(meadow, offered, open, cap = 2000) {
  const need = new Set(targets(meadow)); const sols = [];
  const per = offered.map((v) => allRoutes(meadow, v, open).filter((r) => [...r.pol].some((k) => need.has(k))));
  function rec(i, got, used) {
    if (sols.length >= cap) return;
    if ([...need].every((k) => got.has(k))) { sols.push([...used]); return; }
    if (i >= offered.length) return;
    rec(i + 1, got, used);
    for (const r of per[i]) { const g2 = new Set([...got, ...r.pol]); rec(i + 1, g2, [...used, { visitor: offered[i], route: r.route }]); }
  }
  rec(0, new Set(), []);
  return sols;
}
