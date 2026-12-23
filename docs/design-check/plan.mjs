// Ch5 finale rules: planting plan. Sun comes from the south, so a tall plant shades the bed cell north of it.
export const PLANTS15 = {
  sunflower: { h: 2, light: 'sun', water: 'any' },
  hollyhock: { h: 2, light: 'sun', water: 'any' },
  tomato: { h: 1, light: 'sun', water: 'wet', fruit: true },
  bean: { h: 1, light: 'sun', water: 'wet', fruit: true },
  foxglove: { h: 1, light: 'shade', water: 'any', bee: true },
  lavender: { h: 1, light: 'sun', water: 'dry', bee: true },
  fern: { h: 1, light: 'shade', water: 'wet' },
  cactus: { h: 1, light: 'sun', water: 'dry' },
};
// bed rows: '.' free, '#' path/pillar (nothing grows), 'w' rain barrel (nothing grows, waters orthogonal neighbours)
export function checkPlan(bed, placed, partial = false) { // placed: {'c,r': plantName}; every plant used exactly once
  const rows = bed; const cell = (c, r) => rows[r]?.[c];
  const bad = [];
  const shaded = (c, r) => { const up = placed[`${c},${r + 1}`]; return !!up && PLANTS15[up].h === 2; }; // tall plant to the south
  const nextTo = (c, r, f) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => f(c + dx, r + dy));
  for (const [k, name] of Object.entries(placed)) {
    const [c, r] = k.split(',').map(Number); const p = PLANTS15[name];
    if (cell(c, r) !== '.') { bad.push([k, 'ground']); continue; }
    const s = shaded(c, r);
    if (p.light === 'sun' && s) bad.push([k, 'shaded']);
    if (p.light === 'shade' && !s) bad.push([k, 'sunburn']);
    const wet = nextTo(c, r, (x, y) => cell(x, y) === 'w');
    if (p.water === 'wet' && !wet) bad.push([k, 'thirsty']);
    if (p.water === 'dry' && wet) bad.push([k, 'soggy']);
    if (p.fruit && !nextTo(c, r, (x, y) => placed[`${x},${y}`] && PLANTS15[placed[`${x},${y}`]].bee)) bad.push([k, 'no bees']);
  }
  return bad;
}
export function solvePlan(bed, names) {
  const free = []; bed.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === '.') free.push(`${c},${r}`); }));
  const talls = names.filter((n) => PLANTS15[n].h === 2); const rest = names.filter((n) => PLANTS15[n].h !== 2);
  const sols = []; const placed = {}; const used = new Set();
  function unaryOk(k, name) { const probe = { ...placed, [k]: name }; return !checkPlan(bed, probe, true).some(([kk, why]) => kk === k && why !== 'no bees'); }
  function rec(list, i, after) {
    if (i === list.length) return after();
    for (const k of free) { if (used.has(k)) continue; if (list === rest && !unaryOk(k, list[i])) continue; used.add(k); placed[k] = list[i]; rec(list, i + 1, after); delete placed[k]; used.delete(k); }
  }
  rec(talls, 0, () => rec(rest, 0, () => { if (checkPlan(bed, placed).length === 0) sols.push({ ...placed }); }));
  return sols;
}
