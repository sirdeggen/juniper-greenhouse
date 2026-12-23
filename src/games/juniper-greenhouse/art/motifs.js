// The printing blocks: acanthus leaf, eight-petal flower, thrush, berries, vine, plus the iron and
// glass of the conservatory and the repeat that is hung behind everything. Pure string builders.
import { P, INK, OFF, f, print, rng, uid } from './paint.js';

/* ------------------------------------------------------------------ acanthus */
/** One acanthus leaf lying along +x from its base (0,0): lobes of a deep cut, pointed tips that curl forward. */
export function acanthusGeom(len, { lobes = 5, deep = 0.36 } = {}) {
  const W = deep * len; const curl = 0.08 * len;
  const w = (i) => { const t = (i + 0.5) / lobes; return W * Math.sin(Math.PI * (0.12 + 0.8 * t)) ** 0.8 * (1 - 0.25 * t); };
  const sx = (i) => (len * 0.9 * i) / lobes;
  const side = (sign, shift) => {
    const pts = []; let d = '';
    for (let i = 0; i < lobes; i++) {
      const a = sx(i) + shift; const b = sx(i + 1) + shift;
      const tip = [a + len * 0.2 + curl, sign * w(i)];
      const notch = [b + len * 0.02, sign * len * 0.02];
      d += ` Q ${f(a + len * 0.02)} ${f(sign * w(i) * 0.92)} ${f(tip[0])} ${f(tip[1])} Q ${f(a + len * 0.26)} ${f(sign * w(i) * 0.3)} ${f(notch[0])} ${f(notch[1])}`;
      pts.push(tip);
    }
    return { d, pts };
  };
  const up = side(-1, 0); const lo = side(1, len * 0.09);
  // upper side from the base to the tip, the terminal point, then back along the lower side
  const end = [len, 0];
  let d = `M 0 0${up.d} L ${f(len * 0.99)} ${f(-len * 0.02)} Q ${f(end[0] + curl * 0.6)} ${f(-len * 0.01)} ${f(end[0] + curl)} 0`;
  // lower side, mirrored, walked back to the base by reversing the lobes
  let back = '';
  for (let i = lobes - 1; i >= 0; i--) {
    const a = sx(i) + len * 0.09; const b = sx(i + 1) + len * 0.09;
    const tip = [a + len * 0.2 + curl, w(i)];
    back += ` Q ${f(a + len * 0.26)} ${f(w(i) * 0.3)} ${f(tip[0])} ${f(tip[1])} Q ${f(a + len * 0.02)} ${f(w(i) * 0.92)} ${f(a + len * 0.02)} ${f(len * 0.03)}`;
    void b;
  }
  d += ` Q ${f(len * 0.98)} ${f(len * 0.02)} ${f(len * 0.9)} ${f(len * 0.03)}${back} Z`;
  let veins = `M 0 0 L ${f(len * 0.96)} 0`;
  for (const [x, y] of up.pts) veins += ` M ${f(x - len * 0.2)} ${f(y * 0.08)} Q ${f(x - len * 0.1)} ${f(y * 0.7)} ${f(x - 2)} ${f(y * 0.96)}`;
  for (const [x, y] of lo.pts) veins += ` M ${f(x - len * 0.2)} ${f(y * 0.08)} Q ${f(x - len * 0.1)} ${f(y * 0.7)} ${f(x - 2)} ${f(y * 0.96)}`;
  return { d, veins };
}

export function acanthus(x, y, len, ang, ink = 'olive', { flip = false, lobes = 5, deep = 0.36 } = {}) {
  const g = acanthusGeom(len, { lobes, deep });
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})${flip ? ' scale(1 -1)' : ''}">${print(g.d, ink, { hatch: g.veins, hw: Math.max(1.4, len / 70) })}</g>`;
}

