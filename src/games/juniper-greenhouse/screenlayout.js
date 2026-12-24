// Where the controls of the screens that are not a puzzle go, for any window. Pure: numbers in, rectangles out, so a test can
// check every control at every window shape (test/shapes.test.js). Controls and words belong to the WINDOW; only scenery
// belongs to the picture. A phone on its side (lay.compact) gets its own arrangement with 56 px plaques.
import { C_GAP, C_PLAQUE } from './layout.js';

const r = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });
export const overlaps = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/**
 * The Pattern Table: five blocks, four inks, four cloths, the cloth itself and the four plaques (Back to title, Pattern wall,
 * Keep it, Back). Returns every rectangle, the size of the three tools that open over a stamped motif, and the preview if
 * there is room for one.
 */
export function patternLayout(lay) {
  const { w, h, safe } = lay; const { x0, x1, y1 } = safe; const compact = !!lay.compact; const landscape = w > h;
  const out = { blocks: [], inks: [], grounds: [], tool: 64, toolGap: 12, preview: null, ribbon: lay.ribbon };
  if (compact) {
    const G = C_GAP; const P = C_PLAQUE; const top = lay.ribbon.y + lay.ribbon.h + G; const availH = y1 - top;
    // the ribbon may run to the right edge: this screen has no Voice, Sound or Diary
    out.ribbon = r(lay.ribbon.x, lay.ribbon.y, x1 - lay.ribbon.x, lay.ribbon.h);
    // blocks: two columns, three and two
    const bs = P; const bcols = 2; const bw = bcols * bs + G;
    for (let i = 0; i < 5; i++) out.blocks.push(r(x0 + (i % bcols) * (bs + G), top + Math.floor(i / bcols) * (bs + G), bs, bs));
    // inks and cloths: four columns, two rows
    const sw = P; const rightW = 4 * sw + 3 * G; const rx = x1 - rightW;
    for (let i = 0; i < 4; i++) { out.inks.push(r(rx + i * (sw + G), top, sw, sw)); out.grounds.push(r(rx + i * (sw + G), top + sw + G, sw, sw)); }
    // four plaques in two rows under them
    const by = top + 2 * (sw + G) + 4; const pw = Math.floor((rightW - G) / 2); const ph = P;
    out.exit = r(rx, by, pw, ph); out.wall = r(rx + pw + G, by, pw, ph); out.keep = r(rx, by + ph + G, pw, ph); out.undo = r(rx + pw + G, by + ph + G, pw, ph);
    const side = Math.min(availH, rx - G - (x0 + bw + G));
    out.cloth = r(x0 + bw + G + (rx - G - (x0 + bw + G) - side) / 2, top + (availH - side) / 2, side, side);
    out.tool = 56; out.toolGap = 4;
    return out;
  }
  if (landscape) {
    const top = safe.y0 + 96; const bottom = y1 - 100; const railW = 84; const swW = 72 * 2 + 14; const gapX = 16;
    const availW = x1 - swW - gapX - (x0 + railW + gapX); const side = Math.min(bottom - top, availW, 640);
    out.cloth = r(x0 + railW + gapX + (availW - side) / 2, top + (bottom - top - side) / 2, side, side);
    for (let i = 0; i < 5; i++) out.blocks.push(r(x0 + 4, top + 10 + i * 98, 84, 84));
    const ix = x1 - swW;
    for (let i = 0; i < 4; i++) { out.inks.push(r(ix, top + 10 + i * 80, 72, 72)); out.grounds.push(r(ix + 86, top + 10 + i * 80, 72, 72)); }
    const pvS = 148; const pvY = top + 10 + 4 * 80 + 24;
    if (pvY + pvS + 26 < h - 110) out.preview = r(x1 - swW + (swW - pvS) / 2, pvY, pvS, pvS + 22);
    out.exit = r(x0, y1 - 84, 120, 84); out.undo = r(lay.back.x, y1 - 84, 96, 84); out.keep = r(lay.back.x - 132, y1 - 84, 120, 84); out.wall = r(lay.back.x - 132 - 144, y1 - 84, 132, 84);
    return out;
  }
  // portrait: the cloth under the ribbon, then a row of blocks, the inks and the cloths, then the four plaques
  const top = lay.ribbon.y + lay.ribbon.h + 10; const wide = w >= 660; const bs = wide ? 84 : 60; const bg = wide ? 12 : 6; const sw = wide ? 72 : 60; const sg = 8;
  const perRow = wide ? 8 : 4; const inkRows = 8 / perRow; const btnH = wide ? 84 : 64; const btnY = y1 - btnH; // a phone's plaques are 64 px high: the cloth needs the room
  const below = 14 + bs + (wide ? 16 : 8) + inkRows * (sw + sg) - sg;
  const room = btnY - 12 - top - 6;
  const side = Math.max(wide ? 200 : 190, Math.min(w - 24, wide ? h * 0.46 : 9999, room - below));
  out.cloth = r((w - side) / 2, top + 6, side, side);
  if (3 * 76 > side) { out.tool = 60; out.toolGap = 4; } // on a small cloth the three tools sit closer together
  const ry = out.cloth.y + side + 14; const bx = (w - (5 * bs + 4 * bg)) / 2;
  for (let i = 0; i < 5; i++) out.blocks.push(r(bx + i * (bs + bg), ry, bs, bs));
  const iy = ry + bs + (wide ? 16 : 8); const ix = (w - (perRow * sw + (perRow - 1) * sg)) / 2;
  const cell = (k) => { const row = Math.floor(k / perRow); const col = k % perRow; return r(ix + col * (sw + sg), iy + row * (sw + sg), sw, sw); };
  for (let i = 0; i < 4; i++) { out.inks.push(cell(i)); out.grounds.push(cell(i + 4)); }
  // four plaques in a row along the foot; on a phone they are narrower
  const widths = wide ? [120, 132, 120, 96] : [Math.floor((x1 - x0 - 3 * 8) / 4), 0, 0, 0].map((_, k, a) => a[0]);
  if (wide) { out.exit = r(x0, btnY, 120, btnH); out.undo = r(lay.back.x, btnY, 96, btnH); out.keep = r(lay.back.x - 132, btnY, 120, btnH); out.wall = r(lay.back.x - 132 - 144, btnY, 132, btnH); } else {
    const pw = widths[0]; out.exit = r(x0, btnY, pw, btnH); out.wall = r(x0 + pw + 8, btnY, pw, btnH); out.keep = r(x0 + 2 * (pw + 8), btnY, pw, btnH); out.undo = r(x0 + 3 * (pw + 8), btnY, pw, btnH);
  }
  return out;
}

