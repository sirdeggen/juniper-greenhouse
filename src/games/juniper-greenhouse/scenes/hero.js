// What makes each chapter its own place: a big thing in the glass (the dawn sun in mist, the white noon sun with
// heat haze, a storm cloud, the low gold sun and its bees, the full moon with stars) and, on a wide screen, a
// set piece on the wall shelf beside Audrey (seed trays and a lantern, a tall cactus, the rain barrel under its
// downpipe, two skeps of bees, two owls on the iron beam). Pure string builders.
import { P, OFF, f, rng } from '../art/paint.js';
import { acanthus, flower8 } from '../art/motifs.js';
import { potted } from '../art/plants.js';

const K = P.ink;
const star = (x, y, r, col = P.goldPale) => `<path d="M ${f(x)} ${f(y - r)} L ${f(x + r * 0.28)} ${f(y - r * 0.28)} L ${f(x + r)} ${f(y)} L ${f(x + r * 0.28)} ${f(y + r * 0.28)} L ${f(x)} ${f(y + r)} L ${f(x - r * 0.28)} ${f(y + r * 0.28)} L ${f(x - r)} ${f(y)} L ${f(x - r * 0.28)} ${f(y - r * 0.28)} Z" fill="${col}"/>`;
const rays = (cx, cy, r0, r1, n, col, op = 1, w = 0.09) => [...Array(n)].map((_, k) => { const a = (k / n) * Math.PI * 2; const b = a + w; return `<path d="M ${f(cx + Math.cos(a) * r0)} ${f(cy + Math.sin(a) * r0)} L ${f(cx + Math.cos(a + w / 2) * r1)} ${f(cy + Math.sin(a + w / 2) * r1)} L ${f(cx + Math.cos(b) * r0)} ${f(cy + Math.sin(b) * r0)} Z" fill="${col}" opacity="${op}"/>`; }).join('');

