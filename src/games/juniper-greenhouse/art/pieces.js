// Plaques, icons, and everything that sits in the tray: plant parts, life-cycle cards, mirrors,
// blinds, muslin, gutters, visitor medallions and seed packets. Pure string builders.
import { P, OFF, f, print, INK } from './paint.js';
import { flower8, acanthus } from './motifs.js';
import { OPEN_SIDES } from '../rules/paths.js';

const C = P.cream; const G = P.gold; const K = P.ink;
const st = (c = C, w = 3) => `fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;

/* ------------------------------------------------------------------ icons: 40 x 40, cream on iron */
export const ICONS = {
  home: `<path d="M 6 20 L 20 7 L 34 20 M 10 18 V 33 H 30 V 18" ${st()}/><path d="M 17 33 V 24 H 23 V 33" ${st(G)}/>`,
  diary: `<path d="M 5 9 C 12 6 17 8 20 11 C 23 8 28 6 35 9 V 31 C 28 28 23 30 20 33 C 17 30 12 28 5 31 Z M 20 11 V 33" ${st()}/><path d="M 9 14 C 12 13 15 13 17 15 M 9 19 C 12 18 15 18 17 20" ${st(G, 2)}/>`,
  voiceOn: `<path d="M 5 15 H 12 L 20 8 V 32 L 12 25 H 5 Z" ${st()}/><path d="M 25 14 C 29 18 29 22 25 26 M 29 10 C 36 17 36 23 29 30" ${st(G)}/>`,
  voiceOff: `<path d="M 5 15 H 12 L 20 8 V 32 L 12 25 H 5 Z" ${st()}/><path d="M 26 14 L 36 26 M 36 14 L 26 26" ${st(P.rust)}/>`,
  soundOn: `<path d="M 15 29 V 8 L 31 5 V 26" ${st()}/><ellipse cx="11" cy="30" rx="5" ry="4" fill="${G}" stroke="${C}" stroke-width="2"/><ellipse cx="27" cy="27" rx="5" ry="4" fill="${G}" stroke="${C}" stroke-width="2"/>`,
  soundOff: `<path d="M 15 29 V 8 L 31 5 V 26" ${st()}/><ellipse cx="11" cy="30" rx="5" ry="4" fill="none" stroke="${C}" stroke-width="2"/><ellipse cx="27" cy="27" rx="5" ry="4" fill="none" stroke="${C}" stroke-width="2"/><path d="M 4 36 L 36 6" ${st(P.rust)}/>`,
  back: `<path d="M 12 14 H 24 C 32 14 34 28 24 28 H 12 M 12 14 L 18 8 M 12 14 L 18 20" ${st()}/>`,
  hint: `<path d="M 13 29 H 27 L 25 35 H 15 Z" fill="${G}" stroke="${C}" stroke-width="2" stroke-linejoin="round"/><path d="M 20 29 C 12 24 12 14 20 6 C 28 14 28 24 20 29 Z" ${st()}/><path d="M 20 25 C 17 21 17 17 20 13 C 23 17 23 21 20 25 Z" fill="${G}"/>`,
  key: `<circle cx="12" cy="13" r="8" fill="${P.madder}" stroke="${C}" stroke-width="2.4"/><circle cx="12" cy="13" r="3" fill="${K}"/><path d="M 18 19 L 34 35 M 28 29 L 32 25 M 32 33 L 36 29" ${st(G, 3.4)}/>`,
  skip: `<path d="M 8 9 L 20 20 L 8 31 M 21 9 L 33 20 L 21 31" ${st()}/>`,
  eye: `<path d="M 4 20 C 12 8 28 8 36 20 C 28 32 12 32 4 20 Z" ${st()}/><circle cx="20" cy="20" r="5" fill="${G}" stroke="${C}" stroke-width="2"/>`,
  door: `<path d="M 8 35 V 12 C 8 5 22 5 22 12 V 35 Z M 4 35 H 36" ${st()}/><path d="M 20 22 H 36 M 31 17 L 36 22 L 31 27" ${st(G)}/>`,
  ink: `<path d="M 9 20 H 29 V 33 C 29 36 9 36 9 33 Z M 12 20 V 15 H 26 V 20" ${st()}/><path d="M 22 15 C 26 8 32 4 36 3 C 33 8 29 12 26 15" ${st(G, 2.4)}/>`,
  gate: `<path d="M 6 35 V 10 M 34 35 V 10 M 6 14 H 34 M 6 26 H 34 M 14 14 V 35 M 20 14 V 35 M 26 14 V 35" ${st()}/><path d="M 6 10 L 6 6 M 34 10 L 34 6" ${st(G)}/>`,
  packet: `<path d="M 8 6 H 32 V 35 H 8 Z M 8 13 H 32" ${st()}/><ellipse cx="20" cy="26" rx="4.2" ry="6" transform="rotate(24 20 26)" fill="${P.madder}" stroke="${C}" stroke-width="2"/><path d="M 20 19 C 18 16 19 13.6 22 13.6 C 22 16.4 21.6 18 20 19" fill="${G}" stroke="${C}" stroke-width="1.4" stroke-linejoin="round"/>`,
  nibble: `<path d="M 8 32 C 4 14 20 4 34 6 C 36 22 24 34 8 32 Z M 8 32 L 24 16" ${st()}/><path d="M 27 7 q -3 4 1 7 q 3 -3 7 -1 M 31 19 q -4 1 -3 5 q 4 0 5 -3" fill="${P.ink}" stroke="${G}" stroke-width="2.4" stroke-linecap="round"/>`,
  leaf: `<path d="M 8 32 C 4 14 20 4 34 6 C 36 22 24 34 8 32 Z M 8 32 L 24 16" ${st()}/>`,
  flower: `<circle cx="20" cy="20" r="5" fill="${G}" stroke="${C}" stroke-width="2"/>${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="20" cy="9" rx="4.5" ry="7" transform="rotate(${a} 20 20)" ${st(C, 2.4)}/>`).join('')}`,
  bird: `<path d="M 6 24 C 8 14 18 10 24 14 L 34 12 L 28 18 C 26 28 14 32 6 24 Z" ${st()}/><circle cx="25" cy="15" r="1.6" fill="${C}"/>`,
  berry: `<circle cx="14" cy="22" r="6" ${st()}/><circle cx="26" cy="22" r="6" ${st()}/><circle cx="20" cy="12" r="6" ${st()}/>`,
  vine: `<path d="M 6 32 C 12 8 28 34 32 10 C 33 6 28 4 27 8" ${st()}/>`,
  turn: `<path d="M 30 12 A 12 12 0 1 0 32 24 M 30 5 V 13 H 22" ${st()}/>`,
  flip: `<path d="M 20 5 V 35" ${st(G, 2)}/><path d="M 16 10 L 6 30 H 16 Z M 24 10 L 34 30 H 24 Z" ${st()}/>`,
  erase: `<path d="M 8 26 L 22 10 L 34 20 L 24 32 H 14 Z M 14 32 L 8 26 M 18 18 L 28 26" ${st()}/>`,
  save: `<path d="M 6 6 H 30 L 34 10 V 34 H 6 Z M 12 6 V 16 H 26 V 6 M 12 34 V 24 H 28 V 34" ${st()}/>`,
  wall: `<path d="M 6 8 H 34 M 10 8 V 34 H 18 V 8 M 22 8 V 28 H 30 V 8" ${st()}/>`,
  yes: `<path d="M 8 21 L 17 30 L 33 10" ${st(G, 4)}/>`,
  play: `<path d="M 12 8 L 32 20 L 12 32 Z" ${st()}/>`,
  speaker: `<path d="M 5 15 H 12 L 20 8 V 32 L 12 25 H 5 Z" ${st()}/>`,
  hourA: `<path d="M 4 30 H 36 M 20 30 A 11 11 0 0 1 9 30" ${st()}/><circle cx="9" cy="20" r="5" fill="${G}" stroke="${C}" stroke-width="2"/><path d="M 17 12 L 33 12 M 29 8 L 33 12 L 29 16" ${st(G, 2.4)}/>`,
  hourB: `<circle cx="20" cy="20" r="7" fill="${G}" stroke="${C}" stroke-width="2"/><path d="M 20 4 V 9 M 20 31 V 36 M 4 20 H 9 M 31 20 H 36 M 9 9 L 12 12 M 28 28 L 31 31 M 31 9 L 28 12 M 9 31 L 12 28" ${st(C, 2.4)}/>`,
  hourC: `<path d="M 4 30 H 36" ${st()}/><circle cx="31" cy="20" r="5" fill="${G}" stroke="${C}" stroke-width="2"/><path d="M 23 12 L 7 12 M 11 8 L 7 12 L 11 16" ${st(G, 2.4)}/>`,
  sunAll: `<circle cx="20" cy="20" r="6" fill="${G}" stroke="${C}" stroke-width="2"/><path d="M 5 30 A 17 17 0 0 1 35 30" ${st()}/>`,
  sunIc: `<circle cx="20" cy="20" r="8" fill="${G}" stroke="${C}" stroke-width="2"/><path d="M 20 4 V 8 M 20 32 V 36 M 4 20 H 8 M 32 20 H 36 M 9 9 L 12 12 M 28 28 L 31 31 M 31 9 L 28 12 M 9 31 L 12 28" ${st(C, 2.4)}/>`,
  dropIc: `<path d="M 20 5 C 30 18 31 24 30 27 C 28 34 12 34 10 27 C 9 24 10 18 20 5 Z" fill="${P.indigoPale}" stroke="${C}" stroke-width="2.4"/>`,
  shadeIc: `<path d="M 8 30 C 6 12 22 6 34 10 C 36 24 26 34 8 30 Z M 8 30 L 24 16" ${st(P.sage)}/>`,
  drop1: `<path d="M 20 7 C 28 17 29 22 28 25 C 26 31 14 31 12 25 C 11 22 12 17 20 7 Z" fill="${P.indigoPale}" stroke="${C}" stroke-width="2.4"/>`,
  drop3: `<path d="M 10 8 C 14 14 15 17 14 19 C 13 22 7 22 6 19 C 5 17 6 14 10 8 Z M 30 8 C 34 14 35 17 34 19 C 33 22 27 22 26 19 C 25 17 26 14 30 8 Z M 20 20 C 25 27 26 30 25 32 C 24 35 16 35 15 32 C 14 30 15 27 20 20 Z" fill="${P.indigoPale}" stroke="${C}" stroke-width="2"/>`,
  poorIc: `<circle cx="12" cy="24" r="4" ${st(C, 2.4)}/><circle cx="26" cy="28" r="5" ${st(C, 2.4)}/><circle cx="20" cy="14" r="3" ${st(C, 2.4)}/><circle cx="31" cy="15" r="3" ${st(C, 2.4)}/>`,
  richIc: `<path d="M 6 32 C 6 22 34 22 34 32 Z" fill="${P.soil}" stroke="${C}" stroke-width="2.4"/><path d="M 20 24 V 12 M 20 16 C 14 14 12 8 14 6 C 20 6 22 10 20 16 M 20 16 C 26 14 28 8 26 6 C 20 6 18 10 20 16" fill="none" stroke="${P.oliveLt}" stroke-width="2.6" stroke-linecap="round"/>`,
  noIc: `<path d="M 8 14 H 32 M 8 24 H 32" ${st(G, 3.4)}/>`,
  lock: `<path d="M 10 18 H 30 V 34 H 10 Z M 14 18 V 12 C 14 4 26 4 26 12 V 18" ${st()}/>`,
};

