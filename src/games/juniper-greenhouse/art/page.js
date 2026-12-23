// A page of the seed diary: a pressed plant, flat and bold, taped on a patterned ground with four
// paper corners. Used when a page is mended and in the diary itself.
import { P, OFF, f } from './paint.js';
import { repeatDef, acanthus } from './motifs.js';
import { plant } from './plants.js';

export const PRESSED = {
  p00: 'broadbean', p01: 'bean', p02: 'sweetpea', p03: 'tomato', p04: 'sunflower', p05: 'fern', p06: 'marigold', p07: 'nasturtium',
  p08: 'mint', p09: 'pelargonium', p10: 'foxglove', p11: 'daisy', p12: 'buddleia', p13: 'dandelion', p14: 'heartsease', p15: 'hollyhock',
};

let n = 0;
/** The pressed-plant panel for puzzle id, w x h. corners 0..4 = how many paper corners are folded on. */
export function pressedPanel(id, w, h, { corners = 4, plantDrop = 0 } = {}) {
  const sp = PRESSED[id] || 'bean'; const rid = `pp${++n}`;
  const m = Math.min(w, h) * 0.12; const iw = w - 2 * m; const ih = h - 2 * m;
  const sc = Math.min(iw / 150, ih / 190);
  const c = (x, y, rot) => `<path d="M 0 0 L 30 0 L 0 30 Z" transform="translate(${f(x)} ${f(y)}) rotate(${rot})" fill="${P.cream}" stroke="${P.ink}" stroke-width="1.8" stroke-linejoin="round"/>`;
  const cs = [[m, m, 0], [w - m, m, 90], [w - m, h - m, 180], [m, h - m, 270]].slice(0, corners).map(([x, y, r]) => c(x, y, r)).join('');
  return `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><defs>${repeatDef(rid, 'wall', 120, 150)}</defs>
<rect width="${w}" height="${h}" fill="${P.cream}"/><rect x="${m}" y="${m}" width="${iw}" height="${ih}" fill="url(#${rid})"/><rect x="${m}" y="${m}" width="${iw}" height="${ih}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>
<g transform="translate(${f(w / 2)} ${f(h - m - ih * 0.1 - plantDrop)}) scale(${f(sc * 1.1)})"><ellipse cx="0" cy="6" rx="52" ry="7" fill="${P.ink}" opacity=".16"/><ellipse cx="0" cy="5" rx="34" ry="4.4" fill="${P.ink}" opacity=".16"/>${plant(sp, { stage: 4 })}</g>
${cs}
${acanthus(m * 0.3, h - m * 0.2, m * 1.1, -30, 'olive')}</svg>`;
}