/** The big light in the glass, placed for the orientation. Returns svg that each bay draws inside its own glass. */
export function celestial(chapter, w, h, wallY) {
  const land = w > h; const m = Math.min(w, h);
  const cx = land ? w * 0.16 : w * 0.42; const cy = land ? wallY * 0.5 : Math.min(54, wallY * 0.3);
  const r = land ? m * 0.1 : 40;
  if (chapter === 1) {
    return `<g>${rays(cx, cy + r * 0.4, r * 1.2, r * 2.6, 14, P.goldPale, 0.28, 0.16)}<circle cx="${f(cx)}" cy="${f(cy + r * 0.4)}" r="${f(r * 1.5)}" fill="${P.goldPale}" opacity=".28"/><circle cx="${f(cx)}" cy="${f(cy + r * 0.4)}" r="${f(r)}" fill="${P.goldPale}"/><circle cx="${f(cx)}" cy="${f(cy + r * 0.4)}" r="${f(r)}" transform="${OFF}" fill="none" stroke="${P.gold}" stroke-width="3.4"/><circle cx="${f(cx)}" cy="${f(cy + r * 0.4)}" r="${f(r * 1.28)}" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round"/></g>`;
  }
  if (chapter === 2) {
    return `<g>${rays(cx, cy, r * 1.15, r * 3.1, 18, P.cream, 0.34, 0.12)}${rays(cx, cy, r * 1.1, r * 2.1, 18, P.goldPale, 0.5, 0.1)}<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.1)}" fill="${P.cream}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 0.9)}" fill="${P.goldPale}"/><circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r * 1.1)}" transform="${OFF}" fill="none" stroke="${P.gold}" stroke-width="3.4"/></g>`;
  }
  if (chapter === 3) {
    const lobe = (x, y, rr, c) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(rr)}" fill="${c}"/>`;
    return `<g>${lobe(cx - r * 0.9, cy + r * 0.2, r * 0.8, P.indigo2)}${lobe(cx, cy - r * 0.1, r * 1.05, P.indigo2)}${lobe(cx + r * 1.0, cy + r * 0.25, r * 0.78, P.indigo2)}<rect x="${f(cx - r * 1.7)}" y="${f(cy + r * 0.2)}" width="${f(r * 3.4)}" height="${f(r * 0.7)}" fill="${P.indigo2}"/>${lobe(cx - r * 0.4, cy - r * 0.35, r * 0.7, P.indigoPale)}${lobe(cx + r * 0.5, cy - r * 0.2, r * 0.55, P.indigoPale)}<path d="M ${f(cx + r * 0.2)} ${f(cy + r * 0.9)} l ${f(-r * 0.3)} ${f(r * 0.7)} h ${f(r * 0.28)} l ${f(-r * 0.26)} ${f(r * 0.8)} l ${f(r * 0.7)} ${f(-r * 1.1)} h ${f(-r * 0.3)} l ${f(r * 0.28)} ${f(-r * 0.5)} Z" fill="${P.goldPale}" stroke="${P.gold}" stroke-width="2"/></g>`;
  }
  if (chapter === 4) {
    return `<g>${rays(cx, cy + r * 0.8, r * 1.1, r * 2.4, 16, P.gold, 0.3, 0.14)}<circle cx="${f(cx)}" cy="${f(cy + r * 0.8)}" r="${f(r)}" fill="${P.gold}"/><circle cx="${f(cx)}" cy="${f(cy + r * 0.8)}" r="${f(r * 0.76)}" fill="${P.goldPale}"/><circle cx="${f(cx)}" cy="${f(cy + r * 0.8)}" r="${f(r)}" transform="${OFF}" fill="none" stroke="${P.rust}" stroke-width="3.4"/></g>`;
  }
  const rn = rng(5); let stars = '';
  for (let i = 0; i < 16; i++) stars += star(rn() * w, rn() * wallY * 0.8, 3 + rn() * 4, i % 3 ? P.goldPale : P.cream);
  const mx = land ? w * 0.17 : w * 0.45;
  return `<g>${stars}<circle cx="${f(mx)}" cy="${f(cy + r * 0.3)}" r="${f(r * 1.5)}" fill="${P.indigoPale}" opacity=".18"/><circle cx="${f(mx)}" cy="${f(cy + r * 0.3)}" r="${f(r * 1.2)}" fill="${P.cream}"/><circle cx="${f(mx - r * 0.35)}" cy="${f(cy)}" r="${f(r * 0.22)}" fill="${P.sage}"/><circle cx="${f(mx + r * 0.3)}" cy="${f(cy + r * 0.55)}" r="${f(r * 0.3)}" fill="${P.sage}"/><circle cx="${f(mx + r * 0.5)}" cy="${f(cy - r * 0.1)}" r="${f(r * 0.14)}" fill="${P.sage}"/><circle cx="${f(mx)}" cy="${f(cy + r * 0.3)}" r="${f(r * 1.2)}" transform="${OFF}" fill="none" stroke="${P.indigoPale}" stroke-width="3"/></g>`;
}

