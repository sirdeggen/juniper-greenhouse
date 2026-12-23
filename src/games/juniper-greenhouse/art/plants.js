// Every plant in the greenhouse, printed from a handful of generators (rosette, spire, sword, bush,
// column, fern, sunflower, climber). plant(species, { stage, posture }) draws in a box whose base is
// (0,0) and which grows up to about -120. stage 0 seed, 1 sprout, 2 young, 3 grown, 4 in bloom.
// posture: happy | pale | scorched | droop | soggy  (the plant's own body language).
import { P, OFF, f, print, INK } from './paint.js';
import { flower8 } from './motifs.js';

const K = P.ink;
/** A pointed leaf along +x from (0,0): length l, width w, with a midrib. */
export function leafShape(l, w) {
  return `M 0 0 C ${f(l * 0.2)} ${f(-w)} ${f(l * 0.7)} ${f(-w * 0.9)} ${f(l)} 0 C ${f(l * 0.7)} ${f(w * 0.9)} ${f(l * 0.2)} ${f(w)} 0 0 Z`;
}
function leaf(x, y, l, w, ang, ink, mid = true) {
  const i = typeof ink === 'string' ? INK[ink] : ink;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">${print(leafShape(l, w), i, { hatch: mid ? `M 2 0 L ${f(l * 0.88)} 0 M ${f(l * 0.35)} 0 L ${f(l * 0.55)} ${f(-w * 0.55)} M ${f(l * 0.35)} 0 L ${f(l * 0.55)} ${f(w * 0.55)}` : '', hw: 1.5, kw: 2 })}</g>`;
}
const stemLine = (d, w = 5, c = P.oliveDk) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 3}" stroke-linecap="round" transform="${OFF}"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;

/** Leaf ink for a posture. */
function tones(posture, base = 'olive') {
  const b = INK[base];
  if (posture === 'pale') return { fill: '#B9BF86', hatch: P.cream, key: P.ink };
  if (posture === 'soggy') return { fill: '#8E8F45', hatch: P.goldPale, key: P.ink };
  if (posture === 'scorched') return { fill: b.fill, hatch: P.rust, key: P.ink };
  return b;
}
const scorch = (x, y) => `<path d="M ${x - 4} ${y} l 4 -7 l 4 7 z" fill="${P.rust}" stroke="${K}" stroke-width="1"/>`;

