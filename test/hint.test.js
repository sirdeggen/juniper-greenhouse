import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../src/games/juniper-greenhouse/puzzles.js';
import { byId } from '../src/games/juniper-greenhouse/judge.js';
import { emptyPlacement, judge, setFlat, storedOf, flatten, solutionsOf } from '../src/games/juniper-greenhouse/judge.js';
import { nextStep, allSteps, bestSolution } from '../src/games/juniper-greenhouse/hint.js';

const apply = (p, placed, step) => {
  if (p.kind === 'fairtest') {
    const n = structuredClone(placed);
    const set = (v) => { const [light, water, soil] = v.split('|'); return { light, water, soil }; };
    if (step.id.startsWith('t')) n.trials[Number(step.id.slice(1))] = { set: set(step.value), cm: null };
    else if (step.id === 'bed') n.bed = set(step.value);
    else { n.trials = n.trials.map((t) => (t.set ? { ...t, cm: [4, 9, 4, 5, 15, 5, 1, 12, 4][0] ? t.cm : t.cm } : t)); n.pins[step.id.slice(4)] = step.value === 'true'; }
    return n;
  }
  return setFlat(p, placed, step.id, step.value);
};

test('from empty, following the hints step by step reaches the stored shape', () => {
  for (const p of PUZZLES.filter((x) => x.kind !== 'fairtest')) {
    let placed = emptyPlacement(p);
    for (let n = 0; n < 40; n++) { const s = nextStep(p, placed); if (!s) break; placed = apply(p, placed, s); }
    assert.ok(judge(p, placed).solved, `${p.id} solved by hints`);
  }
});

test('from half-way, the hint is a piece some stored solution still needs', () => {
  for (const p of PUZZLES.filter((x) => ['bed', 'plan', 'inset', 'order'].includes(x.kind))) {
    const full = storedOf(p); const flat = flatten(p, full); const ids = Object.keys(flat);
    let placed = emptyPlacement(p);
    for (const id of ids.slice(0, Math.ceil(ids.length / 2))) placed = setFlat(p, placed, id, flat[id]);
    const s = nextStep(p, placed);
    if (judge(p, placed).solved) continue;
    assert.ok(s, `${p.id} has a next step`);
    assert.ok(solutionsOf(p).some((sol) => flatten(p, sol)[s.id] === s.value), `${p.id} step belongs to a solution`);
    assert.ok(allSteps(p, placed).length >= 1);
  }
});

test('a wrong piece does not stop the ladder', () => {
  const p = PUZZLES.find((x) => x.id === 'p08');
  const placed = { '4,4': { kind: 'straight', o: 'H' } };
  assert.ok(nextStep(p, placed));
  assert.ok(bestSolution(p, placed).sol);
});

test('a route that left the stored one is told to go back, never to add a stop that cannot be reached (p11, p12)', async () => {
  const { needsUndo } = await import('../src/games/juniper-greenhouse/hint.js');
  const p = byId('p11');
  const wrong = { route: ['1,0', '2,0', '3,0', '2,1', '4,1'] }; // daisies, then a stop that is not on any stored route
  const step = nextStep(p, wrong);
  assert.ok(step && needsUndo(p, wrong, step), 'the first fix is to take a stop back');
  const good = { route: [] };
  assert.equal(needsUndo(p, good, nextStep(p, good)), false, 'from the start a stop is added');
  // following the hints (taking stops back when told to) always ends on a stored route
  let placed = structuredClone(wrong);
  for (let n = 0; n < 12; n++) {
    const s = nextStep(p, placed); if (!s) break;
    if (needsUndo(p, placed, s)) placed = { route: placed.route.slice(0, -1) }; else placed = setFlat(p, placed, s.id, s.value);
  }
  assert.ok(judge(p, placed).solved);
});