/** A plaque: a gothic iron panel with a keyline offset, gold dotted border, an icon and a word. */
export function plaqueBg(w, h, pointed = true) {
  const r = Math.min(18, h * 0.24);
  const d = pointed
    ? `M 2 ${h - 2} V ${r + 4} C 2 ${r * 0.5} ${w * 0.32} ${r * 0.7} ${w / 2} 2 C ${w * 0.68} ${r * 0.7} ${w - 2} ${r * 0.5} ${w - 2} ${r + 4} V ${h - 2} Z`
    : `M 2 2 H ${w - 2} V ${h - 2} H 2 Z`;
  return `<svg class="pl-bg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" transform="${OFF}" fill="${P.indigo2}"/><path d="${d}" fill="${P.iron}"/><path d="${d}" transform="translate(4 5) scale(${f((w - 8) / w)} ${f((h - 9) / h)})" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 7" stroke-linecap="round" opacity=".9"/></svg>`;
}
export function icon(name, cls = 'ic') {
  return `<svg class="${cls}" viewBox="0 0 40 40" aria-hidden="true">${ICONS[name] || ''}</svg>`;
}

/* ------------------------------------------------------------------ plant parts (p01) */
/** The five parts of the bean, each its own silhouette in a 100 x 100 box. */
export const PART_SHAPES = {
  root: 'M 44 2 H 56 L 55 30 C 64 44 80 56 88 88 C 76 76 64 66 55 56 C 55 72 55 86 50 98 C 45 86 45 72 45 56 C 36 66 24 76 12 86 C 20 62 36 48 45 30 Z',
  stem: 'M 44 98 C 38 70 60 40 52 2 L 64 2 C 72 40 52 72 58 98 Z',
  leaf: 'M 50 96 C 4 78 2 26 50 4 C 98 26 96 78 50 96 Z',
  pod: 'M 10 20 C 34 8 84 38 92 90 C 72 96 60 86 56 72 C 38 60 20 46 10 20 Z',
};
export function partArt(part, { glow = false } = {}) {
  const sh = (d, ink, hatch) => print(d, ink, { hatch, hw: 2, kw: 2.6 });
  let inner;
  if (part === 'root') inner = sh(PART_SHAPES.root, 'rust', 'M 50 8 V 56 M 50 40 L 22 74 M 50 56 L 80 84');
  else if (part === 'stem') inner = sh(PART_SHAPES.stem, 'olive', 'M 52 90 C 52 60 60 36 58 10');
  else if (part === 'leaf') inner = sh(PART_SHAPES.leaf, 'oliveLt', 'M 50 92 V 12 M 50 70 L 26 52 M 50 70 L 74 52 M 50 46 L 32 30 M 50 46 L 68 30');
  else if (part === 'pod') inner = sh(PART_SHAPES.pod, 'olive', 'M 22 30 C 42 40 70 62 82 84') + [[34, 36], [48, 48], [62, 62], [74, 76]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="${P.cream}" stroke="${K}" stroke-width="1.6"/>`).join('');
  else inner = flower8(50, 50, 46, { ink: 'madder', heart: 'gold' });
  return `<g>${inner}</g>`;
}
export const PART_BOX = { root: [0.7, 1], stem: [0.35, 1], leaf: [0.95, 1], flower: [1, 1], pod: [0.9, 0.9] };

/* ------------------------------------------------------------------ life cycle cards (p02) */
export function stageArt(stage) {
  const soil = `<path d="M 6 78 H 94" stroke="${P.soil}" stroke-width="6" stroke-linecap="round"/><path d="M 6 78 H 94" stroke="${K}" stroke-width="1.4" transform="${OFF}"/>`;
  const bean = (x, y, r = 1) => `<g transform="translate(${x} ${y}) rotate(-20) scale(${r})"><ellipse rx="15" ry="9.5" fill="${P.rust}"/><ellipse rx="15" ry="9.5" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.2"/><path d="M -9 0 Q 0 -4 9 0" stroke="${P.cream}" stroke-width="2" fill="none"/></g>`;
  if (stage === 'seed') return `${soil}${bean(50, 60, 1.4)}`;
  if (stage === 'root') return `${soil}${bean(48, 64, 1)}<path d="M 56 70 C 62 84 54 90 60 98 M 58 82 L 70 88" stroke="${P.cream}" stroke-width="3.6" fill="none" stroke-linecap="round"/><path d="M 56 70 C 62 84 54 90 60 98" stroke="${K}" stroke-width="1.2" fill="none" transform="${OFF}"/>`;
  if (stage === 'shoot') return `${soil}<path d="M 50 78 C 44 60 56 46 50 28" stroke="${P.olive}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M 50 78 C 44 60 56 46 50 28" stroke="${K}" stroke-width="1.4" fill="none" transform="${OFF}"/>${print('M 50 30 C 30 24 22 40 30 48 C 40 46 48 40 50 30 Z', 'oliveLt')}${print('M 50 30 C 70 22 80 38 70 48 C 60 46 52 40 50 30 Z', 'olive')}`;
  if (stage === 'flower') return `${soil}<path d="M 50 78 C 44 60 56 46 50 24" stroke="${P.olive}" stroke-width="6" fill="none" stroke-linecap="round"/>${print('M 50 62 C 32 58 24 70 32 76 C 42 74 48 68 50 62 Z', 'oliveLt')}${flower8(50, 24, 20, { ink: 'madder' })}`;
  return `${soil}<path d="M 30 78 C 34 60 44 40 52 24" stroke="${P.olive}" stroke-width="6" fill="none" stroke-linecap="round"/>${print('M 50 24 C 76 24 90 52 88 76 C 74 74 56 60 48 36 Z', 'olive', { hatch: 'M 56 34 C 72 44 80 60 82 70' })}${[[62, 44], [70, 56], [76, 66]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="4.4" fill="${P.cream}" stroke="${K}" stroke-width="1.4"/>`).join('')}`;
}

/* ------------------------------------------------------------------ tutorial items */
export function toolArt(name) {
  if (name === 'seed') return `<g transform="translate(50 52) rotate(-24)"><ellipse rx="26" ry="16" fill="${P.rust}"/><path d="M -16 0 Q 0 -8 16 0" stroke="${P.cream}" stroke-width="3" fill="none"/><ellipse rx="26" ry="16" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.6"/></g>`;
  if (name === 'soil') return `<path d="M 14 60 C 14 40 86 40 86 60 L 80 86 C 60 94 40 94 20 86 Z" fill="${P.soil}"/><path d="M 24 52 C 34 44 66 44 76 52" stroke="${P.rust}" stroke-width="3" fill="none"/><path d="M 14 60 C 14 40 86 40 86 60 L 80 86 C 60 94 40 94 20 86 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/><path d="M 70 40 L 90 10" stroke="${P.rust}" stroke-width="8" stroke-linecap="round"/><path d="M 70 40 L 90 10" stroke="${K}" stroke-width="1.6" transform="${OFF}"/>`;
  return `<path d="M 24 40 H 70 L 66 84 H 28 Z" fill="${P.indigo2}"/><path d="M 70 52 L 92 38 L 94 46 L 72 62" fill="${P.indigo2}"/><path d="M 24 46 C 10 46 10 28 22 28" stroke="${P.indigo2}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M 28 52 H 66" stroke="${P.indigoPale}" stroke-width="3"/><path d="M 24 40 H 70 L 66 84 H 28 Z M 70 52 L 92 38 L 94 46 L 72 62" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4" stroke-linejoin="round"/><circle cx="96" cy="34" r="0.1"/>`;
}

