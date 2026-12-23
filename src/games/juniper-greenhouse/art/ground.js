// The ground of the outdoor scenes (title, resting place, ending): a Morris repeat of acanthus, flowers and
// birds in olive, madder and old gold instead of a plain lawn, a gold-dotted kerb where the iron house
// stands, planted pots along the foot of the picture, and (once she has hung one) her own pattern as the path.
import { P, OFF, f, rng } from './paint.js';
import { repeatDef, bird, flower8, acanthus, stem } from './motifs.js';
import { potted } from './plants.js';
import { motifSvg, GROUND_COL } from './blocks.js';
import { TILE } from '../pattern.js';

let n = 0;
/** A <pattern> of a kept print, scaled so one tile is `size` px wide. */
export function printDef(id, pr, size) {
  const k = size / TILE;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><g transform="scale(${f(k)})"><rect width="${TILE}" height="${TILE}" fill="${GROUND_COL[pr.g]}"/>${pr.m.map((m) => motifSvg(m, pr.g)).join('')}</g></pattern>`;
}

/**
 * The lawn from y to the bottom of a w x h picture. opts: print (her hung print or null), pathX/pathTop/pathBottomW
 * (a path down the middle), tuck (pots stay out of the middle band that holds the buttons).
 */
export function morrisGround(w, h, y, { print = null, path = null, pots = true, seed = 7 } = {}) {
  const id = `lawn${++n}`; const rnd = rng(seed);
  const tile = Math.max(110, Math.min(150, w / 6.5));
  let s = `<defs>${repeatDef(id, 'lawn', tile, tile * 1.25)}${print ? printDef(`${id}p`, print, tile * 1.6) : ''}</defs>`;
  s += `<rect x="0" y="${f(y)}" width="${w}" height="${f(h - y)}" fill="url(#${id})"/>`;
  // distance: three stepped bands of ink over the top of the ground, so it lies back
  const gh = h - y;
  [[0, 0.2, 0.34], [0.2, 0.34, 0.2], [0.34, 0.5, 0.1]].forEach(([a, b, o]) => { s += `<rect x="0" y="${f(y + gh * a)}" width="${w}" height="${f(gh * (b - a) + 1)}" fill="${P.ink}" opacity="${o}"/>`; });
  // the kerb: iron, a cream edge and a gold dotted line
  s += `<rect x="0" y="${f(y)}" width="${w}" height="14" fill="${P.iron}"/><rect x="0" y="${f(y)}" width="${w}" height="3" fill="${P.cream}" opacity=".6"/><path d="M 0 ${f(y + 22)} H ${w}" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>`;
  if (path) {
    const { cx, topW, botW } = path;
    const d = `M ${f(cx - topW / 2)} ${f(y + 14)} L ${f(cx - botW / 2)} ${h} H ${f(cx + botW / 2)} L ${f(cx + topW / 2)} ${f(y + 14)} Z`;
    s += `<path d="${d}" fill="${print ? `url(#${id}p)` : P.goldPale}"/>`;
    if (!print) s += `<path d="M ${f(cx - topW * 0.3)} ${f(y + 14)} L ${f(cx - botW * 0.3)} ${h} M ${f(cx + topW * 0.3)} ${f(y + 14)} L ${f(cx + botW * 0.3)} ${h}" stroke="${P.gold}" stroke-width="2.4" stroke-dasharray="3 9" fill="none" stroke-linecap="round"/>`;
    s += `<path d="${d}" fill="none" stroke="${P.ink}" stroke-width="3"/><path d="${d}" transform="translate(5 0) scale(.985 1)" fill="none" stroke="${P.gold}" stroke-width="2.4" stroke-dasharray="1.5 8" stroke-linecap="round"/>`;
  }
  if (pots) s += pottedMargins(w, h, y, path, rnd);
  return s;
}

/** Big planted pots and tall flowers at both foot corners, a bird on the grass: the ground is planted, not bare. */
function pottedMargins(w, h, y, path, rnd) {
  const species = ['hollyhock', 'foxglove', 'sunflower', 'daisy', 'lavender', 'phlox', 'fern', 'marigold'];
  const gh = h - y; const k = Math.max(0.9, Math.min(1.9, gh / 190)); let out = '';
  const side = (x0, dir, count) => {
    for (let i = 0; i < count; i++) {
      const sp = species[(i * 3 + (dir > 0 ? 0 : 2) + Math.floor(rnd() * 2)) % species.length];
      const sk = k * (0.95 + (i % 2) * 0.18); const px = x0 + dir * (i * 58 * k + rnd() * 16); const py = h - 22 - 36 * sk - (i % 2) * gh * 0.2 - rnd() * 6;
      out += `<g transform="translate(${f(px)} ${f(py)}) scale(${f(sk)})">${potted(sp, { stage: 4 }, 54)}</g>`;
    }
  };
  const cx = path ? path.cx : w / 2; const gap = path ? Math.max(path.botW, w * 0.4) / 2 : w * 0.24;
  const room = (cx - gap) / (58 * k);
  side(Math.min(cx - gap - 30, w * 0.46), -1, Math.max(2, Math.floor(room)));
  side(Math.max(cx + gap + 30, w * 0.54), 1, Math.max(2, Math.floor(room)));
  // a few scattered blooms and a bird between
  for (let i = 0; i < 5; i++) { const x = rnd() * w; if (Math.abs(x - cx) < gap * 0.8) continue; out += flower8(x, y + 40 + rnd() * gh * 0.4, 9 + rnd() * 6, { ink: i % 2 ? 'cream' : 'gold', heart: 'madder' }); }
  void [bird, acanthus, stem];
  return out;
}
