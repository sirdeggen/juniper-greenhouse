// The ink box. William Morris block prints: flat matte inks, a hairline dark keyline printed a
// hair off register, hatching in a lighter ink, and nothing that glows. Pure string builders, no
// DOM, so tests and the art harness can run them in node. Only bakeGrain touches the document.

export const P = {
  ink: '#0E1A30', indigo: '#1B2A4A', indigo2: '#2F4E7C', indigoPale: '#7E97B8',
  madder: '#A63A2B', madderDk: '#6E241D', olive: '#6B7A3A', oliveLt: '#8E9A55', oliveDk: '#3F4A24',
  gold: '#C9A24A', goldPale: '#E0C97A', cream: '#EFE3C6', rust: '#B5683A', sage: '#A9B58A',
  soil: '#4A3224', skin: '#F2D0B1', hair: '#E2BD5F', iron: '#0A1222',
};

/** The three strokes every motif is printed with: fill ink, hatch ink, keyline ink. */
export const INK = {
  indigo: { fill: P.indigo2, hatch: P.indigo, key: P.indigoPale },
  indigoDeep: { fill: P.indigo, hatch: P.indigo2, key: P.indigoPale },
  olive: { fill: P.olive, hatch: P.oliveLt, key: P.ink },
  oliveDk: { fill: P.oliveDk, hatch: P.olive, key: P.ink },
  oliveLt: { fill: P.oliveLt, hatch: P.olive, key: P.ink },
  madder: { fill: P.madder, hatch: P.madderDk, key: P.ink },
  gold: { fill: P.gold, hatch: P.goldPale, key: P.ink },
  cream: { fill: P.cream, hatch: P.sage, key: P.ink },
  rust: { fill: P.rust, hatch: P.madderDk, key: P.ink },
  sage: { fill: P.sage, hatch: P.cream, key: P.ink },
};

export const OFF = 'translate(1.4 .9)';
export const f = (n) => Math.round(n * 10) / 10;

/** A small seeded random, so every scene is drawn the same way each time. */
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

let uidN = 0;
export const uid = (p = 'g') => `${p}${++uidN}`;

/** Flat fill, optional hatch strokes, then the same outline printed a hair off: the whole recipe. */
export function print(d, ink, { hatch = '', hw = 2, kw = 2.4, key = null, fill = null, extra = '', keyOnly = false } = {}) {
  const i = typeof ink === 'string' ? INK[ink] : ink;
  const fl = fill ?? i.fill;
  return (keyOnly ? '' : `<path d="${d}" fill="${fl}"/>`)
    + (hatch ? `<path d="${hatch}" fill="none" stroke="${i.hatch}" stroke-width="${hw}" stroke-linecap="round" stroke-linejoin="round"/>` : '')
    + extra
    + `<path d="${d}" transform="${OFF}" fill="none" stroke="${key || i.key}" stroke-width="${kw}" stroke-linejoin="round" stroke-linecap="round"/>`;
}

/** Stepped flat sky bands (no gradients), as horizontal rects over the box x,y,w,h. */
export const SKIES = {
  dawn: [P.indigoPale, P.cream, P.goldPale, P.rust],
  noon: [P.indigo2, P.indigoPale, P.cream],
  storm: [P.indigo, P.indigo2, P.indigoPale],
  gold: [P.indigoPale, P.goldPale, P.gold, P.rust],
  dusk: [P.indigo, P.indigo2, '#6B3A4E', P.gold],
  night: [P.ink, P.indigo, P.indigo],
};
const WEIGHTS = { dawn: [0.4, 0.22, 0.24, 0.14], noon: [0.45, 0.3, 0.25], storm: [0.4, 0.35, 0.25], gold: [0.38, 0.26, 0.24, 0.12], dusk: [0.3, 0.28, 0.24, 0.18], night: [0.6, 0.4, 0] };
export function skyBands(name, x, y, w, h) {
  const c = SKIES[name] || SKIES.noon; const wt = WEIGHTS[name] || c.map(() => 1 / c.length);
  const out = []; let at = 0;
  c.forEach((col, i) => {
    if (!wt[i]) return;
    out.push(`<rect x="${f(x)}" y="${f(y + h * at)}" width="${f(w)}" height="${f(h * wt[i] + 1)}" fill="${col}"/>`);
    at += wt[i];
  });
  return out.join('');
}

/** Shared SVG definitions: the hand-cut wobble. Each scene svg includes this once. */
export function defs() {
  return `<defs>
<filter id="wob" x="-2%" y="-2%" width="104%" height="104%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="3" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G"/></filter>
<filter id="wob2" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".06" numOctaves="2" seed="9" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.2" xChannelSelector="R" yChannelSelector="G"/></filter>
</defs>`;
}

/**
 * The paper grain and the ink dropout, drawn once into two small canvases and used as repeating
 * backgrounds by css variables. Never animated.
 */
export function bakeGrain(doc = globalThis.document) {
  if (!doc?.createElement || !doc.documentElement) return false;
  try {
    const make = (size, draw) => {
      const c = doc.createElement('canvas');
      c.width = size; c.height = size;
      const g = c.getContext('2d');
      if (!g) return null;
      draw(g, size);
      return c.toDataURL('image/png');
    };
    const rand = rng(11);
    const paper = make(256, (g, s) => {
      g.fillStyle = P.cream; g.fillRect(0, 0, s, s);
      for (let i = 0; i < s * s * 0.06; i++) { g.fillStyle = `rgba(74,50,36,${0.1 + rand() * 0.08})`; g.fillRect(Math.floor(rand() * s), Math.floor(rand() * s), 1, 1); }
      for (let i = 0; i < s * s * 0.03; i++) { g.fillStyle = 'rgba(255,248,226,0.5)'; g.fillRect(Math.floor(rand() * s), Math.floor(rand() * s), 1, 1); }
      for (let i = 0; i < 90; i++) { g.fillStyle = 'rgba(74,50,36,0.06)'; g.fillRect(Math.floor(rand() * s), Math.floor(rand() * s), 5 + Math.floor(rand() * 12), 1); }
    });
    const drop = make(192, (g, s) => {
      for (let i = 0; i < 140; i++) { g.fillStyle = 'rgba(239,227,198,0.22)'; const r = 1 + rand() * 1.6; g.beginPath(); g.arc(rand() * s, rand() * s, r, 0, 6.3); g.fill(); }
    });
    const st = doc.documentElement.style;
    if (paper) st.setProperty('--grain', `url(${paper})`);
    if (drop) st.setProperty('--dropout', `url(${drop})`);
    return true;
  } catch {
    return false;
  }
}