/* ------------------------------------------------------------------ bed pieces (100 x 100 per cell) */
const gutterArms = (sides) => {
  const mid = { 0: [50, 0], 1: [100, 50], 2: [50, 100], 3: [0, 50] };
  const d = sides.map((s) => `M 50 50 L ${mid[s][0]} ${mid[s][1]}`).join(' ');
  return `<path d="${d}" fill="none" stroke="${K}" stroke-width="35" stroke-linecap="butt" transform="${OFF}"/><circle cx="50" cy="50" r="17.5" fill="${K}" transform="${OFF}"/>`
    + `<path d="${d}" fill="none" stroke="#8A6424" stroke-width="31" stroke-linecap="butt"/><circle cx="50" cy="50" r="15.5" fill="#8A6424"/>`
    + `<path d="${d}" fill="none" stroke="${P.gold}" stroke-width="27" stroke-linecap="butt"/><circle cx="50" cy="50" r="13.5" fill="${P.gold}"/>`
    + `<path d="${d}" fill="none" stroke="${P.indigo}" stroke-width="15" stroke-linecap="butt"/><circle cx="50" cy="50" r="7.5" fill="${P.indigo}"/>`
    + `<path d="${d}" fill="none" stroke="${P.cream}" stroke-width="3" stroke-linecap="round" transform="translate(-9 -9)" opacity=".85"/>`
    + `<path d="${d}" fill="none" stroke="${P.indigoPale}" stroke-width="2" stroke-dasharray="3 9" stroke-linecap="round"/>`;
};
export function bedPiece(kind, o = '') {
  if (kind === 'mirror') {
    const rot = o === '\\' ? 45 : -45;
    return `<g><path d="M 38 84 H 62 M 50 84 V 70" stroke="${K}" stroke-width="6" stroke-linecap="round"/><g transform="rotate(${rot} 50 46)"><ellipse cx="50" cy="46" rx="28" ry="44" fill="${P.gold}"/><ellipse cx="50" cy="46" rx="21" ry="37" fill="${P.cream}"/><ellipse cx="50" cy="46" rx="21" ry="37" fill="${P.indigoPale}" opacity=".7"/><path d="M 38 28 L 44 14 M 35 42 L 46 20" stroke="${P.cream}" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="46" rx="28" ry="44" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.6"/></g></g>`;
  }
  if (kind === 'blind') {
    return `<g><rect x="14" y="14" width="72" height="68" fill="${P.indigo2}"/><path d="M 22 24 V 74 M 36 24 V 74 M 50 24 V 74 M 64 24 V 74 M 78 24 V 74" stroke="${P.indigo}" stroke-width="2"/>${print('M 8 10 H 92 V 24 H 8 Z', 'indigoDeep')}<path d="M 50 24 V 72" stroke="${P.madder}" stroke-width="3"/><circle cx="50" cy="76" r="6" fill="${P.madder}" stroke="${K}" stroke-width="1.6"/><rect x="14" y="14" width="72" height="68" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/></g>`;
  }
  if (kind === 'muslin') {
    let lace = ''; for (let x = 14; x <= 86; x += 12) lace += `<path d="M ${x} 78 q 6 12 12 0" fill="${P.cream}" stroke="${K}" stroke-width="1.6"/>`;
    return `<g><rect x="14" y="14" width="72" height="64" fill="${P.cream}" opacity=".92"/>${[[28, 34], [50, 28], [72, 36], [38, 54], [62, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.4" fill="${P.sage}"/>`).join('')}${lace}<rect x="10" y="10" width="80" height="8" fill="${P.rust}" stroke="${K}" stroke-width="2"/><rect x="14" y="14" width="72" height="64" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.2"/></g>`;
  }
  const sides = OPEN_SIDES[kind]?.[o];
  return sides ? `<g>${gutterArms(sides)}</g>` : '';
}