/** Two leaves, a big one and a small one growing off its third lobe: the Morris acanthus. */
export function acanthusSpray(x, y, len, ang, ink = 'olive', flip = false) {
  const s = flip ? -1 : 1;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)}) scale(1 ${s})">${acanthus(0, 0, len, 0, ink)}${acanthus(len * 0.42, 0, len * 0.55, -38, ink === 'olive' ? 'oliveLt' : ink)}</g>`;
}

/* ------------------------------------------------------------------ flower, berries, bird */
/** Eight oval petals round a gold heart ringed with dark dots. */
export function flower8(x, y, r, { ink = 'madder', heart = 'gold', rot = 0 } = {}) {
  const i = INK[ink]; const h = INK[heart];
  let petals = ''; let keys = ''; let vein = '';
  for (let k = 0; k < 8; k++) {
    const a = k * 45 + rot;
    petals += `<ellipse cx="${f(r * 0.62)}" cy="0" rx="${f(r * 0.42)}" ry="${f(r * 0.2)}" transform="rotate(${a})" fill="${i.fill}"/>`;
    vein += `<path d="M ${f(r * 0.4)} 0 L ${f(r * 0.9)} 0" transform="rotate(${a})" stroke="${i.hatch}" stroke-width="${f(Math.max(1.2, r / 14))}" stroke-linecap="round" fill="none"/>`;
    keys += `<ellipse cx="${f(r * 0.62)}" cy="0" rx="${f(r * 0.42)}" ry="${f(r * 0.2)}" transform="rotate(${a}) translate(1.4 .9)" fill="none" stroke="${i.key}" stroke-width="2.2"/>`;
  }
  let dots = '';
  for (let k = 0; k < 10; k++) { const a = (k / 10) * Math.PI * 2; dots += `<circle cx="${f(Math.cos(a) * r * 0.2)}" cy="${f(Math.sin(a) * r * 0.2)}" r="${f(Math.max(1, r * 0.04))}" fill="${P.madderDk}"/>`; }
  return `<g transform="translate(${f(x)} ${f(y)})">${petals}${vein}${keys}<circle r="${f(r * 0.28)}" fill="${h.fill}"/>${dots}<circle r="${f(r * 0.28)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2"/></g>`;
}

export function berries(x, y, s = 1, ink = 'madder') {
  const i = INK[ink]; const spots = [[0, 0], [-15, 11], [15, 11], [-7, 27], [8, 27]];
  const stem = `<path d="M 0 -30 C 2 -16 0 -8 0 0 M -15 11 L 0 0 M 15 11 L 0 0 M -7 27 L -15 11 M 8 27 L 15 11" stroke="${P.oliveDk}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  let b = '';
  for (const [cx, cy] of spots) b += `<circle cx="${cx}" cy="${cy}" r="9" fill="${i.fill}"/><circle cx="${cx - 3}" cy="${cy - 3}" r="2.4" fill="${P.cream}" opacity=".85"/><circle cx="${cx}" cy="${cy}" r="9" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2"/>`;
  const leaf = acanthus(0, -28, 22, -70, 'oliveLt', { lobes: 3, deep: 0.3 });
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${s})">${stem}${leaf}${b}</g>`;
}

