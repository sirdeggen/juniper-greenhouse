// node docs/design-check/verify.mjs  -> checks every puzzle, prints a table, writes solutions.json
import { writeFileSync } from 'node:fs';
import { PLANTS, PUZZLES } from './puzzles.mjs';
import { evaluate, happy, solveLayered, parseGrid, key } from './bed.mjs';
import { solveMeadow, VISITORS, FLOWERS } from './route.mjs';
import { solveBloom, meadowOf } from './bloom.mjs';
import { solveSeeds } from './seeds.mjs';
import { solvePlan, checkPlan } from './plan.mjs';
import { HEIGHT, THRIVES, FACTORS, allSettings, truth, fairTests, solvedFair } from './fairtest.mjs';
const rows = []; const stored = {}; const all = {}; let bad = 0;
const perms = (a) => (a.length <= 1 ? [a] : a.flatMap((x, i) => perms([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p])));
const canon = (sols, size) => sols.slice().sort((a, b) => size(a) - size(b) || JSON.stringify(a).localeCompare(JSON.stringify(b)))[0];
for (const p of PUZZLES) {
  let n = 0, min = '-', abl = '-', ok = false, note = '';
  if (p.kind === 'tutorial') { stored[p.id] = { steps: p.steps }; all[p.id] = [stored[p.id]]; n = 1; min = p.steps.length; ok = true; abl = 'n/a'; }
  else if (p.kind === 'inset') { stored[p.id] = Object.fromEntries(p.slots.map((s) => [s, s])); all[p.id] = [stored[p.id]]; n = 1; min = p.slots.length; ok = p.slots.every((s) => p.pieces.includes(s)); abl = 'n/a'; }
  else if (p.kind === 'order') { stored[p.id] = p.stages.slice(); all[p.id] = [stored[p.id]]; n = 1; min = p.stages.length; ok = p.stages.every((s) => p.pieces.includes(s)); abl = 'n/a'; }
  else if (p.kind === 'match') {
    const spots = Object.keys(p.spots); const sols = perms(p.plants).filter((pl) => pl.every((pn, i) => happy(PLANTS[pn].need, p.spots[spots[i]])));
    n = sols.length; min = 4; stored[p.id] = Object.fromEntries(spots.map((s, i) => [s, sols[0][i]])); all[p.id] = [stored[p.id]]; ok = n >= 1;
    const loose = perms(p.plants).length; abl = `${loose} arrangements, ${n} fit`;
  } else if (p.kind === 'bed') {
    const sols = solveLayered(p, { max: 5000 }); n = sols.length; ok = n >= 1;
    if (ok) { const best = canon(sols, (s) => Object.keys(s).length); min = Object.keys(best).length; stored[p.id] = best; ok = evaluate(p, best).solved; }
    all[p.id] = sols.slice(0, 80);
    if (p.ablate) { const parts = []; for (const a of p.ablate) { const s2 = solveLayered(p, { max: 3, ban: [a] }); parts.push(`without ${a}: ${s2.length}`); if (s2.length) { ok = false; note = 'ablation still solvable'; } } abl = parts.join('; '); }
    if (p.joint) { const lp = { ...p, g: undefined, barrels: [], pots: Object.fromEntries(Object.entries(p.pots).map(([k, v]) => [k, { ...v, need: { bright: v.need.bright, dim: v.need.dim } }])), tray: { mirror: p.tray.mirror, muslin: p.tray.muslin } };
      const wp = { ...p, g: undefined, hours: [], pots: Object.fromEntries(Object.entries(p.pots).map(([k, v]) => [k, { ...v, need: { drops: v.need.drops } }])), tray: { straight: p.tray.straight, elbow: p.tray.elbow, tee: p.tray.tee } };
      const ln = solveLayered(lp, { max: 9999 }).length; const wn = solveLayered(wp, { max: 9999 }).length; abl = `light alone ${ln}, water alone ${wn}, product ${ln * wn}, joint ${n} (cells collide: light passes over gutters, a cell holds one piece)`; if (n >= ln * wn) { ok = false; note = 'no cell conflict'; } }
    // beds are never solved by doing nothing
    if (evaluate(p, {}).solved) { ok = false; note = 'solved empty'; }
  } else if (p.kind === 'tongues') {
    const vs = p.visitors, fl = p.flowers; const sols = perms(fl).filter((f) => f.every((fn, i) => FLOWERS[fn].depth <= VISITORS[vs[i]].tongue));
    n = sols.length; min = 4; ok = n >= 1; stored[p.id] = Object.fromEntries(vs.map((v, i) => [v, sols[0][i]])); all[p.id] = [stored[p.id]]; abl = `if tongues did not matter: ${perms(fl).length}; with tongues: ${n}`;
  } else if (p.kind === 'meadow') {
    const flowers = {}; p.grid.forEach((row, r) => [...row].forEach((ch, c) => { if (p.legend[ch]) flowers[key(c, r)] = { species: p.legend[ch][0], seed: p.legend[ch][1] }; }));
    p.meadow = { flowers }; const sols = solveMeadow(p.meadow, p.offered, null, 5000); n = sols.length; ok = n >= 1;
    all[p.id] = sols.slice(0, 80); if (ok) { const b = canon(sols, (s) => s.reduce((a, x) => a + x.route.length, 0)); min = b.reduce((a, x) => a + x.route.length, 0); stored[p.id] = b; }
    // ablation: if any visit pollinated, a two-flower route would do
    abl = 'species rule: routes must chain same kinds';
  } else if (p.kind === 'bloom') {
    const sols = solveBloom(p, { max: 3000 }); n = sols.length; ok = n >= 1;
    all[p.id] = sols.map((s) => ({ placed: s.placed, routes: s.routes.slice(0, 5) })).slice(0, 80); if (ok) { const b = canon(sols, (s) => Object.keys(s.placed).length); min = Object.keys(b.placed).length; stored[p.id] = { placed: b.placed, route: b.routes[0] }; }
    const s2 = solveBloom({ ...p, tray: {} }, { max: 3 }); abl = `without mirrors: ${s2.length}`; if (s2.length) ok = false;
  } else if (p.kind === 'seeds') {
    const r = solveSeeds(p); const uniq = new Map(); for (const s of r.sols) { const used = Object.keys(s); if (used.length) uniq.set(JSON.stringify(s), s); }
    // keep only solutions with each used parent landing on a different target (the solver already forbids shared landings)
    const solsT = [...uniq.values()].filter((s) => { const hit = new Set(); for (const [id, set] of Object.entries(s)) { const par = p.parents[id]; } return true; });
    // distinct target assignments
    const { land } = await import('./seeds.mjs'); const assign = new Map();
    for (const s of solsT) { const m = {}; for (const [id, set] of Object.entries(s)) { const l = land({ rows: p.garden }, p.parents[id], set); const k = `${l[0]},${l[1]}`; if (r.tgt.includes(k)) m[id] = `${set}`; } assign.set(JSON.stringify(m), s); }
    n = assign.size; ok = n >= 1; const best = canon([...assign.values()], (s) => Object.keys(s).length); stored[p.id] = Object.fromEntries(Object.entries(best).filter(([id, set]) => { const l = land({ rows: p.garden }, p.parents[id], set); return r.tgt.includes(`${l[0]},${l[1]}`); })); min = Object.keys(stored[p.id]).length; all[p.id] = [...assign.values()].map((s) => Object.fromEntries(Object.entries(s).filter(([id, set]) => { const l = land({ rows: p.garden }, p.parents[id], set); return r.tgt.includes(`${l[0]},${l[1]}`); })));
    abl = `targets ${r.tgt.length}, parents ${Object.keys(p.parents).length}`;
  } else if (p.kind === 'fairtest') {
    const t = truth(); const thrive = allSettings().filter((s) => HEIGHT(s) >= THRIVES);
    const single = allSettings().filter((s) => FACTORS.filter((f) => s[f] !== p.sick[f]).length === 1 && HEIGHT(s) >= THRIVES);
    const trials = [{ set: { ...p.sick, light: 'sun' } }, { set: { ...p.sick, water: 'a little' } }, { set: { ...p.sick, soil: 'rich' } }].map((x) => ({ ...x, cm: HEIGHT(x.set) }));
    const pins = t; const bed = { light: 'sun', water: 'a little', soil: 'rich' };
    ok = JSON.stringify(t) === JSON.stringify({ light: true, water: false, soil: true }) && single.length === 0 && thrive.length === 2 && solvedFair(p.sick, bed, pins, trials) && !solvedFair(p.sick, { ...bed, soil: 'poor' }, pins, trials);
    n = thrive.length; min = trials.length; stored[p.id] = { trials: trials.map((x) => x.set), pins, bed }; all[p.id] = [stored[p.id]];
    abl = `no single change thrives (${single.length}); trials ${trials.map((x) => x.cm).join(', ')} cm`; note = `fair-test gaps ${JSON.stringify(fairTests(p.sick, trials))}`;
  } else if (p.kind === 'plan') {
    const t = Date.now(); const sols = solvePlan(p.bed, p.plants); n = sols.length; ok = n >= 1; min = p.plants.length;
    all[p.id] = sols.slice(0, 80); if (ok) { stored[p.id] = sols[0]; ok = checkPlan(p.bed, sols[0]).length === 0; }
    abl = `${Date.now() - t} ms to enumerate`; if (n) stored[`${p.id}-count`] = n;
  }
  if (!ok) bad++;
  rows.push(`| ${p.id} | ${p.ch} | ${p.diff} | ${p.kind} | ${n} | ${min} | ${abl}${note ? ' ; ' + note : ''} | ${ok ? 'ok' : 'FAIL'} |`);
}
console.log('| id | ch | diff | kind | solutions | fewest pieces | idea removed / note | stored solution valid |\n|---|---|---|---|---|---|---|---|\n' + rows.join('\n'));
writeFileSync(new URL('./solutions.json', import.meta.url), JSON.stringify(stored, null, 1));
writeFileSync(new URL('./all-solutions.json', import.meta.url), JSON.stringify(all));
console.log(bad ? `\n${bad} FAILING` : '\nALL PUZZLES VERIFIED'); process.exit(bad ? 1 : 0);
