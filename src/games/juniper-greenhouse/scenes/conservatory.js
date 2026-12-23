// The Conservatory: the thing she builds. Five bays, each asleep (bramble over clouded glass, grey pots)
// until the puzzles of its chapter wake it one third at a time. A bay draws its own plants, its own
// animal and its own hour. bayArt(ch, state, rect) -> svg group; the rest scene lays the bays out.
import { P, OFF, f, skyBands, rng } from '../art/paint.js';
import { acanthus, acanthusSpray, flower8, bird } from '../art/motifs.js';
import { potted } from '../art/plants.js';

const K = P.ink; const I = P.iron;
export const BAY_PLANTS = {
  1: ['bean', 'sweetpea', 'tomato', 'lettuce'], 2: ['sunflower', 'fern', 'cactus', 'marigold'], 3: ['fern', 'iris', 'bean', 'mint'],
  4: ['daisy', 'lavender', 'phlox', 'honeysuckle'], 5: ['dandelion', 'sunflower', 'hollyhock', 'foxglove'],
};
export const BAY_NAMES = { 1: 'The Potting Bay', 2: 'The Sun Room', 3: 'The Rain Court', 4: 'The Bee Terrace', 5: 'The Moon Hall' };
const SKY_OF = { 1: 'dawn', 2: 'noon', 3: 'storm', 4: 'gold', 5: 'night' };

/**
 * A potted plant, with what she chose written on it: the bean grown quick (tall, staked and tied) or slow (short
 * and thick), the tonic bottle full or spent, the lettuce shared (a bitten leaf and a new one) or left for seed.
 */
function choiceMark(species, ch, { lettuce = null, tonic = null, staked = false } = {}) {
  if (species === 'lettuce' && ch === 1 && lettuce === 'seed') {
    const packet = `<g transform="translate(34 12) rotate(8)"><path d="M -11 -26 h 22 v 34 h -22 Z" fill="${P.cream}" stroke="${K}" stroke-width="2.2"/><path d="M -11 -26 l 11 8 l 11 -8" fill="${P.sage}" stroke="${K}" stroke-width="1.6"/><path d="M 0 -10 q -8 -2 -6 -10 q 8 0 6 10 M 0 -10 q 8 -2 6 -10 q -8 0 -6 10" fill="${P.madder}"/><path d="M -6 0 h 12" stroke="${P.oliveDk}" stroke-width="2"/></g>`;
    const stalk = `<path d="M 0 -10 C 4 -40 -4 -70 0 -104" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round" transform="${OFF}"/><path d="M 0 -10 C 4 -40 -4 -70 0 -104" stroke="${P.oliveDk}" stroke-width="3.4" fill="none" stroke-linecap="round"/>${flower8(0, -108, 11, { ink: 'gold', heart: 'cream' })}${flower8(-12, -86, 7, { ink: 'gold', heart: 'cream' })}`;
    return `<g>${potted('lettuce', { stage: 3 }, 54)}${stalk}${packet}</g>`;
  }
  if (species === 'lettuce' && ch === 1 && lettuce === 'share') {
    const bite = `<g transform="translate(36 22) rotate(-14)"><path d="M 0 0 C 6 -14 22 -16 30 -6 C 22 -3 26 1 30 6 C 22 12 6 10 0 0 Z" fill="${P.oliveLt}" stroke="${K}" stroke-width="2"/><path d="M 4 0 H 24" stroke="${P.olive}" stroke-width="1.6"/></g>`;
    return `<g>${potted('lettuce', { stage: 4 }, 54)}${bite}</g>`;
  }
  if (species === 'bean' && tonic) {
    const bottle = (full) => `<g transform="translate(${full ? 40 : 46} ${full ? 30 : 36}) rotate(${full ? 0 : 76})"><path d="M -7 0 V -20 h 5 V -28 h 4 h 5 V -20 h 5 V 0 Z" fill="${P.sage}" stroke="${K}" stroke-width="2"/>${full ? `<path d="M -7 -8 H 7 V 0 H -7 Z" fill="${P.gold}"/>` : ''}</g>`;
    if (tonic === 'wait') return `<g><g transform="scale(1.12 .78)">${potted('bean', { stage: 4 }, 54)}</g>${bottle(true)}</g>`;
    const tie = staked ? `<path d="M 4 -52 q 6 -4 12 0 M 4 -52 q 6 5 12 0" stroke="${P.cream}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M 4 -80 q 6 -4 12 0 M 4 -80 q 6 5 12 0" stroke="${P.cream}" stroke-width="2.4" fill="none" stroke-linecap="round"/>` : '';
    return `<g><g transform="scale(1 1.14)">${potted('bean', { stage: 4, posture: staked ? 'happy' : 'droop' }, 54)}${tie}</g>${bottle(false)}</g>`;
  }
  return potted(species, { stage: 4 }, 54);
}