/**
 * The Pattern Wall: twelve strips on brass rails and the plaques (Pattern table, Hang, Press more). The strips are always at
 * least 60 px (56 on a phone on its side): the grid takes the shape (columns x rows) in which they come largest.
 */
export function wallLayout(lay) {
  const { w, h, safe } = lay; const { x0, x1, y1 } = safe; const compact = !!lay.compact; const landscape = w > h; const SLOTS = 12; const gap = 14;
  const top = lay.ribbon.y + lay.ribbon.h + 14;
  let aw = x1 - x0; let ah = y1 - top - 110; let colX = null;
  const out = { gap };
  if (compact) {
    const colW = 132; colX = x1 - colW; aw = colX - 12 - x0; ah = y1 - top;
    const ph = 64; out.close = r(colX, top, colW, ph); out.hang = r(colX, top + ph + C_GAP, colW, ph); out.edit = r(colX, top + 2 * (ph + C_GAP), colW, ph); // two-line words need 64 px of plaque
  } else {
    if (w / 2 - 190 >= x0 + 132 + 12) { out.close = r(x0, y1 - 96, 132, 96); out.hang = r(Math.round(w / 2 - 190), y1 - 96, 120, 96); out.edit = r(Math.round(w / 2 - 190 + 132), y1 - 96, 120, 96); } else {
      // a narrow window: the three plaques share the foot
      const bw = Math.min(132, Math.floor((x1 - x0 - 24) / 3)); const sx = Math.round((w - (3 * bw + 24)) / 2);
      out.close = r(sx, y1 - 96, bw, 96); out.hang = r(sx + bw + 12, y1 - 96, bw, 96); out.edit = r(sx + 2 * (bw + 12), y1 - 96, bw, 96);
    }
  }
  // the usual shape first (4 x 3 across, 3 x 4 upright); a short or narrow window picks the shape with the largest strips
  const shapes = compact ? [[6, 2], [4, 3], [3, 4]] : [landscape ? [4, 3] : [3, 4], [6, 2], [2, 6]];
  const cords = compact ? 22 : 0;
  const cellOf = ([c, q]) => Math.floor(Math.min(aw / c, (ah - cords * q) / q)) - gap;
  const biggest = shapes.reduce((a, b) => (cellOf(b) > cellOf(a) ? b : a));
  const [cols, rows] = !compact && cellOf(shapes[0]) >= 60 ? shapes[0] : biggest;
  const cell = cellOf([cols, rows]);
  const gx = Math.round(x0 + (aw - ((cell + gap) * cols - gap)) / 2);
  const used = rows * (cell + gap) - gap + cords; const gy = compact ? Math.round(top + cords + Math.max(0, (ah - used) / 2)) : top;
  Object.assign(out, { cols, rows, cell, top: gy, gx, step: cell + gap, strips: [] });
  for (let i = 0; i < SLOTS; i++) out.strips.push(r(gx + (i % cols) * (cell + gap), gy + Math.floor(i / cols) * (cell + gap), cell, cell));
  return out;
}

