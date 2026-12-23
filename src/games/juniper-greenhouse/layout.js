// Where everything of a puzzle screen goes, for any viewport. Pure: numbers in, rectangles out, so
// a test can check every control at every iPad size. The same frame is used by all ten kinds of
// puzzle: top bar (Home, ribbon, Voice, Sound, Diary), the board in the middle, the tray under it,
// Audrey and Sorrel beside, and Back, Hint and the brass key in the corner.

export const MIN_TAP = 64;
export const MAIN_TAP = 84;
export const PLAQUE = 72;
export const HINT = 84;
export const KEY = 96;
export const GAP = 12;

export const IPAD_VIEWS = [
  [1024, 768, { top: 0, right: 0, bottom: 0, left: 0 }],
  [768, 1024, { top: 0, right: 0, bottom: 0, left: 0 }],
  [1024, 768, { top: 24, right: 0, bottom: 21, left: 0 }],
  [768, 1024, { top: 47, right: 0, bottom: 34, left: 0 }],
  [744, 1133, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1133, 744, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1366, 1024, { top: 24, right: 0, bottom: 20, left: 0 }],
  [1024, 1366, { top: 24, right: 0, bottom: 20, left: 0 }],
];
export const PHONE_VIEW = [390, 844, { top: 47, right: 0, bottom: 34, left: 0 }];

const r = (x, y, w, h) => ({ x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h) });

/**
 * layout(width, height, insets, { slots }) -> every rectangle.
 * slots = how many different things sit in the tray (0 when the kind has no tray).
 */
export function layout(w, h, ins = {}, { slots = 6 } = {}) {
  const S = { top: ins.top || 0, right: ins.right || 0, bottom: ins.bottom || 0, left: ins.left || 0 };
  const x0 = S.left + GAP; const x1 = w - S.right - GAP;
  const y0 = S.top + GAP; const y1 = h - S.bottom - GAP;
  const landscape = w > h;
  const narrow = w < 600;
  const out = { w, h, landscape, narrow, safe: { x0, y0, x1, y1 } };

  // The bar: Home on the left, Voice, Sound and Diary on the right.
  const cluster = 3 * PLAQUE + 2 * GAP;
  out.home = r(x0, y0, PLAQUE, PLAQUE);
  out.diary = r(x1 - PLAQUE, y0, PLAQUE, PLAQUE);
  out.sound = r(x1 - 2 * PLAQUE - GAP, y0, PLAQUE, PLAQUE);
  out.voice = r(x1 - 3 * PLAQUE - 2 * GAP, y0, PLAQUE, PLAQUE);
  const barBottom = y0 + PLAQUE;

  // The ribbon holds the instruction. Landscape: in the bar. Portrait: its own row.
  if (landscape) {
    out.ribbon = r(x0 + PLAQUE + GAP, y0, x1 - cluster - GAP - (x0 + PLAQUE + GAP), PLAQUE + 12);
  } else {
    const lines = narrow ? 3 : 2;
    out.ribbon = r(x0, barBottom + GAP, x1 - x0, lines * 31 + 22);
  }
  const top = out.ribbon.y + out.ribbon.h + GAP;

  // Controls, bottom right: Back, Hint, the key.
  const keyR = r(x1 - KEY, y1 - KEY, KEY, KEY);
  const hintR = r(keyR.x - GAP - HINT, y1 - HINT, HINT, HINT);
  const backR = r(hintR.x - GAP - PLAQUE, y1 - PLAQUE, PLAQUE, PLAQUE);
  out.key = keyR; out.hint = hintR; out.back = backR;

  // Audrey and Sorrel.
  let ah; let areaX0;
  if (landscape) {
    ah = Math.round(Math.min(0.42 * h, 0.4 * w));
    areaX0 = x0 + Math.round(0.3 * w);
  } else if (narrow) {
    ah = 106; // a framed head-and-shoulders portrait in the corner, clear of the buttons and of Sorrel
    areaX0 = x0;
  } else {
    ah = Math.round(0.25 * h);
    areaX0 = x0;
  }
  const aw = narrow ? 84 : Math.round(ah * 0.62);
  out.audrey = r(x0 + 4, y1 - ah, aw, ah);
  out.bust = narrow;
  // Sorrel stands beside her feet, never across them
  out.sorrel = narrow ? r(x0 + 44, y1 - 32, 56, 32) : r(out.audrey.x + Math.round(aw * 0.7), y1 - Math.round(ah * 0.24), Math.round(ah * 0.44), Math.round(ah * 0.24));

  // The tray: as large as the pieces need, never larger than 84 px a slot. In portrait it sits beside
  // Audrey, above the corner controls, when it fits there; otherwise it stands between board and band.
  let trayRect = null; let slot = 0; let perRow = 0; let rows = 0; let gapT = landscape ? 8 : narrow ? 4 : 8;
  const sizes = narrow ? [64] : [84, 76, 68, 64];
  const fit = (x0t, x1t) => {
    const inner = x1t - x0t - 16;
    for (const sz of sizes) {
      const pr = Math.max(1, Math.floor((inner + gapT) / (sz + gapT)));
      if (pr >= slots || sz === sizes[sizes.length - 1]) return { sz, pr: Math.min(pr, slots) };
    }
    return null;
  };
  let sideTray = false;
  if (slots > 0 && !landscape && !narrow) {
    const bx = out.audrey.x + Math.round(aw * 1.55);
    const t = fit(bx, x1); const th = Math.ceil(slots / t.pr) * (t.sz + gapT) + gapT;
    if (t.pr >= slots && y1 - KEY - GAP - th >= out.audrey.y) {
      sideTray = true; slot = t.sz; perRow = t.pr; rows = Math.ceil(slots / perRow);
      trayRect = r(bx, y1 - KEY - GAP - th, x1 - bx, th);
    }
  }
  if (slots > 0 && !trayRect) {
    const trayX0 = areaX0; const trayX1 = landscape ? backR.x - GAP : x1;
    const trayBottom = landscape ? y1 : narrow ? keyR.y - GAP : out.audrey.y - GAP;
    const t = fit(trayX0, trayX1);
    slot = t.sz; perRow = t.pr; rows = Math.ceil(slots / perRow);
    const th = rows * (slot + gapT) + gapT;
    trayRect = r(trayX0, trayBottom - th, trayX1 - trayX0, th);
  }
  out.tray = trayRect; out.slot = slot; out.perRow = perRow; out.rows = rows; out.gap = gapT; out.sideTray = sideTray;

  // The board takes the rest. (In landscape the corner controls stand under the board, so it ends above them.)
  const trayBottomEdge = narrow ? keyR.y - GAP : out.audrey.y - GAP;
  const floorTop = sideTray ? out.audrey.y : (trayRect ? trayRect.y : (landscape ? y1 : trayBottomEdge));
  const bottom = (landscape ? Math.min(floorTop, keyR.y) : floorTop) - GAP;
  out.board = r(areaX0, top, x1 - areaX0, bottom - top);
  out.frame = narrow ? 14 : landscape ? 24 : 18;
  return out;
}