/** The set piece on the wall shelf (wide screens only), over the wall and under the bench. */
export function setPiece(chapter, w, h, floorY) {
  if (w <= h) return '';
  const shelfY = h * 0.545; const x0 = w * 0.02; const x1 = w * 0.29;
  const shelf = `<rect x="${f(x0)}" y="${f(shelfY)}" width="${f(x1 - x0)}" height="14" fill="${P.rust}"/><rect x="${f(x0)}" y="${f(shelfY)}" width="${f(x1 - x0)}" height="14" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/><path d="M ${f(x0 + 20)} ${f(shelfY + 14)} v 22 l 28 -22 M ${f(x1 - 20)} ${f(shelfY + 14)} v 22 l -28 -22" stroke="${P.iron}" stroke-width="6" fill="none" stroke-linejoin="round"/>`;
  const wx = (t) => x0 + (x1 - x0) * t;
  let s = '';
  if (chapter === 1) {
    const tray = (tx) => `<g transform="translate(${f(tx)} ${f(shelfY)})"><path d="M -44 0 L -38 -26 H 38 L 44 0 Z" fill="${P.rust}"/><path d="M -44 0 L -38 -26 H 38 L 44 0 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/>${[-26, -9, 9, 26].map((x, i) => `<path d="M ${x} -26 q ${i % 2 ? 6 : -6} -22 0 -34 M ${x} -44 q 9 -2 12 -9 M ${x} -38 q -9 -2 -12 -9" stroke="${P.olive}" stroke-width="3.4" fill="none" stroke-linecap="round"/>`).join('')}</g>`;
    s += `${tray(wx(0.22))}${tray(wx(0.66))}<g transform="translate(${f(wx(0.92))} ${f(shelfY)})"><path d="M -4 0 V -64 M -4 -64 C 8 -78 24 -70 24 -56" stroke="${P.iron}" stroke-width="5" fill="none"/><path d="M 12 -56 L 36 -56 L 32 -22 H 16 Z" fill="${P.goldPale}" stroke="${K}" stroke-width="2.4"/><path d="M 14 -56 h 20 v -6 h -20 Z" fill="${P.iron}"/><path d="M 24 -50 v 22" stroke="${P.gold}" stroke-width="3"/></g>`;
  } else if (chapter === 2) {
    s += `<g transform="translate(${f(wx(0.3))} ${f(shelfY)}) scale(1.9)">${potted('cactus', { stage: 4 }, 54)}</g><g transform="translate(${f(wx(0.78))} ${f(shelfY)}) scale(1.5)">${potted('sunflower', { stage: 4 }, 54)}</g>`;
    s += [0, 1, 2].map((i) => `<path d="M ${f(wx(0.05) + i * 24)} ${f(shelfY - 190 + i * 14)} q 10 -14 0 -28 q -10 -14 0 -28" stroke="${P.cream}" stroke-width="3" fill="none" opacity=".4" stroke-linecap="round" class="haze"/>`).join('');
  } else if (chapter === 3) {
    const bx = wx(0.34); const by = shelfY;
    s += `<path d="M ${f(bx - 22)} 0 V ${f(by - 190)}" stroke="${P.iron}" stroke-width="12"/><path d="M ${f(bx - 22)} ${f(by - 190)} H ${f(bx + 20)} V ${f(by - 160)}" stroke="${P.iron}" stroke-width="12" fill="none" stroke-linejoin="round"/>`;
    s += `<path d="M ${f(bx + 20)} ${f(by - 160)} V ${f(by - 120)}" stroke="${P.indigoPale}" stroke-width="5" stroke-dasharray="6 9" stroke-linecap="round" class="flow"/>`;
    s += `<g transform="translate(${f(bx)} ${f(by)}) scale(1.9)"><path d="M -34 -78 C -46 -40 -46 -10 -34 0 H 34 C 46 -10 46 -40 34 -78 Z" fill="${P.rust}"/><path d="M -44 -56 H 44 M -44 -22 H 44" stroke="${P.gold}" stroke-width="7"/><path d="M -18 -78 V 0 M 0 -78 V 0 M 18 -78 V 0" stroke="${P.madderDk}" stroke-width="2" opacity=".6"/><ellipse cx="0" cy="-78" rx="34" ry="9" fill="${P.indigo2}"/><ellipse cx="0" cy="-78" rx="34" ry="9" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/><path d="M -34 -78 C -46 -40 -46 -10 -34 0 H 34 C 46 -10 46 -40 34 -78" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/></g>`;
    s += `<ellipse cx="${f(bx + 4)}" cy="${f(by + 24)}" rx="48" ry="9" fill="${P.indigoPale}" opacity=".75" class="ripple"/>`;
    s += `<g transform="translate(${f(wx(0.8))} ${f(shelfY)}) scale(1.4)">${potted('fern', { stage: 4 }, 54)}</g>`;
  } else if (chapter === 4) {
    const skep = (sx, sc) => `<g transform="translate(${f(sx)} ${f(shelfY)}) scale(${sc})"><path d="M -44 0 C -48 -50 -22 -84 0 -84 C 22 -84 48 -50 44 0 Z" fill="${P.goldPale}"/>${[-62, -44, -26, -8].map((y, i) => `<path d="M ${-40 + i * 6} ${y} Q 0 ${y - 10} ${40 - i * 6} ${y}" fill="none" stroke="${P.gold}" stroke-width="3"/>`).join('')}<path d="M -44 0 C -48 -50 -22 -84 0 -84 C 22 -84 48 -50 44 0 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.6"/><path d="M -12 0 V -16 Q 0 -24 12 -16 V 0 Z" fill="${K}"/></g>`;
    s += `${skep(wx(0.3), 1.6)}${skep(wx(0.72), 1.25)}`;
    s += `<g class="bees">${[[0.5, 0.4], [0.58, 0.28], [0.16, 0.3], [0.86, 0.34]].map(([tx, ty], i) => `<g class="bee b${i % 3}" transform="translate(${f(wx(tx))} ${f(shelfY - 190 * ty - 20)})"><ellipse rx="10" ry="7" fill="${P.gold}" stroke="${K}" stroke-width="1.8"/><path d="M -3 -7 v 14 M 3 -7 v 14" stroke="${K}" stroke-width="3"/><ellipse cx="-3" cy="-11" rx="8" ry="4" fill="${P.cream}" opacity=".85"/></g>`).join('')}</g>`;
    s += `<g transform="translate(${f(wx(0.1))} ${f(shelfY)}) scale(1.1)">${potted('lavender', { stage: 4 }, 54)}</g>`;
  } else {
    const owl = (ox, oy, sc, flip) => `<g transform="translate(${f(ox)} ${f(oy)}) scale(${flip ? -sc : sc} ${sc})"><path d="M -26 0 C -34 -30 -28 -62 0 -66 C 28 -62 34 -30 26 0 Z" fill="${P.rust}"/><path d="M -26 0 C -34 -30 -28 -62 0 -66 C 28 -62 34 -30 26 0 Z" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.6"/><path d="M -22 -64 L -26 -76 L -12 -68 M 22 -64 L 26 -76 L 12 -68" fill="${P.rust}" stroke="${K}" stroke-width="2.2" stroke-linejoin="round"/><circle cx="-11" cy="-46" r="10" fill="${P.cream}"/><circle cx="11" cy="-46" r="10" fill="${P.cream}"/><circle cx="-10" cy="-46" r="5.4" fill="${K}"/><circle cx="12" cy="-46" r="5.4" fill="${K}"/><circle cx="-8.4" cy="-48" r="1.8" fill="${P.cream}"/><circle cx="13.6" cy="-48" r="1.8" fill="${P.cream}"/><path d="M -4 -38 L 0 -30 L 4 -38 Z" fill="${P.gold}" stroke="${K}" stroke-width="1.6"/><path d="M -14 -20 q 6 8 12 0 M 2 -20 q 6 8 12 0 M -8 -10 q 6 8 12 0" fill="none" stroke="${P.madderDk}" stroke-width="2"/></g>`;
    s += `${owl(wx(0.3), shelfY, 1.9, false)}${owl(wx(0.72), shelfY, 1.4, true)}`;
    s += [[0.1, 0.35], [0.55, 0.15], [0.9, 0.5]].map(([tx, ty], i) => `<g class="mote" style="animation-delay:${-i * 4}s"><circle cx="${f(wx(tx))}" cy="${f(shelfY - 220 * ty - 40)}" r="4" fill="${P.goldPale}"/><circle cx="${f(wx(tx))}" cy="${f(shelfY - 220 * ty - 40)}" r="9" fill="${P.goldPale}" opacity=".25"/></g>`).join('');
  }
  void [acanthus, flower8, floorY];
  return `<g>${shelf}${s}</g>`;
}