/* ------------------------------------------------------------------ visitors as medallions (p10) */
export function visitorArt(name, { feed = 0 } = {}) {
  const wing = (x, y, rot, s = 1) => `<ellipse cx="${x}" cy="${y}" rx="${16 * s}" ry="${9 * s}" transform="rotate(${rot} ${x} ${y})" fill="${P.cream}" opacity=".85" stroke="${K}" stroke-width="1.6"/>`;
  const tongue = (len) => `<path d="M 66 52 q ${len * 0.5} ${len * 0.1} ${len} ${len * 0.35}" stroke="${P.madderDk}" stroke-width="2.6" fill="none" stroke-linecap="round"/>`;
  if (name === 'hoverfly') return `<g><path d="M 34 44 C 20 20 44 14 56 38 Z" fill="${P.cream}" opacity=".7" stroke="${K}" stroke-width="1.4"/><path d="M 44 44 C 40 18 70 18 66 44 Z" fill="${P.cream}" opacity=".6" stroke="${K}" stroke-width="1.4"/><path d="M 22 58 C 22 48 70 48 74 56 C 70 66 24 68 22 58 Z" fill="${P.gold}"/><path d="M 32 50 V 66 M 44 49 V 67 M 56 50 V 66" stroke="${K}" stroke-width="3.4"/><circle cx="78" cy="55" r="9" fill="${P.madder}"/><circle cx="80" cy="53" r="3" fill="${P.cream}"/><path d="M 22 58 C 22 48 70 48 74 56 C 70 66 24 68 22 58 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2"/><path d="M 40 66 l -4 12 M 52 66 l 2 12" stroke="${K}" stroke-width="1.8"/>${tongue(feed || 6)}</g>`;
  if (name === 'bee') return `<g>${wing(40, 34, -30, 1.1)}${wing(56, 32, 20, 1.1)}<ellipse cx="46" cy="56" rx="28" ry="18" fill="${P.gold}"/><path d="M 34 40 V 72 M 46 38 V 74 M 58 40 V 72" stroke="${K}" stroke-width="6"/><circle cx="76" cy="54" r="11" fill="${P.ink}"/><circle cx="79" cy="51" r="2.4" fill="${P.cream}"/><path d="M 80 44 Q 86 38 90 40" stroke="${K}" stroke-width="2" fill="none"/><ellipse cx="46" cy="56" rx="28" ry="18" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/>${tongue(feed || 10)}</g>`;
  if (name === 'butterfly') return `<g><path d="M 50 50 C 28 18 8 30 16 56 C 20 70 40 66 50 54 Z" fill="${P.madder}"/><path d="M 50 50 C 72 18 92 30 84 56 C 80 70 60 66 50 54 Z" fill="${P.madder}"/><path d="M 50 54 C 34 62 26 84 40 86 C 48 84 50 70 50 56 Z M 50 54 C 66 62 74 84 60 86 C 52 84 50 70 50 56 Z" fill="${P.gold}"/><circle cx="28" cy="46" r="5" fill="${P.cream}"/><circle cx="72" cy="46" r="5" fill="${P.cream}"/><path d="M 50 40 V 80" stroke="${K}" stroke-width="5" stroke-linecap="round"/><path d="M 50 40 Q 44 28 40 26 M 50 40 Q 56 28 60 26" stroke="${K}" stroke-width="2" fill="none"/><path d="M 50 50 C 28 18 8 30 16 56 C 20 70 40 66 50 54 C 72 18 92 30 84 56" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.2"/>${feed ? `<path d="M 50 40 q 14 -4 ${feed} 6" stroke="${P.madderDk}" stroke-width="2.4" fill="none"/>` : ''}</g>`;
  return `<g><path d="M 50 54 C 22 26 4 44 12 60 C 20 70 44 64 50 56 Z M 50 54 C 78 26 96 44 88 60 C 80 70 56 64 50 56 Z" fill="${P.indigoPale}"/><path d="M 16 56 C 26 50 38 52 48 56 M 84 56 C 74 50 62 52 52 56" stroke="${P.indigo2}" stroke-width="3" fill="none"/><ellipse cx="50" cy="62" rx="9" ry="22" fill="${P.cream}"/><circle cx="50" cy="38" r="8" fill="${P.cream}"/><circle cx="53" cy="36" r="2.4" fill="${K}"/><path d="M 50 44 C 58 40 66 46 70 56 C 74 66 70 72 64 74" stroke="${P.madderDk}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M 50 54 C 22 26 4 44 12 60" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2"/></g>`;
}
export function medallion(name, extra = {}) {
  return `<svg viewBox="0 0 100 100" class="medal">${`<circle cx="50" cy="50" r="46" fill="${P.indigo2}"/><circle cx="50" cy="50" r="46" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.6"/><circle cx="50" cy="50" r="39" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 6" stroke-linecap="round"/>`}${visitorArt(name, extra)}</svg>`;
}