/**
 * The seed diary: Home, Back to the greenhouse, the book, Back and Turn, the page count, and the page's own plaque (Visit or
 * Mend). On a phone on its side the arrows stand at the two edges of the book and the page's plaque stands in the bar.
 */
export function diaryLayout(lay) {
  const { w, h, safe } = lay; const { x0, x1, y1 } = safe; const landscape = w > h;
  if (lay.compact) {
    const G = C_GAP; const P = C_PLAQUE; const PH = 64; const by = lay.home.y + PH + G; const arrow = 64; // the page's plaque has two lines: 64 px
    const book = r(x0 + arrow + G, by, x1 - x0 - 2 * (arrow + G), y1 - by); const ay = book.y + (book.h - arrow) / 2;
    return { book, bk: r(lay.home.x + P + G, lay.home.y, 180, PH), prev: r(x0, ay, arrow, arrow), next: r(x1 - arrow, ay, arrow, arrow), count: r(Math.round(w / 2 + 40), lay.home.y + 12, 100, 30), page: r(x1 - 150, lay.home.y, 150, PH), pageInBar: true };
  }
  const bookW = Math.min(w - 40, landscape ? 940 : 700); const by = Math.round(lay.home.y + lay.home.h + 20);
  const bookH = Math.min(w < 600 && !landscape ? y1 - by - 110 : h - (landscape ? 210 : 330), landscape ? 520 : 760); // an upright phone gives the book all the height it has
  const bx = Math.round((w - bookW) / 2); const arrowY = by + bookH + 14;
  return { book: r(bx, by, bookW, bookH), bk: r(lay.home.x + 84, lay.home.y, 180, 72), prev: r(bx, arrowY, 96, 96), next: r(bx + bookW - 96, arrowY, 96, 96), count: r(w / 2 - 60, arrowY + 30, 120, 30), page: null, pageInBar: false };
}

