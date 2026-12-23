import test from 'node:test';
import assert from 'node:assert/strict';
import { PUZZLES } from '../src/games/juniper-greenhouse/puzzles.js';
import { byId, clean, judge, storedOf, solutionsOf, emptyPlacement, count } from '../src/games/juniper-greenhouse/judge.js';
import { solveLayered, evaluate } from '../src/games/juniper-greenhouse/rules/bed.js';
import { solveBloom } from '../src/games/juniper-greenhouse/rules/bloom.js';
import { solveSeeds } from '../src/games/juniper-greenhouse/rules/seeds.js';
import { solvePlan } from '../src/games/juniper-greenhouse/rules/plan.js';
import { HEIGHT, THRIVES, FACTORS, allSettings, truth, fairTests, solvedFair } from '../src/games/juniper-greenhouse/rules/fairtest.js';
import { meadowFor } from '../src/games/juniper-greenhouse/judge.js';
import { solveMeadow } from '../src/games/juniper-greenhouse/rules/route.js';

test('there are 16 puzzles, five chapters, difficulty never drops inside a chapter', () => {
  assert.equal(PUZZLES.length, 16);
  for (let ch = 1; ch <= 5; ch++) {
    const d = PUZZLES.filter((p) => p.ch === ch).map((p) => p.diff);
    assert.ok(d.length >= 3, `chapter ${ch}`);
    assert.deepEqual(d, [...d].sort((a, b) => a - b), `chapter ${ch} gets harder`);
  }
  assert.ok(PUZZLES.filter((p) => p.id !== 'p00').length >= 12);
});

test('every stored solution is a clean placement and solves its puzzle', () => {
  for (const p of PUZZLES) {
    const s = storedOf(p);
    const c = clean(p, s);
    assert.ok(c, `${p.id} stored solution is clean`);
    assert.ok(judge(p, c).solved, `${p.id} stored solution solves`);
  }
});

test('every distinct stored solution solves, and the empty board does not', () => {
  for (const p of PUZZLES) {
    const sols = solutionsOf(p);
    assert.ok(sols.length >= 1, p.id);
    for (const s of sols) {
      const c = clean(p, s);
      assert.ok(c, `${p.id} clean`);
      assert.ok(judge(p, c).solved, `${p.id} solves`);
    }
    if (p.kind !== 'tutorial') assert.ok(!judge(p, emptyPlacement(p)).solved, `${p.id} empty is not solved`);
  }
});

test('bed puzzles cannot be solved without their new piece', () => {
  for (const p of PUZZLES.filter((x) => x.kind === 'bed')) {
    for (const a of p.ablate || []) {
      const q = { ...p, g: undefined };
      assert.equal(solveLayered(q, { max: 3, ban: [a] }).length, 0, `${p.id} without ${a}`);
    }
  }
});

test('bed puzzles: counts match the verified design', () => {
  const want = { p04: 1, p05: 2, p06: 4, p07: 4, p08: 35, p09: 9 };
  for (const [id, n] of Object.entries(want)) {
    const p = byId(id);
    assert.equal(solveLayered({ ...p, g: undefined }, { max: 5000 }).length, n, id);
  }
});

test('p09: sun and rain together leave far fewer answers than each alone', () => {
  const p = byId('p09');
  const joint = solveLayered({ ...p, g: undefined }, { max: 5000 }).length;
  assert.ok(joint < 63 && joint >= 1);
});

test('p10 has exactly one answer, p11 several, p12 several and none without mirrors', () => {
  const p10 = byId('p10');
  assert.equal(solutionsOf(p10).length, 1);
  const p11 = byId('p11');
  assert.ok(solveMeadow(meadowFor(p11), p11.offered, null, 100).length >= 2);
  const p12 = byId('p12');
  assert.ok(solveBloom({ ...p12, g: undefined }, { max: 50 }).length >= 2);
  assert.equal(solveBloom({ ...p12, g: undefined, tray: {} }, { max: 3 }).length, 0);
});

test('p13 has exactly one way, and every parent is needed; p15 has at least three', () => {
  const p13 = byId('p13');
  assert.equal(solutionsOf(p13).length, 1);
  assert.equal(solveSeeds(p13).sols.length, 1);
  assert.equal(Object.keys(solveSeeds(p13).sols[0]).length, Object.keys(p13.parents).length);
  const p15 = byId('p15');
  assert.ok(solvePlan(p15.bed, p15.plants).length >= 3);
});

test('p14: no single change thrives, exactly two settings thrive, pins need a fair test', () => {
  const p = byId('p14');
  const single = allSettings().filter((s) => FACTORS.filter((f) => s[f] !== p.sick[f]).length === 1 && HEIGHT(s) >= THRIVES);
  assert.equal(single.length, 0);
  assert.equal(allSettings().filter((s) => HEIGHT(s) >= THRIVES).length, 2);
  assert.deepEqual(truth(), { light: true, water: false, soil: true });
  const trials = [{ set: { ...p.sick, light: 'sun' } }, { set: { ...p.sick, soil: 'rich' } }].map((t) => ({ ...t, cm: HEIGHT(t.set) }));
  assert.ok(!solvedFair(p.sick, { light: 'sun', water: 'a little', soil: 'rich' }, truth(), trials), 'water has no fair test yet');
  assert.deepEqual(Object.keys(fairTests(p.sick, trials)).sort(), ['light', 'soil']);
});

test('a placement from another puzzle or with junk is refused', () => {
  const p = byId('p04');
  assert.equal(clean(p, { '0,0': { kind: 'mirror', o: '/' }, '1,0': { kind: 'mirror', o: '/' } }), null, 'too many mirrors');
  assert.equal(clean(p, { '9,9': { kind: 'mirror', o: '/' } }), null, 'outside the glass');
  assert.equal(clean(p, { '4,2': { kind: 'mirror', o: '/' } }), null, 'on the pot');
  assert.equal(clean(byId('p01'), { root: 'root', stem: 'root' }), null);
  assert.equal(count(p, {}), 0);
});

test('evaluate on the empty bed reports what each plant needs', () => {
  const p = byId('p04');
  const ev = evaluate(p, {});
  assert.deepEqual(Object.values(ev.plants)[0].ailments, ['pale']);
});