/** A seed packet: a cream envelope with a printed plant and a madder seal. */
export function packetArt(species, plantFn) {
  return `<g><path d="M 18 8 H 82 V 92 H 18 Z" fill="${P.cream}"/><path d="M 18 8 L 50 30 L 82 8" fill="none" stroke="${K}" stroke-width="2"/><g transform="translate(50 82) scale(.5)">${plantFn ? plantFn(species) : ''}</g><circle cx="50" cy="30" r="8" fill="${P.madder}" stroke="${K}" stroke-width="1.6"/><path d="M 18 8 H 82 V 92 H 18 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/></g>`;
}
export { acanthus, INK };

/** The four flowers of the Bee Terrace, a head in a 100 x 60 box (the tube is drawn by the board). */
export function flowerHead(species) {
  const k = P.ink;
  if (species === 'daisy') return `<g transform="translate(50 30)">${[...Array(12)].map((_, i) => `<ellipse cx="17" cy="0" rx="13" ry="4.6" transform="rotate(${i * 30})" fill="${P.cream}" stroke="${k}" stroke-width="1.6"/>`).join('')}<circle r="8" fill="${P.gold}" stroke="${k}" stroke-width="2"/></g>`;
  if (species === 'lavender') return `<g>${[24, 50, 76].map((x, i) => `<g transform="translate(${x} ${34 + (i === 1 ? -6 : 4)})">${[0, 1, 2, 3, 4].map((j) => `<ellipse cx="0" cy="${-j * 7 + 6}" rx="${6 + (j % 2)}" ry="4.4" fill="${P.indigoPale}" stroke="${k}" stroke-width="1.4"/>`).join('')}</g>`).join('')}</g>`;
  if (species === 'phlox') return `<g transform="translate(50 30)">${[...Array(5)].map((_, i) => `<ellipse cx="0" cy="-14" rx="11" ry="14" transform="rotate(${i * 72})" fill="${P.madder}" stroke="${k}" stroke-width="1.8"/>`).join('')}<circle r="5" fill="${P.cream}" stroke="${k}" stroke-width="1.4"/></g>`;
  return `<g><path d="M 28 16 C 40 4 62 4 72 20 C 66 26 56 28 50 34 C 40 28 32 24 28 16 Z" fill="${P.cream}" stroke="${k}" stroke-width="2"/><path d="M 30 44 C 40 56 64 56 74 40 C 66 36 58 34 50 34 C 42 38 34 40 30 44 Z" fill="${P.goldPale}" stroke="${k}" stroke-width="2"/><path d="M 50 34 C 60 30 80 20 90 12 M 50 34 C 62 36 78 44 88 50" stroke="${P.rust}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
}
