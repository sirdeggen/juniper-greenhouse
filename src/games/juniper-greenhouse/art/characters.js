// People and creatures, all printed the same way as the leaves: flat fills, a hatch ink, and a keyline
// printed a hair off register. One figure builder serves Audrey, Juniper, Grandmother Rue and the
// neighbours; they differ in hair, clothes and height. Everything faces the board (right) unless flipped.
import { P, OFF, f } from './paint.js';
import { CAST } from '../../../cast.js';

const KEY = P.ink;

/** A limb drawn as a thick round-capped stroke, with its keyline printed a hair off behind it. */
export function limb(d, w, color, key = KEY) {
  return `<path d="${d}" transform="${OFF}" fill="none" stroke="${key}" stroke-width="${w + 4}" stroke-linecap="round" stroke-linejoin="round"/>`
    + `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
}
function blob(d, fill, key = KEY, kw = 2.6) {
  return `<path d="${d}" fill="${fill}"/><path d="${d}" transform="${OFF}" fill="none" stroke="${key}" stroke-width="${kw}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
const hatch = (d, color, w = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
/**
 * A real child's hand, wrist at (x, y), fingers pointing along `ang` degrees (0 = right, 90 = down): a palm,
 * four fingers about 5 px wide with a keyline between them, and a thumb. point = the index finger out.
 */
export function hand(x, y, ang, skin, s = 1, point = false) {
  const stroke = (d, w, c = skin) => `<path d="${d}" transform="${OFF}" fill="none" stroke="${KEY}" stroke-width="${w + 3}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const fingers = point
    ? [['M 12 -7 C 17 -7 19 -6 19 -4', 5.2], ['M 13 -2 C 18 -2 20 -1 20 1', 5.2], ['M 13 3 C 18 3 20 4 19 6', 5.2], ['M 12 0 C 22 -3 30 -4 38 -5', 5.4]]
    : [['M 12 -7.5 C 18 -8 22 -7.5 25 -6', 5.2], ['M 13 -2.6 C 20 -3 25 -2.8 29 -2', 5.4], ['M 13 2.6 C 19 2.6 24 3 27 4', 5.3], ['M 12 7.4 C 17 8 20 9 22 11', 4.8]];
  const thumb = point ? 'M 4 8 C 8 11 11 11 13 9' : 'M 3 8 C 6 13 10 17 14 18';
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(${s})">${stroke(thumb, 6)}<path d="M -4 -9 C 4 -11 10 -10 14 -9 L 14 9 C 8 11 0 11 -4 9 Z" fill="${skin}"/><path d="M -4 -9 C 4 -11 10 -10 14 -9 M -4 9 C 0 11 8 11 14 9" transform="${OFF}" fill="none" stroke="${KEY}" stroke-width="2.2" stroke-linecap="round"/>${fingers.map(([d, w]) => stroke(d, w)).join('')}<path d="M 6 -3 C 8 0 8 3 6 5" fill="none" stroke="${P.madderDk}" stroke-width="1.2" opacity=".35" stroke-linecap="round"/></g>`;
}
/** The old name: a hand that points up and is turned by rot (kept for the opening pictures). */
export const mitten = (x, y, rot, skin, s = 1, finger = false) => hand(x, y, rot - 90, skin, s, finger);
const endAngle = (d) => { const n = d.match(/-?\d+(\.\d+)?/g).map(Number); const L = n.length; return (Math.atan2(n[L - 1] - n[L - 3], n[L - 2] - n[L - 4]) * 180) / Math.PI; };

/* ------------------------------------------------------------------ hair */
const HAIR_BACK = {
  ponytail: (c, d) => `<g class="tail">${blob('M 60 44 C 6 30 -10 100 26 156 C 20 122 40 90 68 78 Z', c)}${hatch('M 40 58 C 22 78 20 108 28 134 M 28 68 C 12 90 12 114 22 132 M 48 52 C 30 60 20 76 18 92', d)}${hatch('M 44 50 C 26 56 16 72 14 86', P.goldPale, 2.4)}<g transform="translate(58 52) rotate(-24)">${blob('M 0 0 C -16 -12 -18 8 -2 6 Z M 0 0 C 14 -12 18 8 2 6 Z', P.madder, KEY, 2.2)}<circle r="4.6" fill="${P.madderDk}" stroke="${KEY}" stroke-width="1.6"/></g></g>`,
  long: (c, d) => blob('M 54 70 C 36 130 42 190 60 214 L 84 200 L 116 200 L 140 214 C 158 190 164 130 146 70 Z', c) + hatch('M 52 110 C 46 150 50 184 62 204 M 148 110 C 154 150 150 184 138 204', d),
  bun: (c, d) => blob('M 76 24 C 70 4 100 -6 120 6 C 138 18 124 36 108 36 Z', c) + hatch('M 88 14 C 98 8 112 12 118 20', d),
  short: () => '', swept: () => '', curly: (c) => `<g>${[[48, 70], [40, 94], [46, 118], [152, 70], [160, 94], [154, 118]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="18" fill="${c}"/><circle cx="${x}" cy="${y}" r="18" transform="${OFF}" fill="none" stroke="${KEY}" stroke-width="2.4"/>`).join('')}</g>`,
};
const HAIR_FRONT = {
  ponytail: (c, d) => blob('M 52 94 C 40 30 92 12 134 24 C 162 34 164 72 150 98 C 150 86 146 76 138 68 C 130 60 118 52 106 42 C 96 52 80 62 66 72 C 60 80 56 88 52 94 Z', c)
    + hatch('M 106 42 C 118 30 134 30 146 40 M 104 44 C 90 28 70 34 60 50 M 110 48 C 126 44 142 54 147 74 M 100 49 C 84 52 70 66 60 84 M 90 24 C 100 20 116 20 126 26', d, 2.2)
    + hatch('M 116 34 C 126 30 136 32 142 38 M 78 36 C 70 38 64 44 62 52', P.goldPale, 2.4),
  long: (c, d) => blob('M 52 90 C 44 26 92 16 132 28 C 160 40 158 66 150 92 C 146 66 126 50 98 50 C 78 52 62 66 52 90 Z', c) + hatch('M 66 40 C 84 32 108 32 128 40 M 58 62 C 78 46 108 44 144 58', d),
  bun: (c, d) => blob('M 54 88 C 48 30 90 22 128 30 C 154 40 158 66 150 90 C 142 64 124 54 100 54 C 80 54 64 66 54 88 Z', c) + hatch('M 68 44 C 86 36 108 36 126 42', d),
  short: (c, d) => blob('M 54 80 C 46 26 90 20 128 28 C 156 38 158 62 150 82 C 142 62 124 54 104 56 C 84 56 66 62 54 80 Z', c) + hatch('M 64 44 C 84 34 108 34 130 42 M 70 58 C 90 48 114 48 140 58', d),
  swept: (c, d) => blob('M 54 86 C 46 28 94 18 134 30 C 160 40 160 62 148 78 C 146 62 132 50 108 52 C 92 52 76 62 54 86 Z', c) + hatch('M 62 50 C 90 34 120 34 142 46 M 66 66 C 96 48 122 50 144 62', d),
  curly: (c) => `<g>${[[62, 48], [84, 36], [108, 34], [130, 40], [148, 56], [56, 66], [152, 74]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}"/><circle cx="${x}" cy="${y}" r="17" transform="${OFF}" fill="none" stroke="${KEY}" stroke-width="2.4"/>`).join('')}</g>`,
};
const darker = (hex) => { const n = parseInt(hex.slice(1), 16); const k = (v) => Math.max(0, Math.round(v * 0.72)); return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => k(v).toString(16).padStart(2, '0')).join('')}`; };

/** What she holds: a stick (Rue), a watering can, a trowel, the mended diary. Drawn over the hands. */
function propArt(prop, state, a) {
  if (!prop) return '';
  const [hx, hy] = (state === 'carry' || state === 'hold') ? a.lh : a.rh;
  if (prop === 'stick') return `<g transform="translate(${f(a.rh[0] + 8)} ${f(a.rh[1])})"><path d="M 0 -6 V 96" stroke="${KEY}" stroke-width="9" stroke-linecap="round" transform="${OFF}"/><path d="M 0 -6 V 96" stroke="${P.rust}" stroke-width="6" stroke-linecap="round"/><path d="M -7 -8 C -7 -18 8 -18 8 -8" fill="none" stroke="${P.rust}" stroke-width="6" stroke-linecap="round"/></g>${mitten(a.rh[0] + 6, a.rh[1] - 2, 0, P.skin)}`;
  if (prop === 'can') return `<g transform="translate(${f(hx + 6)} ${f(hy + 6)})"><path d="M -4 -22 C 10 -34 22 -24 20 -10" fill="none" stroke="${KEY}" stroke-width="5"/><path d="M -2 -6 H 26 L 30 30 H -4 Z" fill="${P.indigoPale}"/><path d="M 26 4 L 52 -12 L 54 -4 L 28 14" fill="${P.indigoPale}"/><path d="M -2 -6 H 26 L 30 30 H -4 Z M 26 4 L 52 -12 L 54 -4 L 28 14" transform="${OFF}" fill="none" stroke="${KEY}" stroke-width="2.4" stroke-linejoin="round"/><path d="M 2 8 H 24" stroke="${P.cream}" stroke-width="2.4"/><path d="M 56 -2 q 4 8 0 14 M 62 2 q 3 8 0 12" stroke="${P.indigoPale}" stroke-width="2.4" fill="none" stroke-linecap="round"/></g>`;
  if (prop === 'trowel') return `<g transform="translate(${f(hx + 4)} ${f(hy - 4)}) rotate(24)"><path d="M 0 -4 V 14" stroke="${P.rust}" stroke-width="9" stroke-linecap="round"/><path d="M -7 14 L 7 14 L 0 50 Z" fill="${P.sage}" stroke="${KEY}" stroke-width="2.2" stroke-linejoin="round"/></g>`;
  if (prop === 'book') return `<g transform="translate(${f(hx)} ${f(hy - 2)}) rotate(-6)"><path d="M -26 -18 H 26 V 22 H -26 Z" fill="${P.madderDk}" stroke="${KEY}" stroke-width="2.6"/><path d="M -22 -14 H 22 V 18 H -22 Z" fill="none" stroke="${P.gold}" stroke-width="2.4" stroke-dasharray="1.5 6" stroke-linecap="round"/><circle r="6" cy="2" fill="${P.gold}" stroke="${KEY}" stroke-width="1.6"/><path d="M 26 -6 h 6 v 14 h -6" fill="${P.gold}" stroke="${KEY}" stroke-width="1.6"/></g>${mitten(hx - 22, hy + 14, 20, P.skin)}${mitten(hx + 22, hy + 14, -20, P.skin)}`;
  return '';
}

/* ------------------------------------------------------------------ the figure */
/**
 * opts: hair (hex), style, hat (none|straw|cap), top (smock|dungarees|shirt|dress), colors {main, apron, trim},
 * state (idle|glad|thinking|reach|carry|pour|wave|kneel), look (-1,0,1), aged (silver, a stoop), scale.
 */
export function figure(o = {}) {
  const { hair = P.hair, style = 'ponytail', hat = 'none', top = 'smock', colors = {}, state = 'idle', look = 1, aged = false, skin = P.skin } = o;
  const main = colors.main || P.madder; const apron = colors.apron || P.olive; const trim = colors.trim || P.cream; const boots = colors.boots || P.indigo;
  const hd = darker(hair);
  const tilt = state === 'thinking' ? 8 : state === 'point' ? -4 : state === 'idle' ? 3 : state === 'hold' ? -7 : state === 'reach' ? -3 : 0;
  const lean = { idle: 1.6, hold: -2.4, thinking: 2.4, reach: -3, point: -1.6, wave: 1, carry: -1.5 }[state] || 0;
  const ex = look * 5;

  // arms: [shoulder] -> hand, per state
  const arms = {
    idle: { l: 'M 72 142 C 58 168 52 192 56 212', r: 'M 128 142 C 142 168 148 192 144 210', lh: [56, 218, 14], rh: [145, 216, -14] },
    point: { l: 'M 72 142 C 62 168 62 194 68 214', r: 'M 128 142 C 150 134 172 126 192 112', lh: [68, 224, 6], rh: [198, 106, -62], finger: true },
    hold: { l: 'M 72 142 C 62 168 70 196 94 210', r: 'M 128 142 C 150 160 150 184 128 198', lh: [98, 214, 0], rh: [128, 204, -10] },
    glad: { l: 'M 72 140 C 46 126 34 96 40 64', r: 'M 128 140 C 154 126 166 96 160 64', lh: [40, 54, -10], rh: [160, 54, 10] },
    thinking: { l: 'M 72 142 C 62 170 66 196 82 208', r: 'M 128 144 C 156 164 162 146 150 134', lh: [84, 214, 20], rh: [150, 134, -150] },
    reach: { l: 'M 72 142 C 62 168 62 194 68 214', r: 'M 128 142 C 156 150 176 158 194 168', lh: [68, 224, 6], rh: [198, 170, -80] },
    carry: { l: 'M 72 142 C 60 174 76 198 104 206', r: 'M 128 142 C 142 174 126 198 100 206', lh: [106, 208, 0], rh: [98, 208, 0] },
    pour: { l: 'M 72 142 C 62 172 86 196 120 190', r: 'M 128 142 C 154 150 170 168 176 190', lh: [122, 192, -90], rh: [176, 196, -20] },
    wave: { l: 'M 72 142 C 62 168 62 194 68 214', r: 'M 128 140 C 160 128 172 98 164 70', lh: [68, 224, 6], rh: [164, 60, 14] },
    kneel: { l: 'M 72 148 C 70 184 96 208 126 226', r: 'M 128 148 C 142 184 140 208 148 232', lh: [128, 232, 0], rh: [150, 238, 0] },
  };
  const a = arms[state] || arms.idle;
  const arm = (d) => limb(d, 17, skin)
    + `<path d="${d}" transform="${OFF}" pathLength="100" fill="none" stroke="${KEY}" stroke-width="28" stroke-dasharray="36 100" stroke-linecap="round"/>`
    + `<path d="${d}" pathLength="100" fill="none" stroke="${main}" stroke-width="24" stroke-dasharray="36 100" stroke-linecap="round"/>`;

  let bodyShape = '';
  // a block-printed sprig, repeated in staggered rows over the skirt
  const sprig = (x, y, c, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M 0 5 V -5 M 0 1 C -5 0 -6 -3 -5 -5 C -2 -4 0 -2 0 1 M 0 -1 C 5 -2 6 -5 5 -7 C 2 -6 0 -4 0 -1" fill="none" stroke="${c}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/><circle cy="-7" r="1.8" fill="${c}"/></g>`;
  const sprigs = (c) => { let o = ''; for (let row = 0; row < 6; row++) { const y = 150 + row * 17; for (let col = -3; col <= 3; col++) { const x = 100 + col * 22 + (row % 2 ? 11 : 0); if (Math.abs(x - 100) < 20 + (y - 130) * 0.27) o += sprig(x, y, c, (col + row) % 2 ? -8 : 8); } } return o; };
  if (top === 'smock' || top === 'dress') {
    const hem = top === 'dress' ? 262 : 240;
    bodyShape += blob(`M 70 130 C 84 124 116 124 130 130 L 160 ${hem} C 120 ${hem + 10} 80 ${hem + 10} 40 ${hem} Z`, main);
    if (top === 'smock') {
      bodyShape += sprigs(P.gold);
      bodyShape += `<path d="M 44 232 C 80 244 120 244 156 232" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="1.5 6" stroke-linecap="round"/>`;
      // the pinafore: olive, edged in madder and gold, with a bib and a pocket
      bodyShape += blob('M 86 134 L 114 134 L 117 160 L 128 240 C 110 246 90 246 72 240 L 83 160 Z', apron, KEY, 2.2);
      bodyShape += `<path d="M 83 160 L 72 240 M 117 160 L 128 240" fill="none" stroke="${P.madderDk}" stroke-width="3.4" stroke-linecap="round"/><path d="M 83 160 L 72 240 M 117 160 L 128 240" fill="none" stroke="${P.goldPale}" stroke-width="1.6" stroke-dasharray="1.5 5" stroke-linecap="round"/>`;
      bodyShape += `<path d="M 87 190 H 113 V 214 H 87 Z" fill="${P.oliveDk}" opacity=".55"/>${sprig(100, 203, P.goldPale)}<path d="M 87 190 H 113 V 214 H 87 Z" fill="none" stroke="${P.goldPale}" stroke-width="1.4" stroke-dasharray="2 4"/>`;
      bodyShape += `<g fill="${P.gold}"><circle cx="92" cy="174" r="2.2"/><circle cx="108" cy="174" r="2.2"/></g>`;
      bodyShape += `<path d="M 74 241 C 90 249 110 249 126 241" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 7" stroke-linecap="round"/><path d="M 86 136 C 90 126 94 126 96 134 M 114 136 C 110 126 106 126 104 134" fill="none" stroke="${P.madderDk}" stroke-width="3" stroke-linecap="round"/>`;
    } else bodyShape += hatch('M 74 160 C 70 200 62 230 52 254 M 126 160 C 130 200 138 230 148 254', P.madderDk, 2);
  } else if (top === 'dungarees') {
    bodyShape += blob('M 72 128 L 128 128 L 136 286 L 98 286 L 100 214 L 102 286 L 64 286 Z', colors.main || P.indigo2);
    bodyShape += blob('M 74 150 L 126 150 L 128 176 L 72 176 Z', colors.apron || P.indigo2, KEY, 2);
    bodyShape += `<path d="M 64 276 H 98 M 102 276 H 136" stroke="${P.indigoPale}" stroke-width="5" opacity=".7"/><circle cx="80" cy="134" r="4" fill="${P.gold}"/><circle cx="120" cy="134" r="4" fill="${P.gold}"/>`;
  } else {
    bodyShape += blob('M 70 128 L 130 128 L 138 214 L 62 214 Z', main);
    bodyShape += blob('M 70 214 L 130 214 L 128 290 L 72 290 Z', colors.apron || P.indigo2, KEY, 2.4);
  }
  const leg = colors.leggings || P.indigo2;
  const legs = (top === 'dress' || top === 'dungarees') ? '' : `${limb('M 86 238 L 86 296', 19, top === 'smock' ? leg : skin)}${limb('M 114 238 L 114 296', 19, top === 'smock' ? leg : skin)}${top === 'smock' ? '' : `<path d="M 77 280 H 95 M 105 280 H 123" stroke="${P.cream}" stroke-width="7" stroke-linecap="round"/>`}`;
  const shoe = (x, toe) => `${blob(`M ${x} 296 C ${x} 287 ${x + 30} 287 ${x + 31} 296 L ${x + 38 + toe} 313 L ${x - 4} 313 Z`, boots)}<rect x="${x - 4}" y="305" width="10" height="9" fill="${P.ink}" opacity=".6"/><path d="M ${x - 2} 313 H ${x + 36 + toe}" stroke="${P.ink}" stroke-width="3.4" stroke-linecap="round"/><path d="M ${x + 6} 294 L ${x + 24} 300" stroke="${P.cream}" stroke-width="2.4" stroke-linecap="round" opacity=".8"/>`;
  const shoes = `${shoe(70, 0)}${shoe(100, 4)}`;
  const gown = top === 'dress' ? shoes : `${legs}${shoes}`;

  // neck + collar
  const neck = blob('M 90 116 L 110 116 L 112 134 L 88 134 Z', skin, KEY, 2.2) + `<path d="M 80 130 Q 100 148 120 130 Q 100 138 80 130" fill="${trim}" stroke="${KEY}" stroke-width="2" stroke-linejoin="round"/>`;

  // head
  const eyes = `<ellipse cx="${84 + ex}" cy="83" rx="6" ry="7.2" fill="${KEY}"/><ellipse cx="${116 + ex}" cy="83" rx="6" ry="7.2" fill="${KEY}"/><circle cx="${86 + ex}" cy="80.4" r="2.2" fill="${P.cream}"/><circle cx="${118 + ex}" cy="80.4" r="2.2" fill="${P.cream}"/><circle cx="${82.4 + ex}" cy="86" r="1" fill="${P.cream}"/><circle cx="${114.4 + ex}" cy="86" r="1" fill="${P.cream}"/>`;
  const brows = `<path d="M ${76 + ex} 70 q 8 -5 16 0 M ${108 + ex} 70 q 8 -5 16 0" fill="none" stroke="${hd}" stroke-width="2.4" stroke-linecap="round"/>`;
  const cheeks = `<ellipse cx="${68 + ex * 0.5}" cy="99" rx="12" ry="8" fill="${P.madder}" opacity=".14"/><ellipse cx="${132 + ex * 0.5}" cy="99" rx="12" ry="8" fill="${P.madder}" opacity=".14"/><ellipse cx="${68 + ex * 0.5}" cy="99" rx="7" ry="4.6" fill="${P.madder}" opacity=".16"/><ellipse cx="${132 + ex * 0.5}" cy="99" rx="7" ry="4.6" fill="${P.madder}" opacity=".16"/><g fill="${P.madderDk}" opacity=".3"><circle cx="${72 + ex * 0.5}" cy="96" r="1"/><circle cx="${77 + ex * 0.5}" cy="98" r="1"/><circle cx="${128 + ex * 0.5}" cy="98" r="1"/><circle cx="${123 + ex * 0.5}" cy="96" r="1"/></g>`;
  const mouth = state === 'glad' || state === 'wave'
    ? `<path d="M ${91 + ex} 101 Q ${100 + ex} 113 ${109 + ex} 101 Z" fill="${P.madderDk}" stroke="${KEY}" stroke-width="1.6" stroke-linejoin="round"/><path d="M ${95 + ex} 107 Q ${100 + ex} 110 ${105 + ex} 107" fill="none" stroke="${P.madder}" stroke-width="2.4" stroke-linecap="round"/>`
    : `<path d="M ${92 + ex} 102 Q ${100 + ex} ${state === 'thinking' ? 102 : 107} ${108 + ex} 102" fill="none" stroke="${P.madderDk}" stroke-width="2.6" stroke-linecap="round"/>`;
  const nose = `<path d="M ${100 + ex} 90 q 3 5 -1 7" fill="none" stroke="${P.madderDk}" stroke-width="2" opacity=".5" stroke-linecap="round"/>`;
  const lines = aged ? `<path d="M 70 76 q 4 3 8 0 M 122 76 q 4 3 8 0" stroke="${P.madderDk}" stroke-width="1.6" fill="none" opacity=".5"/>` : '';
  const face = blob('M 49 80 C 48 38 152 38 151 80 C 153 116 128 130 100 130 C 72 130 47 116 49 80 Z', skin);
  const ears = `<circle cx="48.5" cy="88" r="7.5" fill="${skin}"/><circle cx="151.5" cy="88" r="7.5" fill="${skin}"/>`;
  const hairBack = (HAIR_BACK[style] || HAIR_BACK.short)(hair, hd);
  const hairFront = (HAIR_FRONT[style] || HAIR_FRONT.short)(hair, hd);
  let hatArt = '';
  if (hat === 'straw') hatArt = `${blob('M 14 58 C 40 40 160 40 186 58 C 160 70 40 70 14 58 Z', P.goldPale)}${blob('M 56 56 C 54 14 146 14 144 56 C 120 62 80 62 56 56 Z', P.gold)}<path d="M 58 50 C 84 56 116 56 142 50" stroke="${P.indigo}" stroke-width="6" fill="none"/>${hatch('M 30 58 C 60 64 140 64 170 58 M 70 28 C 90 22 110 22 130 28', P.gold, 1.8)}`;
  if (hat === 'cap') hatArt = `${blob('M 52 58 C 50 14 150 14 148 58 C 126 50 74 50 52 58 Z', P.madder)}${blob('M 48 58 C 80 70 130 70 160 56 C 140 50 70 48 48 58 Z', P.madderDk, KEY, 2)}<circle cx="100" cy="18" r="6" fill="${P.gold}"/>`;
  const head = `<g class="head" style="transform-origin:100px 130px;transform:rotate(${tilt}deg)">${hairBack}${ears}${face}${cheeks}${eyes}${brows}${nose}${mouth}${lines}${hairFront}${hatArt}</g>`;

  const stoop = aged ? ' rotate(3 100 250)' : '';
  return `<g class="fig fig-${state}" transform="${stoop.trim()}">
<ellipse cx="100" cy="313" rx="64" ry="8" fill="${KEY}" opacity=".18"/>
<g transform="rotate(${lean} 100 312)">
${gown}${bodyShape}
${arm(a.l)}
${neck}
${head}
${arm(a.r)}
${hand(a.lh[0], a.lh[1], endAngle(a.l), skin, 1)}${hand(a.rh[0], a.rh[1], endAngle(a.r), skin, 1, !!a.finger)}${propArt(o.prop, state, a)}
</g></g>`;
}

