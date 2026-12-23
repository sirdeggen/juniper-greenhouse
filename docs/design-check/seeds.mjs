// Ch5 rule: how seeds travel. Pure.
// Garden rows: '.' soil, '#' iron post, 'T' bare patch to seed, '>' '<' '^' 'v' stream cell flowing that way, 'b' beach (soil where a stream ends)
// Parents: { id:{kind:'wind'|'water'|'burr'|'pop', at:[c,r], gate?:[endA,endB]} } ; settings chosen by the child.
import { DX, DY, N, E, S, W } from './bed.mjs';
export const DIRS = { N, E, S, W };
export const WIND_REACH = 3;
const at = (g, c, r) => g.rows[r]?.[c];
export function stream(g, c, r) { // follow the stream from a water cell to where it ends
  let guard = 0;
  while ('><^v'.includes(at(g, c, r) || ' ') && guard++ < 40) { const d = { '>': E, '<': W, '^': N, v: S }[at(g, c, r)]; c += DX[d]; r += DY[d]; }
  return [c, r]; // first non-stream cell: the beach
}
export function land(g, parent, setting) { // -> [c,r] where the seed ends up, or null (it comes home, nothing lost)
  let [c, r] = parent.at;
  if (parent.kind === 'burr') return parent.gate[setting];
  if (parent.kind === 'pop') { const d = DIRS[setting]; c += 2 * DX[d]; r += 2 * DY[d]; }
  else if (parent.kind === 'wind') { const d = DIRS[setting]; for (let i = 0; i < WIND_REACH; i++) { const nc = c + DX[d], nr = r + DY[d]; const ch = at(g, nc, nr); if (!ch || ch === '#') break; c = nc; r = nr; } }
  else if (parent.kind === 'water') { // a floating seed must start beside the stream: it drops in the nearest stream cell
    for (let d = 0; d < 4; d++) { const ch = at(g, c + DX[d], r + DY[d]); if (ch && '><^v'.includes(ch)) return stream(g, c + DX[d], r + DY[d]); }
    return null;
  }
  const ch = at(g, c, r); if (!ch || ch === '#') return null;
  if ('><^v'.includes(ch)) return stream(g, c, r); // a seed that falls in the stream is carried to the beach
  return [c, r];
}
export const SETTINGS = { wind: ['N', 'E', 'S', 'W'], pop: ['N', 'E', 'S', 'W'], burr: [0, 1], water: [0] };
export function solveSeeds(p) {
  const ids = Object.keys(p.parents); const tgt = []; p.garden.forEach((row, r) => [...row].forEach((ch, c) => { if (ch === 'T') tgt.push(`${c},${r}`); }));
  const sols = [];
  function rec(i, chosen, covered) {
    if (i === ids.length) { if (tgt.every((t) => covered.has(t))) sols.push({ ...chosen }); return; }
    const par = p.parents[ids[i]];
    rec(i + 1, chosen, covered); // this parent stays home
    for (const s of SETTINGS[par.kind]) { const l = land({ rows: p.garden }, par, s); if (!l) continue; const k = `${l[0]},${l[1]}`; if (covered.has(k)) continue; const c2 = new Set(covered); c2.add(k); rec(i + 1, { ...chosen, [ids[i]]: s }, c2); }
  }
  rec(0, {}, new Set());
  return { sols, tgt };
}