/** A board of cols x rows cells inside a board rect: cell size and origin (frame already taken off). */
export function fitGrid(board, frame, cols, rows, maxCell = 112) {
  const aw = board.w - 2 * frame; const ah = board.h - 2 * frame;
  const cell = Math.floor(Math.min(aw / cols, ah / rows, maxCell));
  const gw = cell * cols; const gh = cell * rows;
  return { cell, x: board.x + Math.round((board.w - gw) / 2), y: board.y + Math.round((board.h - gh) / 2), w: gw, h: gh };
}

/** The tray slot rectangles, left to right then down, each row centred. */
export function traySlots(lay, n) {
  const out = [];
  if (!lay.tray) return out;
  const { slot, perRow, gap } = lay;
  const rowsUsed = Math.ceil(n / perRow);
  for (let i = 0; i < n; i++) {
    const row = Math.floor(i / perRow); const col = i % perRow;
    const inRow = row === rowsUsed - 1 ? n - row * perRow : perRow;
    const rowW = inRow * slot + (inRow - 1) * gap;
    const x = lay.tray.x + Math.round((lay.tray.w - rowW) / 2) + col * (slot + gap);
    out.push(r(x, lay.tray.y + gap + row * (slot + gap), slot, slot));
  }
  return out;
}

/** How many tray slots (kinds of piece) each puzzle shows. */
export function slotCount(p) {
  switch (p.kind) {
    case 'tutorial': return 3;
    case 'inset': case 'order': return 5;
    case 'match': return 4;
    case 'bed': case 'bloom': return Object.keys(p.tray).length;
    case 'plan': return p.plants.length;
    default: return 0;
  }
}
