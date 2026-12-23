import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSave, freshSession, loadSession, saveSession, SAVE_KEY, whereLine } from '../src/games/juniper-greenhouse/save.js';
import { storedOf, byId, emptyPlacement } from '../src/games/juniper-greenhouse/judge.js';

const play = () => {
  const s = freshSession();
  s.started = true; s.phase = 'play'; s.chapter = 1; s.puzzle = 'p03';
  s.done = { p00: { at: 1 }, p01: { at: 2 }, p02: { at: 3 } };
  s.sols = { p01: storedOf(byId('p01')) };
  s.cur = { id: 'p03', placed: { sill: 'cactus', bench: 'tomato' }, undo: [{ sill: 'cactus' }, {}], day: 0, hint: 1 };
  return s;
};
const memory = () => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), m }; };

test('a fresh session shows Begin: not started, chapter 1, nothing done', () => {
  const s = freshSession();
  assert.equal(s.started, false); assert.equal(s.chapter, 1); assert.deepEqual(s.done, {});
});

test('the two payloads the gate injects become a fresh game', () => {
  for (const bad of ['{"v":99,"x":[1,', '{"v":2,"chapter":"zz","done":7,"progress":null}']) {
    const s = parseSave(bad);
    assert.equal(s.started, false); assert.equal(s.chapter, 1); assert.deepEqual(s.done, {}); assert.equal(s.cur, null);
  }
});

test('non-objects, arrays, nulls, v99, truncated json: fresh, no throw', () => {
  for (const bad of ['', 'null', '7', '[]', '"x"', '{', '{"v":99}', undefined, null, 5, []]) {
    assert.equal(parseSave(bad).started, false);
  }
});

test('a v1 shop save is dropped but the plants she sold are kept, and the title shows Begin', () => {
  const old = JSON.stringify({ v: 1, progress: { coins: 40, price: 3, upgrades: { pots: true }, days: 9, spent: 4, sold: { sunflower: 3, tomato: 0, fern: 7, cactus: 100000, rose: 5 } }, shop: { pots: [] } });
  const s = parseSave(old);
  assert.equal(s.started, false);
  assert.deepEqual(s.legacy.sold, { sunflower: 3, tomato: 0, fern: 7, cactus: 999 });
  assert.equal(s.coins, undefined);
});

test('an unversioned shop save at the top level migrates the same way', () => {
  const s = parseSave(JSON.stringify({ coins: 5, sold: { sunflower: 2, tomato: 1 } }));
  assert.equal(s.started, false);
  assert.equal(s.legacy.sold.sunflower, 2); assert.equal(s.legacy.sold.cactus, 0);
});

test('a good v2 save round-trips exactly', () => {
  const s = play();
  const back = parseSave(JSON.stringify(s));
  assert.deepEqual(back, s);
  assert.deepEqual(parseSave(JSON.stringify(back)), back);
});

test('v2 with junk fields keeps what is good and drops the rest', () => {
  const s = play();
  const junk = { ...s, extra: 1, done: { ...s.done, p99: { at: 1 }, p05: 7 }, chapter: 4, rested: { 1: true, 9: true }, prints: [{ g: 9, m: [[1, 2]] }, 'x', { g: 1, m: [[0, 10, 20, 0, 0, 0], [9, 1, 1, 1, 1, 1], [1, 'a']] }], hung: 5, settings: { voice: false, sound: 'no' } };
  const c = parseSave(JSON.stringify(junk));
  assert.equal(c.extra, undefined);
  assert.deepEqual(Object.keys(c.done), ['p00', 'p01', 'p02']);
  assert.equal(c.chapter, 1, 'the chapter of the puzzle wins');
  assert.equal(c.prints.length, 2);
  assert.equal(c.prints[1].m.length, 2);
  assert.equal(c.hung, -1);
  assert.deepEqual(c.settings, { voice: false, sound: true });
  assert.ok(c.cur, 'the half-done puzzle is kept');
});

test('a mid-puzzle state that no longer fits is dropped and the rest is kept', () => {
  const s = play();
  s.cur = { id: 'p03', placed: { sill: 'dragon' }, undo: [], day: 0, hint: 0 };
  const c = parseSave(JSON.stringify(s));
  assert.equal(c.cur, null); assert.equal(c.puzzle, 'p03'); assert.equal(c.started, true); assert.equal(Object.keys(c.done).length, 3);
  const t = play(); t.cur.id = 'p04';
  assert.equal(parseSave(JSON.stringify(t)).cur, null, 'cur belongs to another puzzle');
});

test('a bed puzzle in progress survives with its undo stack', () => {
  const s = play(); s.puzzle = 'p05'; s.chapter = 2;
  s.cur = { id: 'p05', placed: { '1,1': { kind: 'mirror', o: '\\' } }, undo: [emptyPlacement(byId('p05'))], day: 1, hint: 2 };
  const c = parseSave(JSON.stringify(s));
  assert.equal(c.cur.day, 1); assert.equal(c.cur.undo.length, 1); assert.equal(c.chapter, 2);
});

test('storage that throws never breaks loading or saving', () => {
  const bad = { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } };
  assert.equal(loadSession(bad).started, false);
  assert.equal(saveSession(play(), bad), false);
});

test('saveSession then loadSession through storage', () => {
  const m = memory();
  assert.equal(saveSession(play(), m), true);
  assert.ok(m.m.has(SAVE_KEY));
  assert.equal(loadSession(m).puzzle, 'p03');
});

test('the Continue line says where she was', () => {
  assert.equal(whereLine(play()), 'Potting Bay, page 3');
  const s = play(); s.puzzle = 'p08';
  assert.equal(whereLine(s), 'Rain Court, page 8');
  s.puzzle = 'p00'; assert.equal(whereLine(s), 'Potting Bay, the first bean');
});

test('one save key only, spelled once in the game folder', async () => {
  const { readdirSync, readFileSync, statSync } = await import('node:fs');
  const dir = new URL('../src/games/juniper-greenhouse/', import.meta.url).pathname;
  const walk = (d) => readdirSync(d).flatMap((n) => { const q = `${d}/${n}`; return statSync(q).isDirectory() ? walk(q) : q.endsWith('.js') ? [q] : []; });
  const hits = walk(dir).flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/['"](sparkle-[a-z0-9:-]+)['"]/g)].map((m) => m[1]));
  assert.deepEqual(hits, ['sparkle-juniper-greenhouse']);
});

test('kept patterns survive a save from before Begin, and New game keeps them too', () => {
  const s = freshSession();
  const print = { g: 1, m: [[0, 100, 100, 0, 0, 1]] };
  s.prints = [print, print]; s.hung = 1;
  const back = parseSave(JSON.stringify(s));
  assert.equal(back.started, false);
  assert.equal(back.prints.length, 2); assert.equal(back.hung, 1);
});
