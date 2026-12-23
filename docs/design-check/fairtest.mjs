// Ch5 rule: a bench of trial pots, one week at a time. Pure.
export const HEIGHT = (s) => 4 + (s.light === 'sun' && s.soil === 'rich' ? 12 : s.light === 'sun' ? 5 : s.soil === 'rich' ? 3 : 0); // cm after one week; here the second drink changes nothing
export const THRIVES = 15; // cm
export const FACTORS = ['light', 'water', 'soil'];
export const differsIn = (a, b) => FACTORS.filter((f) => a[f] !== b[f]);
// A factor may be pinned ("this matters" / "this does not matter") only after a fair test of it exists.
export function fairTests(sick, trials) { // trials: [{set, cm}] after a week
  const res = {};
  for (const t of trials) { const d = differsIn(sick, t.set); if (d.length === 1) res[d[0]] = t.cm - HEIGHT(sick); }
  return res; // factor -> cm difference from the sick pot
}
export function truth() { const t = {}; for (const f of FACTORS) { const o = f === 'light' ? ['shade', 'sun'] : f === 'water' ? ['a little', 'a lot'] : ['poor', 'rich']; t[f] = false; for (const s of allSettings()) { const s2 = { ...s, [f]: s[f] === o[0] ? o[1] : o[0] }; if (HEIGHT(s) !== HEIGHT(s2)) t[f] = true; } } return t; }
export function allSettings() { const out = []; for (const light of ['shade', 'sun']) for (const water of ['a little', 'a lot']) for (const soil of ['poor', 'rich']) out.push({ light, water, soil }); return out; }
export const solvedFair = (sick, bed, pins, trials) => HEIGHT(bed) >= THRIVES && FACTORS.every((f) => pins[f] === truth()[f]) && FACTORS.every((f) => f in fairTests(sick, trials));
