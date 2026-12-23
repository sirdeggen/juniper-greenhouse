import test from 'node:test';
import assert from 'node:assert/strict';
import * as L from '../src/games/juniper-greenhouse/lines.js';
import { PUZZLES } from '../src/games/juniper-greenhouse/puzzles.js';

const banned = /\b(wrong|incorrect|bad|failed?|lose|lost|score|streak|points?|well done|good job|great job|clever girl|so smart|you are (so )?(smart|clever|amazing)|amazing|genius|buzzer)\b/i;
const strings = (v, out = [], path = '') => {
  if (typeof v === 'string') out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, out, `${path}[${i}]`));
  else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) { if (k !== 'who' && k !== 'id' && k !== 'place' || typeof x !== 'string') strings(x, out, `${path}.${k}`); }
  return out;
};

test('every sentence the child meets is at most 12 words and never scolds', () => {
  let n = 0;
  for (const [name, v] of Object.entries(L)) {
    if (name === 'GROWNUPS') continue;
    for (const [path, s] of strings(v, [], name)) {
      if (/\.id$/.test(path) || /\.place$/.test(path) && false) continue;
      n++;
      for (const sentence of s.split(/(?<=[.?!:])\s+/)) assert.ok(sentence.trim().split(/\s+/).length <= 12, `${path}: ${sentence}`);
      assert.ok(!banned.test(s), `${path}: ${s}`);
    }
  }
  assert.ok(n > 250);
});

const EVENTS = ['hour', 'carry', 'hit', 'miss', 'open', 'wind', 'water', 'burr', 'pop', 'stream', 'fair', 'unfair', 'notYet', 'week', 'shade', 'sun', 'wet', 'dry', 'bees'];
test('every puzzle has lines, and every place key is a piece of that puzzle or a named event', () => {
  const kinds = (p) => [...(p.pieces || []), ...(p.stages || []), ...(p.plants || []), ...(p.visitors || []), ...Object.keys(p.tray || {})];
  for (const p of PUZZLES) {
    const l = L.PUZZLE_LINES[p.id];
    assert.ok(l, p.id);
    assert.ok(l.prompt && l.solved && l.diary, p.id);
    for (const k of Object.keys(l.place || {})) assert.ok(kinds(p).includes(k) || EVENTS.includes(k), `${p.id}.${k}`);
  }
  assert.equal(Object.keys(L.PUZZLE_LINES).length, PUZZLES.length);
});

test('five chapters, the two choices, an ending and 25 plant facts', () => {
  assert.equal(L.CHAPTERS.length, 5);
  assert.ok(L.CHOICES.lettuce && L.CHOICES.tonic);
  assert.equal(Object.keys(L.FACTS).length, 25);
  assert.equal(L.ENDING.length, 16);
});
