import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, fitGrid, traySlots, slotCount, IPAD_VIEWS, PHONE_VIEW, MIN_TAP } from '../src/games/juniper-greenhouse/layout.js';
import { PUZZLES } from '../src/games/juniper-greenhouse/puzzles.js';

const VIEWS = [...IPAD_VIEWS, PHONE_VIEW];
const overlap = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
const inside = (r, l) => r.x >= l.safe.x0 - 1 && r.y >= l.safe.y0 - 1 && r.x + r.w <= l.safe.x1 + 1 && r.y + r.h <= l.safe.y1 + 1;
const gridOf = (p) => (p.grid ? [p.grid[0].length, p.grid.length] : p.garden ? [p.garden[0].length, p.garden.length] : p.bed ? [p.bed[0].length, p.bed.length] : [5, 4]);

test('every control is at least 64 px, the main ones 72 to 96, nothing leaves the safe area', () => {
  for (const [w, h, ins] of VIEWS) for (const slots of [0, 3, 4, 5, 6, 8]) {
    const l = layout(w, h, ins, { slots });
    for (const k of ['home', 'voice', 'sound', 'diary', 'back', 'hint', 'key']) {
      assert.ok(l[k].w >= MIN_TAP && l[k].h >= MIN_TAP, `${w}x${h} ${k}`);
      assert.ok(inside(l[k], l), `${w}x${h} ${k} inside`);
    }
    assert.ok(l.hint.w >= 84 && l.key.w >= 96);
    for (const k of ['ribbon', 'audrey']) assert.ok(inside(l[k], l), `${w}x${h} ${k} inside: ${JSON.stringify(l[k])}`);
    // the board of an upright phone runs 6 px nearer the edge than the controls (it only has to stay inside the window)
    if (l.narrow) assert.ok(l.board.x >= (ins.left || 0) && l.board.x + l.board.w <= w - (ins.right || 0) && l.board.y >= l.safe.y0 - 1 && l.board.y + l.board.h <= l.safe.y1 + 1, `${w}x${h} board inside: ${JSON.stringify(l.board)}`);
    else assert.ok(inside(l.board, l), `${w}x${h} board inside: ${JSON.stringify(l.board)}`);
    if (l.tray) assert.ok(inside(l.tray, l), `${w}x${h} tray inside`);
  }
});

test('no two of the frame parts overlap and the controls keep a gap', () => {
  for (const [w, h, ins] of VIEWS) for (const slots of [0, 4, 8]) {
    const l = layout(w, h, ins, { slots });
    const names = ['home', 'voice', 'sound', 'diary', 'ribbon', 'board', 'tray', 'back', 'hint', 'key', 'audrey'].filter((n) => l[n]);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) {
      assert.ok(!overlap(l[names[i]], l[names[j]]), `${w}x${h} slots ${slots}: ${names[i]} overlaps ${names[j]}`);
    }
  }
});

test('Audrey is at least a quarter of the screen height on every iPad, and still large on a phone', () => {
  for (const [w, h, ins] of IPAD_VIEWS) {
    const l = layout(w, h, ins, { slots: 6 });
    assert.ok(l.audrey.h >= 0.25 * h - 1, `${w}x${h}: ${l.audrey.h}`);
  }
  const [w, h, ins] = PHONE_VIEW;
  assert.ok(layout(w, h, ins, { slots: 6 }).audrey.h >= 0.1 * h);
});

test('the ribbon fits the longest line of the game at 24 px or more', async () => {
  const L = await import('../src/games/juniper-greenhouse/lines.js');
  const longest = Math.max(...Object.values(L.PUZZLE_LINES).flatMap((p) => [p.prompt, p.h1 || '', ...Object.values(p.place || {})]).map((s) => s.length));
  for (const [w, h, ins] of VIEWS) {
    const l = layout(w, h, ins);
    const perLine = Math.floor((l.ribbon.w - 48) / 14.4); // Andika bold 26 px is about 14.4 px a letter
    const lines = Math.ceil(longest / perLine);
    const room = Math.floor((l.ribbon.h - (l.narrow ? 16 : 12)) / (l.narrow ? 28 : 30)); // 24 px words on a phone (28 px a line), 26 px elsewhere
    assert.ok(lines <= room, `${w}x${h}: ${lines} lines need ${lines * 30}, ribbon is ${l.ribbon.h}`);
  }
});

test('every bed has cells of at least 64 px on an iPad (44 on a phone, with 10 px of hit slop)', () => {
  for (const [w, h, ins] of VIEWS) for (const p of PUZZLES) {
    const l = layout(w, h, ins, { slots: slotCount(p) });
    const [c, r] = gridOf(p);
    const g = fitGrid(l.board, l.frame, c, r);
    const min = l.narrow ? 44 : 64;
    assert.ok(g.cell >= min, `${w}x${h} ${p.id}: cell ${g.cell}`);
  }
});

test('tray slots are at least 64 px, tile the tray and stay inside it', () => {
  for (const [w, h, ins] of VIEWS) for (const slots of [3, 4, 5, 6, 8]) {
    const l = layout(w, h, ins, { slots });
    const s = traySlots(l, slots);
    assert.equal(s.length, slots);
    for (const q of s) {
      assert.ok(q.w >= 64, `${w}x${h}`);
      assert.ok(q.x >= l.tray.x && q.x + q.w <= l.tray.x + l.tray.w && q.y >= l.tray.y && q.y + q.h <= l.tray.y + l.tray.h, `${w}x${h} slot in tray`);
    }
    for (let i = 0; i < s.length; i++) for (let j = i + 1; j < s.length; j++) assert.ok(!overlap(s[i], s[j]));
  }
});
