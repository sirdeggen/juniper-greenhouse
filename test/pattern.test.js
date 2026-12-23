import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanPrint, cleanMotif, stamp, lift, copies, wrap, freshPrint, MAX_MOTIFS, TILE } from '../src/games/juniper-greenhouse/pattern.js';

test('a motif near an edge is drawn again on the opposite edge', () => {
  assert.equal(copies(240, 240).length, 1);
  assert.deepEqual(copies(10, 240).map((c) => c[0]).sort((a, b) => a - b), [10, 10 + TILE]);
  assert.equal(copies(10, 470).length, 4);
  assert.equal(wrap(-1), TILE - 1);
});
test('cleaning drops out-of-range indices and junk', () => {
  assert.equal(cleanMotif([9, 1, 1, 1, 1, 1])[0], 4);
  assert.equal(cleanMotif([0, 'a', 1, 1, 1, 1]), null);
  assert.equal(cleanPrint({ g: 'x', m: [] }), null);
  assert.equal(cleanPrint({ g: 2, m: [[0, 1, 1, 9, 5, 9]] }).m[0].join(), '0,1,1,7,1,3');
});
test('at most 40 motifs; lifting one off works', () => {
  let p = freshPrint(1);
  for (let i = 0; i < 60; i++) p = stamp(p, [0, i, i, 0, 0, 0]);
  assert.equal(p.m.length, MAX_MOTIFS);
  assert.equal(lift(p, 0).m.length, MAX_MOTIFS - 1);
  assert.equal(cleanPrint({ g: 0, m: Array(80).fill([0, 1, 1, 0, 0, 0]) }).m.length, MAX_MOTIFS);
});