/**
 * Hit areas for the things that stand in a picture (the plants of a bay). Each hit is at least `min` wide and high, hits never
 * overlap, and every hit stays inside `bounds`. A hit starts on its own thing (as tall as the thing, up to 120 px) and is
 * pushed away from the others only as far as it must be: the things keep their places, a crowd spreads out sideways first
 * and then up and down. items = [{ x, y, w, h }] boxes of the things in the picture; returns one rectangle each, same order.
 */
export function packHits(items, bounds, min = 60) {
  const n = items.length; if (!n) return [];
  const tall = items.map((it) => Math.max(min, Math.min(120, Math.round(it.h))));
  const home = items.map((it) => [it.x + it.w / 2, it.y + it.h / 2]);
  const attempt = (hh) => {
    const lo = (i) => [bounds.x + min / 2, bounds.y + hh[i] / 2]; const hi = (i) => [bounds.x + bounds.w - min / 2, bounds.y + bounds.h - hh[i] / 2];
    const p = home.map((c) => [c[0], c[1]]);
    const clamp = (i) => { p[i][0] = Math.max(lo(i)[0], Math.min(hi(i)[0], p[i][0])); p[i][1] = Math.max(lo(i)[1], Math.min(hi(i)[1], p[i][1])); };
    const apart = () => {
      let moved = false;
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const dx = p[j][0] - p[i][0]; const dy = p[j][1] - p[i][1]; const ox = min - Math.abs(dx); const oy = (hh[i] + hh[j]) / 2 - Math.abs(dy);
        if (ox <= 0 || oy <= 0) continue; moved = true;
        if (ox <= oy) { const m = (ox / 2 + 0.01) * (dx < 0 || (dx === 0 && i > j) ? -1 : 1); p[i][0] -= m; p[j][0] += m; } else { const m = (oy / 2 + 0.01) * (dy < 0 || (dy === 0 && i > j) ? -1 : 1); p[i][1] -= m; p[j][1] += m; }
      }
      for (let i = 0; i < n; i++) clamp(i);
      return moved;
    };
    for (let i = 0; i < n; i++) clamp(i);
    for (let it = 0; it < 120; it++) { for (let i = 0; i < n; i++) { p[i][0] += (home[i][0] - p[i][0]) * 0.03; p[i][1] += (home[i][1] - p[i][1]) * 0.03; } apart(); } // a weak pull home while they spread
    let ok = false; for (let it = 0; it < 400; it++) if (!apart()) { ok = true; break; } // then only apart
    return { ok, rects: p.map((c, i) => r(c[0] - min / 2, c[1] - hh[i] / 2, min, hh[i])) };
  };
  // as tall as their things if the room allows, else shorter, down to the least
  let last = null;
  for (const hh of [tall, tall.map((v) => Math.round((v + min) / 2)), tall.map(() => min)]) { last = attempt(hh); if (last.ok) break; }
  return last.ok ? last.rects : packRows(items, bounds, min);
}

/** The sure way, for a crowd the spreading cannot untangle: rows, dealt out in turn from left to right, each row where its things stand. */
function packRows(items, bounds, min) {
  const n = items.length; const maxRows = Math.max(1, Math.floor(bounds.h / min)); let rows = 1;
  while (rows < maxRows && Math.ceil(n / rows) * min > bounds.w) rows += 1;
  const order = items.map((it, i) => ({ i, cx: it.x + it.w / 2, cy: it.y + it.h / 2 })).sort((a, b) => a.cx - b.cx);
  const hh = Math.min(Math.floor(bounds.h / rows), Math.max(min, 96)); const out = new Array(n); const lines = [];
  for (let k = 0; k < rows; k++) {
    const row = order.filter((_, q) => q % rows === k); if (!row.length) continue;
    const xs = row.map((q) => Math.round(q.cx - min / 2));
    for (let q = 0; q < xs.length; q++) xs[q] = Math.max(xs[q], q ? xs[q - 1] + min : bounds.x);
    for (let q = xs.length - 1; q >= 0; q--) xs[q] = Math.min(xs[q], q < xs.length - 1 ? xs[q + 1] - min : bounds.x + bounds.w - min);
    lines.push({ row, xs, want: row.reduce((a, q) => a + q.cy, 0) / row.length - hh / 2 });
  }
  lines.sort((a, b) => a.want - b.want);
  lines.forEach((ln, k) => { ln.y = Math.max(bounds.y, Math.min(ln.want, bounds.y + bounds.h - hh)); if (k && ln.y < lines[k - 1].y + hh) ln.y = lines[k - 1].y + hh; });
  for (let k = lines.length - 1; k >= 0; k--) lines[k].y = Math.min(lines[k].y, bounds.y + bounds.h - hh - (lines.length - 1 - k) * hh);
  for (const ln of lines) ln.row.forEach((q, j) => { out[q.i] = r(Math.max(bounds.x, ln.xs[j]), ln.y, min, hh); });
  return out;
}