/** A thrush on a bough, in madder and gold. Faces right; flip mirrors it. */
export function bird(x, y, s = 1, flip = false, { body = 'madder' } = {}) {
  const B = 'M -44 2 C -34 -24 -6 -34 20 -24 C 30 -34 50 -30 52 -16 L 70 -10 L 52 -6 C 46 18 14 32 -26 20 L -66 30 L -50 8 Z';
  const wing = 'M -26 -4 C -4 -22 24 -10 22 8 C 4 18 -16 12 -26 -4 Z';
  const i = INK[body];
  let hatch = ''; let spots = '';
  for (let k = 0; k < 4; k++) hatch += `M ${-18 + k * 9} ${-2 + k * 1.5} q 5 9 -2 15 `;
  for (let k = 0; k < 7; k++) spots += `<circle cx="${14 + (k % 3) * 8}" cy="${2 + Math.floor(k / 3) * 8}" r="1.7" fill="${P.cream}"/>`;
  return `<g transform="translate(${f(x)} ${f(y)}) scale(${flip ? -s : s} ${s})">
<path d="M 14 24 L 12 42 M 14 42 l -9 4 M 14 42 l 8 5 M 4 24 L 2 40 M 2 40 l -9 5 M 2 40 l 9 5" stroke="${P.ink}" stroke-width="3" stroke-linecap="round" fill="none"/>
${print(B, i, { hatch: '' })}
<path d="M 54 -12 L 70 -10 L 54 -7 Z" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="1.6" stroke-linejoin="round"/>
${spots}
${print(wing, 'gold', { hatch, hw: 2 })}
<circle cx="40" cy="-17" r="4.2" fill="${P.cream}"/><circle cx="41.4" cy="-17" r="2" fill="${P.ink}"/>
<path d="M -60 28 L -34 20 M -56 22 L -30 16" stroke="${P.madderDk}" stroke-width="2" fill="none" stroke-linecap="round"/>
</g>`;
}

/** An S-shaped stem printed over the leaves it crosses: ground colour underlay, olive stem, pale keyline. */
export function stem(d, ground = P.indigo, { w = 6, ink = P.oliveDk, key = P.indigoPale } = {}) {
  return `<path d="${d}" fill="none" stroke="${ground}" stroke-width="${f(w * 2.2)}" stroke-linecap="round"/>
<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linecap="round"/>
<path d="${d}" transform="translate(1.4 .9)" fill="none" stroke="${key}" stroke-width="1.6" stroke-linecap="round"/>`;
}

/** A tendril that ends in a curl. */
export function tendril(x, y, len, ang, { ground = P.indigo, w = 3.5 } = {}) {
  const d = `M 0 0 C ${f(len * 0.3)} ${f(-len * 0.3)} ${f(len * 0.7)} ${f(len * 0.2)} ${f(len * 0.85)} ${f(-len * 0.1)} C ${f(len)} ${f(-len * 0.35)} ${f(len * 0.78)} ${f(-len * 0.5)} ${f(len * 0.68)} ${f(-len * 0.38)} C ${f(len * 0.62)} ${f(-len * 0.28)} ${f(len * 0.74)} ${f(-len * 0.22)} ${f(len * 0.76)} ${f(-len * 0.3)}`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})">${stem(d, ground, { w, ink: P.olive })}</g>`;
}

/* ------------------------------------------------------------------ the repeat */
/**
 * The wallpaper repeat as an svg <pattern> in userSpaceOnUse. tone: 'wall' (indigo mid on indigo),
 * 'glow' (olive and madder on indigo, for foregrounds), 'sage' (olive on pale sage, the Potting Bay),
 * 'cream' (paper). Half-drop: the second column sits half a tile lower.
 */
export const TONES = {
  wall: { ground: P.indigo, leafA: 'indigo', leafB: 'indigoDeep', stem: P.indigo2, stemKey: P.indigoPale, flower: 'indigo', heart: 'indigoDeep', bird: 'indigo' },
  glow: { ground: P.indigo, leafA: 'olive', leafB: 'oliveLt', stem: P.oliveDk, stemKey: P.indigoPale, flower: 'madder', heart: 'gold', bird: 'madder' },
  sage: { ground: P.sage, leafA: 'olive', leafB: 'oliveDk', stem: P.oliveDk, stemKey: P.cream, flower: 'cream', heart: 'gold', bird: 'madder' },
  paper: { ground: P.cream, leafA: 'olive', leafB: 'oliveLt', stem: P.oliveDk, stemKey: P.sage, flower: 'madder', heart: 'gold', bird: 'madder' },
  lawn: { ground: P.oliveDk, leafA: 'olive', leafB: 'oliveLt', stem: P.ink, stemKey: P.oliveLt, flower: 'madder', heart: 'gold', bird: 'gold' },
  rust: { ground: P.madderDk, leafA: 'madder', leafB: 'rust', stem: P.ink, stemKey: P.rust, flower: 'gold', heart: 'cream', bird: 'gold' },
};

