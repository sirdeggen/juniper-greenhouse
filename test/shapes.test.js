import test from 'node:test';
import assert from 'node:assert/strict';
import { layout, traySlots, isCompact, SHAPES } from '../src/games/juniper-greenhouse/layout.js';
import { patternLayout, wallLayout, diaryLayout, chapterLayout, CARD, packHits, overlaps } from '../src/games/juniper-greenhouse/screenlayout.js';

// The studio's ten window shapes, with the safe areas a home-screen iPad or phone has.
const SAFE = (w, h) => (h > w ? { top: 47, right: 0, bottom: 34, left: 0 } : { top: 0, right: 44, bottom: 21, left: 44 });
// 667x375 is the notch-less iPhone SE: it never has a side inset
const WITH = [...SHAPES.map(([w, h]) => [w, h, {}]), ...SHAPES.filter(([w]) => w !== 667).map(([w, h]) => [w, h, SAFE(w, h)])]; // the shapes in between (a turned phone, a small laptop) are not part of the ten
const whole = (r, w, h) => r.x >= 0 && r.y >= 0 && r.x + r.w <= w && r.y + r.h <= h;
const min = (l) => (l.compact ? 56 : 60);

test('a phone on its side is a short landscape window, nothing else', () => {
  assert.deepEqual(SHAPES.filter(([w, h]) => isCompact(w, h)), [[844, 390], [667, 375]]);
});

test('the frame of a puzzle screen: every control whole, big enough, clear of the others, at every window shape', () => {
  for (const [w, h, ins] of WITH) for (const slots of [0, 3, 4, 5, 6, 7]) for (const aside of [false, true]) {
    const l = layout(w, h, ins, { slots, aside }); const tag = `${w}x${h} slots ${slots} aside ${aside} safe ${ins.bottom || 0}`;
    const items = { home: l.home, voice: l.voice, sound: l.sound, diary: l.diary, back: l.back, hint: l.hint, key: l.key, ribbon: l.ribbon, board: l.board };
    if (l.tray) { traySlots(l, slots).forEach((s, i) => { items[`slot${i}`] = s; }); }
    if (!l.hideAudrey) items.audrey = l.audrey;
    for (const [n, r] of Object.entries(items)) {
      assert.ok(whole(r, w, h), `${tag}: ${n} leaves the window ${JSON.stringify(r)}`);
      if (!['ribbon', 'board', 'audrey'].includes(n)) assert.ok(r.w >= min(l) && r.h >= min(l), `${tag}: ${n} is too small ${r.w}x${r.h}`);
    }
    const names = Object.keys(items);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlaps(items[names[i]], items[names[j]]), `${tag}: ${names[i]} covers ${names[j]}`);
    assert.ok(l.board.w >= 200 && l.board.h >= 180, `${tag}: the board is too small ${l.board.w}x${l.board.h}`);
  }
});

test('the Pattern Table: every control whole, big enough and clear of the others, with no more than the ribbon over the picture', () => {
  for (const [w, h, ins] of WITH) {
    const lay = layout(w, h, ins, { slots: 0 }); const P = patternLayout(lay); const tag = `${w}x${h} safe ${ins.bottom || 0}`;
    const items = { home: lay.home, ribbon: P.ribbon, cloth: P.cloth, exit: P.exit, wall: P.wall, keep: P.keep, undo: P.undo };
    P.blocks.forEach((r, i) => { items[`block${i}`] = r; }); P.inks.forEach((r, i) => { items[`ink${i}`] = r; }); P.grounds.forEach((r, i) => { items[`ground${i}`] = r; });
    if (P.preview) items.preview = P.preview;
    for (const [n, r] of Object.entries(items)) {
      assert.ok(whole(r, w, h - (ins.bottom || 0)), `${tag}: ${n} leaves the window ${JSON.stringify(r)}`);
      if (!['ribbon', 'cloth', 'preview'].includes(n)) assert.ok(r.w >= min(lay) && r.h >= min(lay), `${tag}: ${n} is too small ${r.w}x${r.h}`);
    }
    const names = Object.keys(items);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlaps(items[names[i]], items[names[j]]), `${tag}: ${names[i]} covers ${names[j]}`);
    assert.ok(P.cloth.w >= 200, `${tag}: the cloth is too small (${P.cloth.w})`);
    // the three tools of a stamped motif fit the cloth side by side
    assert.ok(3 * (P.tool + P.toolGap) <= P.cloth.w, `${tag}: the motif tools do not fit the cloth`);
  }
});

test('the Pattern Wall: twelve strips of at least 60 px (56 on a phone on its side), whole and clear of the plaques', () => {
  for (const [w, h, ins] of WITH) {
    const lay = layout(w, h, ins, { slots: 0 }); const W = wallLayout(lay); const tag = `${w}x${h} safe ${ins.bottom || 0}`;
    const items = { home: lay.home, ribbon: lay.ribbon, close: W.close, hang: W.hang, edit: W.edit };
    W.strips.forEach((r, i) => { items[`strip${i}`] = r; });
    for (const [n, r] of Object.entries(items)) {
      assert.ok(whole(r, w, h - (ins.bottom || 0)), `${tag}: ${n} leaves the window ${JSON.stringify(r)}`);
      if (n !== 'ribbon') assert.ok(r.w >= min(lay) && r.h >= min(lay), `${tag}: ${n} is too small ${r.w}x${r.h}`);
    }
    const names = Object.keys(items);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlaps(items[names[i]], items[names[j]]), `${tag}: ${names[i]} covers ${names[j]}`);
    assert.equal(W.strips.length, 12);
  }
});