// Five cards, five compositions: where the sign hangs, which side Audrey stands, and what she is doing.
export const CARD = [
  { sx: 0.5, sy: 0.17, side: 'left', pose: 'wave', prop: null },
  { sx: 0.64, sy: 0.27, side: 'left', pose: 'point', prop: null },
  { sx: 0.5, sy: 0.36, side: 'right', pose: 'hold', prop: 'can' },
  { sx: 0.4, sy: 0.2, side: 'right', pose: 'reach', prop: null },
  { sx: 0.5, sy: 0.14, side: 'left', pose: 'thinking', prop: null },
];

/**
 * A chapter card: the hanging sign, Audrey's side, the ribbon along the foot and the Go plaque above it. The sign never reaches
 * the Go plaque; on a phone on its side it is a low plate across the top between Home and the corner.
 */
export function chapterLayout(lay, cfg, chapter) {
  const { w, h, safe } = lay; const { x0, x1, y1 } = safe; const land = w > h; const right = cfg.side === 'right';
  const rh = lay.narrow ? 104 : 76; const out = { right, rh, cap: { y: 52, fs: 22 }, nameMax: 66, nameY: 0.72 };
  if (lay.compact) {
    const ah = Math.round(h * 0.38); const ribY = y1 - rh; const pw = Math.min(440, w - 2 * (lay.home.x + lay.home.w + 16)); const ph = 124;
    out.ah = ah; out.ribY = ribY; out.sign = r((w - pw) / 2, safe.y0, pw, ph); out.cap = { y: 34, fs: 18 }; out.nameMax = 50; out.nameY = 0.8;
    out.go = r(right ? x0 + 8 : x1 - 128, ribY - 64 - 10, 120, 64);
    out.ribbon = r(x0 + (land && !right ? ah * 1.05 : 0), ribY, x1 - x0 - (land ? ah * 1.05 : 0), rh);
    return out;
  }
  const ah = Math.round(h * (land ? 0.38 : 0.26)); const ribY = y1 - rh - (land ? 0 : ah + 20);
  const pw = Math.min(w - 48, land ? 560 : 620); const ph = w < 600 ? 150 : land ? 180 : 200;
  const px = Math.max(16, Math.min(w - pw - 16, (land ? cfg.sx : 0.5) * w - pw / 2));
  let py = Math.max(lay.home.y + lay.home.h + 30, h * (land ? cfg.sy : [0.2, 0.3, 0.36, 0.24, 0.17][chapter - 1]));
  const go = r(right ? x0 + 8 : x1 - 128, ribY - 108, 120, 96);
  py = Math.max(lay.home.y + lay.home.h + 8, Math.min(py, go.y - 12 - ph)); // the sign never reaches the Go plaque
  out.ah = ah; out.ribY = ribY; out.sign = r(px, py, pw, ph); out.go = go; if (w < 600) { out.cap = { y: 44, fs: 20 }; out.nameMax = 56; }
  out.ribbon = r(x0 + (land && !right ? ah * 1.05 : 0), ribY, x1 - x0 - (land ? ah * 1.05 : 0), rh);
  return out;
}