function tileCol(w, h, tone, ox, oy, flipX, withBird) {
  const T = TONES[tone];
  const s = flipX ? -1 : 1;
  const px = (x) => ox + s * x + (flipX ? w : 0);
  const stemD = `M ${f(px(w * 0.5))} ${f(oy + h)} C ${f(px(w * 0.5 + 62))} ${f(oy + h * 0.78)} ${f(px(w * 0.5 - 62))} ${f(oy + h * 0.38)} ${f(px(w * 0.5))} ${f(oy)}`;
  let out = '';
  // leaves first, then the stem over them, then flowers: that is what makes it weave
  const L = w * 0.72;
  out += `<g transform="translate(${f(px(w * 0.52))} ${f(oy + h * 0.72)}) scale(${s} 1)">${acanthus(0, 0, L, -48, T.leafA)}</g>`;
  out += `<g transform="translate(${f(px(w * 0.47))} ${f(oy + h * 0.42)}) scale(${s} 1)">${acanthus(0, 0, L * 0.9, 222, T.leafB, { flip: true })}</g>`;
  out += `<g transform="translate(${f(px(w * 0.5))} ${f(oy + h * 0.16)}) scale(${s} 1)">${acanthus(0, 0, L * 0.62, -118, T.leafA)}</g>`;
  out += stem(stemD, T.ground, { w: 6, ink: T.stem, key: T.stemKey });
  out += flower8(px(w * 0.5), oy + h * 0.56, w * 0.16, { ink: T.flower, heart: T.heart });
  out += flower8(px(w * 0.5), oy + h * 0.02, w * 0.12, { ink: T.flower, heart: T.heart, rot: 22 });
  if (withBird) out += bird(px(w * 0.5 + w * 0.02), oy + h * 0.3, 0.62 * (w / 240), flipX, { body: T.bird });
  return out;
}

/** A repeating pattern def: ten stems per two columns (half-drop), seamless at every edge. */
export function repeatDef(id, tone = 'wall', w = 240, h = 300) {
  const T = TONES[tone];
  let inner = `<rect width="${w * 2}" height="${h * 2}" fill="${T.ground}"/>`;
  for (let ix = -1; ix <= 2; ix++) for (let iy = -1; iy <= 2; iy++) {
    const drop = ix % 2 === 0 ? 0 : h / 2;
    inner += tileCol(w, h, tone, ix * w, iy * h + drop, ix % 2 !== 0, (ix + iy) % 2 === 0);
  }
  // the pattern cell is two columns by one drop-pair; only the visible window is kept by the clip
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w * 2}" height="${h}" x="0" y="0"><svg viewBox="0 0 ${w * 2} ${h}" width="${w * 2}" height="${h}" overflow="hidden">${inner}</svg></pattern>`;
}