/** The sleeves and hands overpaint the arm strokes; the arm skin is painted just beyond the sleeve. */
export const PEOPLE = {
  audrey: (state = 'idle', look = 1, prop = null) => figure({ hair: CAST.audrey.hair, style: 'ponytail', top: 'smock', state, look, prop }),
  juniper: (state = 'idle', look = -1, prop = null) => figure({ hair: '#2B1E1A', style: 'curly', hat: 'cap', top: 'dungarees', colors: { main: P.indigo2, apron: P.indigo2 }, state, look, prop }),
  rue: (state = 'idle', look = -1, prop = 'stick') => figure({ hair: '#D9D5CC', style: 'bun', hat: 'straw', top: 'dress', colors: { main: P.indigo2, trim: P.cream }, state, look, aged: true, prop }),
};
const NEIGHBOUR_CLOTHES = {
  mia: { top: 'smock', colors: { main: P.olive, apron: P.cream } },
  hugh: { top: 'shirt', colors: { main: P.madder, apron: P.indigo2 } },
  olivia: { top: 'smock', colors: { main: P.gold, apron: P.indigo2 } },
  luke: { top: 'shirt', colors: { main: P.olive, apron: P.indigo } },
  bella: { top: 'dungarees', colors: { main: P.madder, apron: P.madder } },
  tristan: { top: 'shirt', colors: { main: P.indigo2, apron: P.rust } },
  mommy: { top: 'dress', colors: { main: P.madderDk, trim: P.cream } },
  daddy: { top: 'shirt', colors: { main: P.oliveDk, apron: P.indigo } },
};
export function neighbour(id, state = 'idle', look = -1, prop = null) {
  const c = CAST[id]; const k = NEIGHBOUR_CLOTHES[id];
  return figure({ hair: c.hair, style: c.style === 'bun' ? 'bun' : c.style, top: k.top, colors: k.colors, state, look, prop });
}
export const person = (id, state, look, prop) => (PEOPLE[id] ? PEOPLE[id](state, look, prop) : neighbour(id, state, look));

