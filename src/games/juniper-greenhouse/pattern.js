// The Pattern Table's data: a print is a ground colour and up to 40 stamped motifs. Pure.
// motif = [block 0..4, x 0..479, y 0..479, rot 0..7 (45 degree steps), flip 0|1, ink 0..3]
export const TILE = 480;
export const BLOCKS = ['leaf', 'flower', 'bird', 'berry', 'tendril'];
export const GROUNDS = 4;
export const INKS = 4;
export const MAX_MOTIFS = 40;
export const MAX_PRINTS = 12;
/** Half the width of the biggest motif: a motif this near an edge is drawn again on the other side. */
export const REACH = 90;

const int = (v, lo, hi) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(hi, Math.max(lo, Math.round(v))) : null);

export function cleanMotif(m) {
  if (!Array.isArray(m) || m.length < 6) return null;
  const [b, x, y, r, f, i] = m;
  const out = [int(b, 0, BLOCKS.length - 1), int(x, 0, TILE - 1), int(y, 0, TILE - 1), int(r, 0, 7), int(f, 0, 1), int(i, 0, INKS - 1)];
  return out.some((v) => v === null) ? null : out;
}

export function cleanPrint(p) {
  if (!p || typeof p !== 'object' || Array.isArray(p)) return null;
  const g = int(p.g, 0, GROUNDS - 1);
  if (g === null || !Array.isArray(p.m)) return null;
  const m = p.m.slice(0, MAX_MOTIFS).map(cleanMotif).filter(Boolean);
  return { g, m };
}

export const freshPrint = (g = 0) => ({ g, m: [] });

export function stamp(print, motif) {
  if (print.m.length >= MAX_MOTIFS) return print;
  const c = cleanMotif(motif);
  return c ? { ...print, m: [...print.m, c] } : print;
}

export function lift(print, index) {
  return { ...print, m: print.m.filter((_, i) => i !== index) };
}

export function change(print, index, patch) {
  const m = print.m.map((q, i) => (i === index ? cleanMotif(patch(q)) || q : q));
  return { ...print, m };
}

/** Wrap a coordinate into the tile. */
export const wrap = (v) => ((v % TILE) + TILE) % TILE;

/** Where a motif is drawn so that the cloth repeats: itself plus a copy over each edge it nears. */
export function copies(x, y, reach = REACH) {
  const xs = [0]; const ys = [0];
  if (x < reach) xs.push(TILE);
  if (x > TILE - reach) xs.push(-TILE);
  if (y < reach) ys.push(TILE);
  if (y > TILE - reach) ys.push(-TILE);
  const out = [];
  for (const dx of xs) for (const dy of ys) out.push([x + dx, y + dy]);
  return out;
}