/* ------------------------------------------------------------------ iron and glass */
/** The iron frame round a board: 24 px iron, cream edge on the lit side, gold dots, corner quatrefoils. */
export function ironFrame(x, y, w, h, F = 24) {
  const o = `M ${x} ${y} h ${w} v ${h} h ${-w} Z M ${x + F} ${y + F} v ${h - 2 * F} h ${w - 2 * F} v ${-(h - 2 * F)} Z`;
  const rivets = [[x + F / 2, y + F / 2], [x + w - F / 2, y + F / 2], [x + F / 2, y + h - F / 2], [x + w - F / 2, y + h - F / 2]];
  let quats = '';
  for (const [cx, cy] of rivets) {
    quats += `<g transform="translate(${f(cx)} ${f(cy)})"><circle r="${f(F * 0.52)}" fill="${P.gold}" stroke="${P.ink}" stroke-width="2"/>`
      + [0, 90, 180, 270].map((a) => `<circle cx="${f(F * 0.2)}" cy="0" r="${f(F * 0.16)}" transform="rotate(${a})" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="1.2"/>`).join('')
      + `<circle r="${f(F * 0.12)}" fill="${P.ink}"/></g>`;
  }
  const mid = (x0, y0, x1, y1) => { let s = ''; const n = Math.max(2, Math.floor(Math.hypot(x1 - x0, y1 - y0) / 34)); for (let i = 1; i < n; i++) { const t = i / n; s += `<circle cx="${f(x0 + (x1 - x0) * t)}" cy="${f(y0 + (y1 - y0) * t)}" r="2.4" fill="${P.gold}"/>`; } return s; };
  const dots = mid(x + F / 2 + 16, y + F / 2, x + w - F / 2 - 16, y + F / 2) + mid(x + F / 2 + 16, y + h - F / 2, x + w - F / 2 - 16, y + h - F / 2) + mid(x + F / 2, y + F / 2 + 16, x + F / 2, y + h - F / 2 - 16) + mid(x + w - F / 2, y + F / 2 + 16, x + w - F / 2, y + h - F / 2 - 16);
  return `<g>
<path d="${o}" fill="${P.iron}" fill-rule="evenodd"/>
<path d="M ${x + 3} ${y + h - 3} V ${y + 3} H ${x + w - 3}" fill="none" stroke="${P.cream}" stroke-width="2" opacity=".8"/>
<path d="M ${x + F - 3} ${y + F - 3} H ${x + w - F + 3} V ${y + h - F + 3} H ${x + F - 3} Z" fill="none" stroke="${P.indigoPale}" stroke-width="1.6" transform="${OFF}"/>
${dots}${quats}</g>`;
}

/** A glazed pane: sage wash over the scene and two flat white reflection stripes. */
export function glassPane(x, y, w, h, { wash = 0.2, mist = false } = {}) {
  const sx = x + w * 0.22;
  return `<g><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${P.sage}" opacity="${wash}"/>
<path d="M ${f(sx)} ${f(y + h)} L ${f(sx + w * 0.3)} ${f(y)} h ${f(Math.max(4, w * 0.07))} L ${f(sx + Math.max(4, w * 0.07))} ${f(y + h)} Z" fill="#fff" opacity=".22"/>
<path d="M ${f(sx + w * 0.16)} ${f(y + h)} L ${f(sx + w * 0.46)} ${f(y)} h 2 L ${f(sx + w * 0.16 + 2)} ${f(y + h)} Z" fill="#fff" opacity=".25"/>
${mist ? `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${P.cream}" opacity=".3"/>` : ''}</g>`;
}

/** A diaper of tiles (encaustic): four inks, diamonds in squares. Pattern def. */
export function tileDef(id, s = 48, a = P.madderDk, b = P.cream, c = P.indigo, d = P.gold) {
  const h = s / 2;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${s}" height="${s}">
<rect width="${s}" height="${s}" fill="${c}"/><path d="M ${h} 3 L ${s - 3} ${h} L ${h} ${s - 3} L 3 ${h} Z" fill="${a}"/>
<path d="M ${h} ${s * 0.3} L ${s * 0.7} ${h} L ${h} ${s * 0.7} L ${s * 0.3} ${h} Z" fill="${b}" opacity=".55"/><circle cx="${h}" cy="${h}" r="${s * 0.07}" fill="${d}"/>
<path d="M 0 0 L ${s} 0 L ${s} ${s} L 0 ${s} Z" fill="none" stroke="${P.ink}" stroke-width="1.6" opacity=".7"/></pattern>`;
}

/** Slow drifting motes of dust, as a set of dots (css animates the group). */
export function motes(w, h, n = 12, seed = 4) {
  const r = rng(seed); let out = '';
  for (let i = 0; i < n; i++) out += `<circle class="mote" cx="${f(r() * w)}" cy="${f(h * 0.2 + r() * h * 0.7)}" r="${f(2 + r() * 1.6)}" fill="${P.cream}" opacity="${f(0.35 + r() * 0.3)}" style="animation-delay:${f(-r() * 20)}s"/>`;
  return `<g class="motes">${out}</g>`;
}

export { uid };