/** Wrap a figure in its own svg box (200 x 320). */
export const figureSvg = (inner, cls = '') => `<svg class="char ${cls}" viewBox="-30 -10 260 330" overflow="visible" aria-hidden="true">${inner}</svg>`;

/* ------------------------------------------------------------------ Sorrel */
/** The tortoise, side view, facing right. states: idle glad thinking asleep point. aim = degrees for point. */
export function sorrel(state = 'idle', aim = 0) {
  const sh = P.olive;
  const neckLen = state === 'glad' ? 40 : state === 'asleep' ? 0 : 26;
  const headY = state === 'glad' ? -34 : state === 'point' ? -aim * 0.3 : 0;
  const tilt = state === 'thinking' ? -14 : 0;
  const scutes = [[0, -30, 0], [-44, -16, -15], [44, -16, 15], [-26, 10, -8], [26, 10, 8], [0, 4, 0]]
    .map(([x, y, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">${blob('M -17 -12 L 0 -20 L 17 -12 L 17 8 L 0 16 L -17 8 Z', P.gold, KEY, 2)}<path d="M -9 -8 L 0 -13 L 9 -8 L 9 4 L 0 9 L -9 4 Z" fill="${P.madder}"/></g>`).join('');
  const head = state === 'asleep'
    ? blob('M 70 20 C 78 8 94 10 96 22 C 90 30 76 32 70 20 Z', P.oliveLt)
    : `<g style="transform-origin:62px 14px;transform:rotate(${tilt + (state === 'point' ? -aim * 0.2 : 0)}deg) scale(1.18)" class="shead">
${blob(`M 56 18 C 70 ${12 + headY * 0.2} 90 ${6 + headY} ${94 + neckLen} ${-2 + headY} C ${112 + neckLen} ${-4 + headY} ${118 + neckLen} ${12 + headY} ${108 + neckLen} ${20 + headY} C ${96 + neckLen} ${28 + headY} 76 36 62 38 Z`, P.oliveLt)}
<circle cx="${102 + neckLen}" cy="${6 + headY}" r="4.4" fill="${KEY}"/><circle cx="${103.4 + neckLen}" cy="${4.8 + headY}" r="1.4" fill="${P.cream}"/>
<path d="M ${104 + neckLen} ${18 + headY} Q ${111 + neckLen} ${22 + headY} ${116 + neckLen} ${14 + headY}" fill="none" stroke="${P.madderDk}" stroke-width="2.4" stroke-linecap="round"/>
<path d="M ${88 + neckLen} ${-2 + headY} q 8 -6 14 -2" fill="none" stroke="${P.oliveDk}" stroke-width="2" stroke-linecap="round"/>
<ellipse cx="${92 + neckLen}" cy="${16 + headY}" rx="7" ry="4" fill="${P.madder}" opacity=".3"/></g>`;
  return `<g class="sor sor-${state}">
<ellipse cx="0" cy="62" rx="88" ry="9" fill="${KEY}" opacity=".18"/>
${blob('M -78 28 L -96 36 L -76 40 Z', P.oliveLt)}
${blob('M -56 36 C -56 56 -48 62 -38 62 L -22 62 C -20 50 -22 40 -26 36 Z', P.oliveLt)}${blob('M 28 36 C 28 56 36 62 46 62 L 62 62 C 64 50 62 40 58 36 Z', P.oliveLt)}
${head}
${blob('M -92 36 C -96 -56 92 -56 90 36 C 70 46 -70 46 -92 36 Z', sh)}
<g transform="translate(0 6) scale(.9)">${scutes}</g>
${blob('M -96 34 C -50 52 60 52 94 34 L 90 44 C 50 62 -56 62 -94 44 Z', P.cream, KEY, 2.4)}
${hatchShell()}
${blob('M -40 40 C -40 62 -30 66 -18 66 L -2 66 C 0 52 -2 44 -6 40 Z', P.olive)}${blob('M 40 40 C 40 62 50 66 60 66 L 76 66 C 78 52 76 44 72 40 Z', P.olive)}
</g>`;
}
function hatchShell() { return `<path d="M -80 20 C -70 -22 -30 -42 0 -44 M 82 20 C 72 -22 34 -42 4 -44" fill="none" stroke="${P.oliveLt}" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>`; }
export const sorrelSvg = (state = 'idle', aim = 0) => `<svg class="char sorrel" viewBox="-110 -60 260 140" overflow="visible" aria-hidden="true">${sorrel(state, aim)}</svg>`;