test('a chapter card: the sign never reaches the Go plaque, Home or the ribbon', () => {
  for (const [w, h, ins] of WITH) for (let ch = 1; ch <= 5; ch++) {
    const lay = layout(w, h, ins, { slots: 0 }); const C = chapterLayout(lay, CARD[ch - 1], ch); const tag = `${w}x${h} chapter ${ch}`;
    const items = { home: lay.home, sign: C.sign, go: C.go, ribbon: C.ribbon };
    for (const [n, r] of Object.entries(items)) assert.ok(whole(r, w, h - (ins.bottom || 0)), `${tag}: ${n} leaves the window ${JSON.stringify(r)}`);
    assert.ok(C.go.w >= min(lay) && C.go.h >= min(lay), `${tag}: Go is too small`);
    const names = Object.keys(items);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlaps(items[names[i]], items[names[j]]), `${tag}: ${names[i]} covers ${names[j]}`);
  }
});

test('the seed diary: the book, the arrows and the page plaque are whole and clear of each other', () => {
  for (const [w, h, ins] of WITH) {
    const lay = layout(w, h, ins, { slots: 0 }); const D = diaryLayout(lay); const tag = `${w}x${h}`;
    const items = { home: lay.home, bk: D.bk, book: D.book, prev: D.prev, next: D.next };
    if (D.page) items.page = D.page;
    for (const [n, r] of Object.entries(items)) { assert.ok(whole(r, w, h - (ins.bottom || 0)), `${tag}: ${n} leaves the window ${JSON.stringify(r)}`); if (n !== 'book') assert.ok(r.w >= min(lay) && r.h >= min(lay), `${tag}: ${n} too small`); }
    const names = Object.keys(items);
    for (let i = 0; i < names.length; i++) for (let j = i + 1; j < names.length; j++) assert.ok(!overlaps(items[names[i]], items[names[j]]), `${tag}: ${names[i]} covers ${names[j]}`);
    assert.ok(D.book.w >= 300 && D.book.h >= 200, `${tag}: the book is too small`);
  }
});

test('hits for the things in a picture are big enough, whole and never cover each other', () => {
  for (const [bw, bh, n] of [[367, 183, 9], [339, 169, 9], [220, 360, 9], [150, 300, 6], [560, 90, 8]]) for (const min of [56, 60]) {
    const items = Array.from({ length: n }, (_, i) => ({ x: 100 + i * 18, y: 120 + (i % 3) * 20, w: 40, h: 90 }));
    const out = packHits(items, { x: 100, y: 100, w: bw, h: bh }, min);
    out.forEach((a, i) => {
      assert.ok(a.w >= min && a.h >= min && a.x >= 100 && a.y >= 100 && a.x + a.w <= 100 + bw && a.y + a.h <= 100 + bh, `${bw}x${bh} n ${n}: hit ${i} ${JSON.stringify(a)}`);
      out.forEach((b, j) => { if (j > i) assert.ok(!overlaps(a, b), `${bw}x${bh} n ${n}: hit ${i} covers hit ${j}`); });
    });
  }
});

test('the ribbon of a puzzle holds the longest instruction in the lines it has, at 24 px or more', async () => {
  const L = await import('../src/games/juniper-greenhouse/lines.js');
  const longest = Math.max(...Object.values(L.PUZZLE_LINES).flatMap((p) => [p.prompt, p.h1 || '', ...Object.values(p.place || {})]).map((s) => s.length));
  for (const [w, h, ins] of WITH) {
    const l = layout(w, h, ins, { slots: 4, aside: true });
    const font = l.compact || w < 600 ? 24 : 26; const perLine = Math.floor((l.ribbon.w - (l.compact ? 68 : 80)) / (font * 0.55)); // Andika bold is about 0.55 em a letter
    const room = Math.floor((l.ribbon.h - 6) / (font * 1.08));
    assert.ok(Math.ceil(longest / perLine) <= room, `${w}x${h}: ${longest} letters need ${Math.ceil(longest / perLine)} lines of ${perLine}, the ribbon has ${room}`);
  }
});

test('a hit stays with its own plant: the plant is inside it, or no other hit is nearer', () => {
  const bays = [[1, 260, 170, 4], [1, 340, 180, 5], [1, 160, 300, 2], [1, 520, 300, 8]]; // a bay with room for its things in one row
  for (const [, bw, bh, n] of bays) for (const min of [56, 60]) {
    // plants on a bench: spread along the bay, standing in a line near its foot, the way the conservatory draws them
    const items = Array.from({ length: n }, (_, i) => ({ x: 100 + 10 + (i * (bw - 60)) / Math.max(1, n - 1), y: 100 + bh * 0.45, w: 36, h: bh * 0.4 }));
    const out = packHits(items, { x: 100, y: 100, w: bw, h: bh }, min);
    const centre = (r) => [r.x + r.w / 2, r.y + r.h / 2]; const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
    items.forEach((it, i) => {
      const c = [it.x + it.w / 2, it.y + it.h / 2]; const own = out[i]; const inside = c[0] >= own.x && c[0] <= own.x + own.w && c[1] >= own.y && c[1] <= own.y + own.h;
      const nearest = out.every((o, j) => j === i || dist(centre(o), c) >= dist(centre(own), c) - 1);
      assert.ok(inside || nearest, `${bw}x${bh} n ${n} min ${min}: hit ${i} is not with its plant`);
    });
  }
});