const GEN = {
  bush({ stage, t, leafInk, flowerInk, fruit, posture }) {
    const h = [0, 22, 52, 82, 94][stage];
    let s = stemLine(`M 0 0 C -4 ${-h * 0.4} 5 ${-h * 0.7} 0 ${-h}`, 5);
    const n = [0, 2, 4, 6, 7][stage];
    for (let i = 0; i < n; i++) {
      const y = -h * (0.18 + (0.8 * i) / n); const side = i % 2 ? 1 : -1;
      s += leaf(0, y, 26 + (stage > 2 ? 8 : 0), 11, side > 0 ? -28 : 208, t);
      if (posture === 'scorched' && i % 2) s += scorch(side * 28, y - 10);
    }
    if (stage === 4) {
      s += flower8(0, -h - 6, 13, { ink: flowerInk, heart: 'gold' });
      if (fruit) s += `<g>${[[-14, -h * 0.55], [13, -h * 0.4], [-9, -h * 0.28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="${P.madder}"/><circle cx="${x - 3}" cy="${y - 3}" r="2.4" fill="${P.cream}"/><circle cx="${x}" cy="${y}" r="9" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2"/>`).join('')}</g>`;
    } else if (stage === 3 && fruit) s += `<circle cx="-12" cy="${-h * 0.5}" r="6" fill="${P.olive}" stroke="${K}" stroke-width="1.6"/>`;
    return s;
  },
  climber({ stage, t, flowerInk, posture, pods }) {
    const h = [0, 24, 56, 92, 108][stage];
    let s = `<path d="M 10 0 L 10 ${-h - 8}" stroke="${P.rust}" stroke-width="5" stroke-linecap="round"/><path d="M 10 0 L 10 ${-h - 8}" stroke="${K}" stroke-width="1.4" transform="${OFF}"/>`;
    s += stemLine(`M 0 0 C 22 ${-h * 0.25} -10 ${-h * 0.5} 14 ${-h * 0.72} S 4 ${-h * 0.92} 10 ${-h}`, 4);
    const n = [0, 2, 4, 6, 6][stage];
    for (let i = 0; i < n; i++) { const y = -h * (0.2 + (0.7 * i) / n); s += leaf(10 + (i % 2 ? 4 : -4), y, 22, 11, i % 2 ? -20 : 200, t); }
    if (stage === 4) { s += flower8(14, -h * 0.62, 8, { ink: flowerInk, heart: 'gold' }) + flower8(8, -h * 0.9, 8, { ink: flowerInk, heart: 'gold' }); if (pods) s += `<path d="M 16 ${-h * 0.4} q 8 6 10 20" stroke="${P.olive}" stroke-width="6" fill="none" stroke-linecap="round"/>`; }
    void posture; return s;
  },
  rosette({ stage, t, leafInk, flowerInk, tall, posture }) {
    const n = [0, 3, 5, 7, 7][stage]; const sc = [0, 0.5, 0.8, 1, 1][stage];
    let s = '';
    for (let i = 0; i < n; i++) { const a = -165 + (150 * i) / Math.max(1, n - 1) + (i % 2 ? 8 : -8); s += leaf(0, -3, 38 * sc, 14 * sc, a, i % 2 ? leafInk : t); }
    if (stage === 4) { const h = tall || 60; s += stemLine(`M 0 -6 L 0 ${-h}`, 3.5, P.olive) + flower8(0, -h, 12, { ink: flowerInk, heart: 'gold' }); }
    void posture; return s;
  },
  spire({ stage, t, flowerInk, tall = 100, bell, posture }) {
    const h = [0, 20, 50, tall * 0.85, tall][stage];
    let s = stemLine(`M 0 0 L 2 ${-h}`, 4.5);
    const n = [0, 2, 4, 5, 5][stage];
    for (let i = 0; i < n; i++) s += leaf(0, -4 - i * 7, 26 + i * 3, 10, i % 2 ? -150 : -30, t);
    if (stage >= 3) { const bl = stage === 4 ? 9 : 4; for (let i = 0; i < bl; i++) { const y = -h * 0.46 - (h * 0.5 * i) / bl; const side = i % 2 ? 1 : -1; s += bell ? `<path d="M 2 ${y} q ${side * 16} -2 ${side * 14} 14 q -${side * 10} 4 -${side * 14} -14 z" fill="${P[flowerInk] || P.madder}" stroke="${K}" stroke-width="1.6"/>` : `<circle cx="${2 + side * 7}" cy="${y}" r="${stage === 4 ? 7 : 4}" fill="${flowerInk}" stroke="${K}" stroke-width="1.6"/>`; } }
    void posture; return s;
  },
  sword({ stage, t, flowerInk, posture }) {
    const n = [0, 2, 3, 4, 4][stage]; const h = [0, 26, 52, 84, 92][stage];
    let s = '';
    for (let i = 0; i < n; i++) { const a = -105 + (i - (n - 1) / 2) * 20; s += `<g transform="rotate(${a + 90} 0 0)"><g transform="rotate(-90)">${leaf(0, 0, h, 11, 0, t)}</g></g>`; }
    if (stage === 4) s += `<path d="M 4 -20 C 6 -60 -2 -76 0 ${-h - 6}" stroke="${P.oliveDk}" stroke-width="4" fill="none"/>` + flower8(0, -h - 8, 14, { ink: flowerInk, heart: 'gold' });
    void posture; return s;
  },
  column({ stage, t, flowerInk, posture }) {
    const h = [0, 20, 40, 66, 70][stage];
    const body = (x, w, hh) => `<path d="M ${x - w / 2} 0 L ${x - w / 2} ${-hh + w / 2} C ${x - w / 2} ${-hh - w * 0.1} ${x + w / 2} ${-hh - w * 0.1} ${x + w / 2} ${-hh + w / 2} L ${x + w / 2} 0 Z"`;
    let s = `${body(0, 30, h)} fill="${t.fill}"/><path d="M -5 -4 L -5 ${-h + 12} M 5 -4 L 5 ${-h + 12}" stroke="${t.hatch}" stroke-width="2" fill="none"/>${body(0, 30, h)} transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/>`;
    if (stage >= 3) { s += `<path d="M 15 -${h * 0.42} q 18 0 18 -${h * 0.26}" stroke="${t.fill}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M 15 -${h * 0.42} q 18 0 18 -${h * 0.26}" stroke="${K}" stroke-width="2" fill="none" transform="${OFF}"/>`; }
    for (let i = 0; i < Math.min(8, stage * 2); i++) s += `<path d="M ${-10 + (i % 2) * 20} ${-8 - i * 7} l ${i % 2 ? 5 : -5} -3" stroke="${P.cream}" stroke-width="1.6"/>`;
    if (stage === 4) s += flower8(0, -h - 4, 10, { ink: flowerInk, heart: 'gold' });
    void posture; return s;
  },
  fern({ stage, t, posture }) {
    const n = [0, 3, 5, 7, 7][stage]; const L = [0, 30, 50, 66, 70][stage];
    let s = '';
    for (let i = 0; i < n; i++) {
      const a = -160 + (140 * i) / Math.max(1, n - 1);
      const rad = (a * Math.PI) / 180; const ex = Math.cos(rad) * L; const ey = Math.sin(rad) * L * 0.9 - 6;
      const mx = ex * 0.5; const my = ey * 0.5 - 14;
      const d = `M 0 0 Q ${f(mx)} ${f(my)} ${f(ex)} ${f(ey + (posture === 'droop' ? 20 : 0))}`;
      s += `<path d="${d}" fill="none" stroke="${K}" stroke-width="3.5" transform="${OFF}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${t.fill}" stroke-width="2.4" stroke-linecap="round"/>`;
      for (let k = 1; k <= 7; k++) { const u = k / 8; const px = (1 - u) ** 2 * 0 + 2 * (1 - u) * u * mx + u * u * ex; const py = 2 * (1 - u) * u * my + u * u * ey; const sz = (1 - u) * 10 + 3; s += leaf(px, py, sz, sz * 0.38, a + 90, t, false) + leaf(px, py, sz, sz * 0.38, a - 90, t, false); }
    }
    return s;
  },
  sunflower({ stage, t, posture }) {
    const h = [0, 26, 64, 98, 108][stage];
    let s = stemLine(`M 0 0 L 0 ${-h}`, 6);
    const n = [0, 2, 3, 4, 4][stage];
    for (let i = 0; i < n; i++) s += leaf(0, -h * (0.15 + 0.15 * i), 28, 15, i % 2 ? -20 : 200, t);
    if (stage >= 3) {
      const r = stage === 4 ? 26 : 12;
      let petals = ''; for (let k = 0; k < 16; k++) petals += `<ellipse cx="${r * 0.9}" cy="0" rx="${r * 0.42}" ry="${r * 0.16}" transform="rotate(${k * 22.5})" fill="${P.gold}" stroke="${K}" stroke-width="1.6"/>`;
      s += `<g transform="translate(0 ${-h - 4})">${petals}<circle r="${r * 0.55}" fill="${P.soil}" stroke="${K}" stroke-width="2"/><circle r="${r * 0.55}" transform="${OFF}" fill="none" stroke="${P.rust}" stroke-width="2" stroke-dasharray="2 4"/></g>`;
    }
    void posture; return s;
  },
};

/** species -> generator and colours */
const SPECIES = {
  bean: { gen: 'climber', flower: 'madder', pods: true }, broadbean: { gen: 'bush', flower: 'cream', leaf: 'oliveLt' },
  sunflower: { gen: 'sunflower' }, cactus: { gen: 'column', flower: 'madder', leaf: 'oliveLt' },
  tomato: { gen: 'bush', flower: 'gold', fruit: true }, fern: { gen: 'fern' }, snake: { gen: 'sword', leaf: 'oliveDk', flower: 'cream' },
  rhubarb: { gen: 'rosette', leaf: 'madder', t: 'olive', flower: 'cream', pale: true },
  foxglove: { gen: 'spire', flower: P.madder, bell: true, tall: 108 }, daisy: { gen: 'rosette', flower: 'cream', tall: 46 },
  lavender: { gen: 'spire', flower: P.indigoPale, tall: 70 }, phlox: { gen: 'spire', flower: P.madder, tall: 64 },
  honeysuckle: { gen: 'climber', flower: 'gold' }, dandelion: { gen: 'rosette', flower: 'gold', tall: 50 },
  iris: { gen: 'sword', flower: 'indigo', leaf: 'olive' }, burdock: { gen: 'bush', flower: 'madder', leaf: 'oliveDk' },
  sweetpea: { gen: 'climber', flower: 'madder', pods: true }, maple: { gen: 'bush', flower: 'madder', leaf: 'olive' },
  buddleia: { gen: 'spire', flower: P.indigo2, tall: 96 },
  hollyhock: { gen: 'spire', flower: P.madder, tall: 116 }, lettuce: { gen: 'rosette', leaf: 'oliveLt', t: 'olive', flower: 'cream', tall: 56 },
  mint: { gen: 'bush', flower: 'cream', leaf: 'olive' }, marigold: { gen: 'bush', flower: 'gold' }, nasturtium: { gen: 'bush', flower: 'madder', leaf: 'oliveLt' },
  pelargonium: { gen: 'bush', flower: 'madder' }, heartsease: { gen: 'bush', flower: 'indigo' },
};
export const SPECIES_LIST = Object.keys(SPECIES);

export function plant(species, { stage = 3, posture = 'happy' } = {}) {
  const sp = SPECIES[species] || SPECIES.bean; const gen = GEN[sp.gen];
  const t = tones(posture, sp.leaf || 'olive');
  const leafInk = INK[sp.leaf || 'oliveLt'] || INK.oliveLt;
  if (stage <= 0) return `<g><ellipse cx="0" cy="-3" rx="6" ry="4" fill="${P.rust}" stroke="${K}" stroke-width="1.6"/><path d="M -2 -3 l 4 0" stroke="${P.cream}" stroke-width="1.6"/></g>`;
  const flowerInk = typeof sp.flower === 'string' && INK[sp.flower] ? sp.flower : 'madder';
  const fcol = sp.flower && !INK[sp.flower] ? sp.flower : flowerInk;
  let body = gen({ stage, t, leafInk, flowerInk: gen === GEN.spire ? fcol : flowerInk, fruit: sp.fruit, pods: sp.pods, tall: sp.tall, bell: sp.bell, posture });
  const lean = posture === 'pale' ? 12 : posture === 'droop' ? 30 : 0;
  const stretch = posture === 'pale' ? 1.15 : 1;
  const extra = posture === 'soggy' ? `<ellipse cx="0" cy="2" rx="34" ry="7" fill="${P.indigoPale}" opacity=".75"/><ellipse cx="0" cy="2" rx="34" ry="7" fill="none" stroke="${P.indigo2}" stroke-width="1.6"/>` : '';
  return `<g class="plant ${posture}">${extra}<g class="lean" style="transform:rotate(${lean}deg) scaleY(${stretch});transform-origin:0 0">${body}</g></g>`;
}

/** The clay pot: rust with a gold rim band; soil on top. Base at (0,0), pot hangs below to +34. */
export function pot(w = 54) {
  const k = w / 54;
  return `<g transform="scale(${k})"><path d="M -24 4 L -20 34 C -10 38 10 38 20 34 L 24 4 Z" fill="${P.rust}"/><path d="M -22 14 H 22" stroke="${P.madderDk}" stroke-width="1.6" opacity=".6"/><path d="M -27 -2 H 27 V 10 H -27 Z" fill="${P.rust}"/><path d="M -27 4 H 27" stroke="${P.gold}" stroke-width="4"/><ellipse cx="0" cy="-2" rx="26" ry="5" fill="${P.soil}"/><path d="M -24 4 L -20 34 C -10 38 10 38 20 34 L 24 4 M -27 -2 H 27 V 10 H -27 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
}
/** A potted plant with its pot, ready to place. */
export const potted = (species, opts = {}, w = 54) => `<g><g transform="translate(0 -2)">${plant(species, opts)}</g>${pot(w)}</g>`;

/** A pressed plant for a diary page: flat, bold, a little paper tape. */
export function pressed(species, w = 160) {
  return `<g class="pressed" transform="scale(${w / 130})">${plant(species, { stage: 4, posture: 'happy' })}</g>`;
}