/** The state of a bay: how many of its three puzzles are mended. */
export function bayState(done, ch) {
  const ids = [['p01', 'p02', 'p03'], ['p04', 'p05', 'p06'], ['p07', 'p08', 'p09'], ['p10', 'p11', 'p12'], ['p13', 'p14', 'p15']][ch - 1];
  return ids.filter((id) => done[id]).length;
}

/**
 * One bay in the box x,y,w,h. state 0..3. opts: sky (override for dusk), tapIds (adds data-plant hit areas), lettuce, tonic.
 * Returns { svg, plants: [{ species, x, y, w, h }] } with plant boxes in the same coordinates.
 */
export function bayArt(ch, state, { x, y, w, h }, { sky = null, extra = {}, id = `b${ch}`, marks = {} } = {}) {
  const rnd = rng(ch * 17 + 3);
  const awake = state / 3;
  const roofH = h * (ch === 5 ? 0.5 : 0.3); const bodyY = y + roofH; const bodyH = h - roofH;
  const glass = `M ${f(x)} ${f(y + h)} V ${f(bodyY)} ${ch === 5 ? `C ${f(x)} ${f(y + roofH * 0.2)} ${f(x + w * 0.2)} ${f(y - 4)} ${f(x + w / 2)} ${f(y - 4)} C ${f(x + w * 0.8)} ${f(y - 4)} ${f(x + w)} ${f(y + roofH * 0.2)} ${f(x + w)} ${f(bodyY)}` : `L ${f(x + w / 2)} ${f(y)} L ${f(x + w)} ${f(bodyY)}`} V ${f(y + h)} Z`;
  let s = `<clipPath id="${id}c"><path d="${glass}"/></clipPath><g clip-path="url(#${id}c)">${skyBands(sky || SKY_OF[ch], x, y, w, h)}`;
  // distant garden
  s += `<path d="M ${f(x)} ${f(y + h * 0.7)} C ${f(x + w * 0.3)} ${f(y + h * 0.58)} ${f(x + w * 0.6)} ${f(y + h * 0.74)} ${f(x + w)} ${f(y + h * 0.62)} V ${f(y + h)} H ${f(x)} Z" fill="${K}" opacity=".16"/>`;
  if (ch === 5) s += `<circle cx="${f(x + w * 0.7)}" cy="${f(y + h * 0.3)}" r="${f(Math.min(w, h) * 0.09)}" fill="${P.cream}"/>`;
  if (ch === 3) s += [...Array(10)].map(() => `<path d="M ${f(x + rnd() * w)} ${f(y + rnd() * h)} l -4 14" stroke="${P.indigoPale}" stroke-width="2" opacity=".5" stroke-linecap="round"/>`).join('');
  s += `</g>`;
  // plants on the bench, one more with every page mended
  const plants = [];
  const list = BAY_PLANTS[ch];
  const n = 4; const sc = Math.min(w / 300, h / 190); let pl = '';
  for (let i = 0; i < n; i++) {
    const on = i < state || (i === 3 && state === 3);
    const px = x + w * (0.16 + i * 0.22); const py = y + h - 8 - 38 * 0.9 * sc;
    const species = list[i];
    if (on) {
      pl += `<g transform="translate(${f(px)} ${f(py)}) scale(${f(sc * 0.9)})">${choiceMark(species, ch, marks)}</g>`;
      plants.push({ species, x: px - 34 * sc, y: py - 120 * sc, w: 68 * sc, h: 150 * sc });
    } else if (state < 3) {
      pl += `<g transform="translate(${f(px)} ${f(py)}) scale(${f(sc * 0.8)})" opacity=".55"><path d="M -24 4 L -20 34 C -10 38 10 38 20 34 L 24 4 Z" fill="${P.indigoPale}" stroke="${K}" stroke-width="2.2"/><path d="M 0 0 V -16 M 0 -10 l -8 -6 M 0 -12 l 8 -6" stroke="${P.indigoPale}" stroke-width="3" fill="none"/></g>`;
    }
  }
  s += pl;
  // iron, ribs and glazing
  let iron = `<path d="${glass}" fill="${P.sage}" opacity="${f(0.45 - awake * 0.2)}"/><path d="${glass}" fill="none" stroke="${I}" stroke-width="${f(Math.max(6, w * 0.035))}" stroke-linejoin="round"/>`;
  for (let i = 1; i < 5; i++) iron += `<path d="M ${f(x + (w * i) / 5)} ${f(y + h)} V ${f(bodyY)}" stroke="${I}" stroke-width="3.4"/>`;
  iron += `<path d="M ${f(x)} ${f(bodyY)} H ${f(x + w)}" stroke="${I}" stroke-width="4.4"/>`;
  if (ch === 5) iron += `<path d="M ${f(x + w / 2)} ${f(y - 4)} V ${f(bodyY)}" stroke="${I}" stroke-width="3.4"/>`; else iron += `<path d="M ${f(x + w / 2)} ${f(y)} V ${f(bodyY)}" stroke="${I}" stroke-width="3.4"/>`;
  iron += `<path d="M ${f(x + 6)} ${f(y + h - 6)} V ${f(bodyY + 6)}" stroke="${P.cream}" stroke-width="2" opacity=".65"/>`;
  s += iron;
  // asleep: clouded panes, bramble
  if (state < 3) {
    const cloud = 1 - state / 3;
    for (let i = 0; i < 9; i++) s += `<ellipse cx="${f(x + w * (0.1 + rnd() * 0.8))}" cy="${f(y + h * (0.3 + rnd() * 0.6))}" rx="${f(w * (0.06 + rnd() * 0.08))}" ry="${f(h * 0.05)}" fill="${P.cream}" opacity="${f(0.45 * cloud)}"/>`;
    const nb = Math.round(5 * cloud);
    for (let i = 0; i < nb; i++) s += acanthus(x + w * rnd(), y + h * (0.5 + rnd() * 0.5), w * (0.28 + rnd() * 0.14), -90 + rnd() * 180, 'oliveDk');
    if (cloud > 0.6) s += `<path d="M ${f(x)} ${f(y + h)} C ${f(x + w * 0.3)} ${f(y + h * 0.5)} ${f(x + w * 0.7)} ${f(y + h * 0.8)} ${f(x + w)} ${f(y + h * 0.4)}" fill="none" stroke="${P.oliveDk}" stroke-width="5"/>`;
  }
  // the bay's creature, once it is fully awake
  if (state === 3) {
    if (ch === 2) s += `<g class="wren" transform="translate(${f(x + w * 0.5)} ${f(y - 2)}) scale(.55)">${bird(0, 0, 0.5, false, { body: 'rust' })}</g>`;
    if (ch === 4) s += `<g class="bees">${[0.3, 0.55, 0.78].map((t, i) => `<g class="bee b${i}" transform="translate(${f(x + w * t)} ${f(y + h * (0.55 + i * 0.05))})"><ellipse rx="8" ry="5.5" fill="${P.gold}" stroke="${K}" stroke-width="1.6"/><path d="M -3 -5 v 10 M 2 -5 v 10" stroke="${K}" stroke-width="2.4"/><ellipse cx="-3" cy="-8" rx="6" ry="3.4" fill="${P.cream}" opacity=".8"/></g>`).join('')}</g>`;
    if (ch === 5) s += `<g transform="translate(${f(x + w * 0.2)} ${f(y + h * 0.3)})"><path d="M 0 0 C -16 -12 -26 -4 -20 6 C -12 8 -4 6 0 0 Z M 0 0 C 16 -12 26 -4 20 6 C 12 8 4 6 0 0 Z" fill="${P.cream}" stroke="${K}" stroke-width="1.8"/><ellipse cy="2" rx="3" ry="8" fill="${P.rust}"/></g>`;
    if (ch === 3) s += `<g transform="translate(${f(x + w * 0.5)} ${f(y + h - 16)}) scale(${f(w / 300)})"><ellipse cx="0" cy="-8" rx="26" ry="16" fill="${P.rust}" stroke="${K}" stroke-width="2.4"/><path d="M -22 -8 q 4 -14 10 -2 q 4 -14 10 -2 q 4 -14 10 -2" stroke="${P.madderDk}" stroke-width="2.4" fill="none"/><circle cx="26" cy="-6" r="7" fill="${P.rust}" stroke="${K}" stroke-width="2"/><circle cx="30" cy="-8" r="1.8" fill="${K}"/></g>`;
    if (ch === 1) s += `<g transform="translate(${f(x + w * 0.52)} ${f(y + h * 0.18)}) scale(.6)">${flower8(0, 0, 12, { ink: 'cream' })}</g>`;
  }
  void [acanthusSpray, extra];
  return { svg: `<clipPath id="${id}b"><rect x="${f(x - 8)}" y="${f(y - 14)}" width="${f(w + 16)}" height="${f(h + 22)}"/></clipPath><g class="bay bay${ch}" data-bay="${ch}" clip-path="url(#${id}b)">${s}</g>`, plants };
}
