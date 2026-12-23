// The conservatory room behind every puzzle: an arcade of glass bays, the wall under it, a tile floor,
// a bench with pots, and the weather and the hour of the chapter. One composer, five themes.
// roomScene(chapter, w, h) -> an <svg> string that fills the screen in either orientation.
import { P, OFF, f, skyBands, defs, rng } from '../art/paint.js';
import { repeatDef, tileDef, ironFrame, glassPane, acanthus, flower8, bird } from '../art/motifs.js';
import { plant, pot, potted } from '../art/plants.js';
import { sorrel } from '../art/characters.js';

const K = P.ink;
export const THEMES = {
  1: { name: 'potting', sky: 'dawn', wall: 'sage', mist: true, bed: 'dawn', floor: [P.indigo2, P.cream, P.indigo, P.gold], light: 'low', hour: 'dawn' },
  2: { name: 'sun', sky: 'noon', wall: 'paper', floor: [P.sage, P.cream, '#D9CBA0', P.rust], light: 'hard', hour: 'noon' },
  3: { name: 'rain', sky: 'storm', wall: 'wall', rain: true, floor: [P.indigoPale, P.cream, P.indigo2, P.gold], light: 'none', hour: 'storm' },
  4: { name: 'terrace', sky: 'gold', wall: 'glow', floor: [P.rust, P.goldPale, P.madderDk, P.gold], light: 'low', hour: 'gold' },
  5: { name: 'moon', sky: 'night', wall: 'wall', floor: [P.indigo2, P.indigoPale, P.ink, P.gold], light: 'moon', hour: 'night', moon: true },
};
export const REST_SKY = { 4: 'dusk', 5: 'night' };

/** One arch bay of glass with iron: x,y,w,h is the whole bay; the sky shows through. */
function bay(x, y, w, h, theme, sky, i, rnd) {
  const archH = Math.min(h * 0.45, w * 0.8);
  const bodyY = y + archH; const hh = h - archH;
  const shape = `M ${x} ${y + h} V ${bodyY} C ${x} ${y + archH * 0.35} ${x + w * 0.38} ${y + archH * 0.28} ${x + w / 2} ${y} C ${x + w * 0.62} ${y + archH * 0.28} ${x + w} ${y + archH * 0.35} ${x + w} ${bodyY} V ${y + h} Z`;
  const id = `bayclip${i}`;
  const garden = `<path d="M ${x} ${y + h * 0.78} C ${x + w * 0.2} ${y + h * 0.66} ${x + w * 0.5} ${y + h * 0.8} ${x + w} ${y + h * 0.7} V ${y + h} H ${x} Z" fill="${K}" opacity=".16"/>`
    + `<path d="M ${x} ${y + h * 0.86} C ${x + w * 0.3} ${y + h * 0.78} ${x + w * 0.6} ${y + h * 0.9} ${x + w} ${y + h * 0.82} V ${y + h} H ${x} Z" fill="${K}" opacity=".12"/>`
    + (sky === 'dawn' || sky === 'gold' || sky === 'noon' ? `<circle cx="${f(x + w * (sky === 'noon' ? 0.7 : 0.25))}" cy="${f(y + h * (sky === 'noon' ? 0.22 : 0.58))}" r="${f(Math.min(w * 0.17, 34))}" fill="${P.goldPale}" stroke="${P.gold}" stroke-width="3"/>` : '')
    + (sky === 'night' ? `<circle cx="${f(x + w * 0.68)}" cy="${f(y + h * 0.3)}" r="${f(Math.min(w * 0.14, 28))}" fill="${P.cream}"/>` : '')
    + [0.2, 0.55, 0.8].map((t) => `<ellipse cx="${f(x + w * t)}" cy="${f(y + h * (0.7 + rnd() * 0.05))}" rx="${f(w * 0.12)}" ry="${f(h * 0.07)}" fill="${K}" opacity=".13"/>`).join('');
  const bars = `<path d="M ${x + w / 2} ${y} V ${y + h}" stroke="${P.iron}" stroke-width="7"/><path d="M ${x + 3} ${bodyY} H ${x + w - 3} M ${x + 3} ${bodyY + hh * 0.5} H ${x + w - 3}" stroke="${P.iron}" stroke-width="6"/>`
    + `<path d="M ${x + w * 0.08} ${bodyY} C ${x + w * 0.12} ${y + archH * 0.5} ${x + w * 0.36} ${y + archH * 0.4} ${x + w / 2} ${y + 6} C ${x + w * 0.64} ${y + archH * 0.4} ${x + w * 0.88} ${y + archH * 0.5} ${x + w * 0.92} ${bodyY}" fill="none" stroke="${P.iron}" stroke-width="5"/>`
    + `<circle cx="${x + w * 0.5}" cy="${f(y + archH * 0.52)}" r="${f(Math.min(w * 0.1, 16))}" fill="none" stroke="${P.iron}" stroke-width="5"/><circle cx="${x + w * 0.5}" cy="${f(y + archH * 0.52)}" r="${f(Math.min(w * 0.04, 6))}" fill="${P.gold}"/>`;
  return `<clipPath id="${id}"><path d="${shape}"/></clipPath>
<g clip-path="url(#${id})">${skyBands(sky, x, y, w, h)}${garden}${glassPane(x, y, w, h, { wash: 0.16 })}</g>
${bars}<path d="${shape}" fill="none" stroke="${P.iron}" stroke-width="12"/><path d="${shape}" transform="translate(-3 0)" fill="none" stroke="${P.cream}" stroke-width="1.8" opacity=".7"/>`;
}

export function roomScene(chapter, w, h, { sky = null, extra = '' } = {}) {
  const T = THEMES[chapter] || THEMES[1];
  const rnd = rng(chapter * 31 + 7);
  const landscape = w > h;
  const skyName = sky || T.sky;
  const wallY = landscape ? h * 0.5 : h * 0.34;
  const floorY = landscape ? h * 0.8 : h * 0.745;
  const bayW = landscape ? Math.max(150, w / 6.4) : Math.max(150, w / 3);
  const nb = Math.ceil(w / bayW); const bw = w / nb;
  let bays = '';
  for (let i = 0; i < nb; i++) bays += bay(i * bw + 6, 6, bw - 12, wallY - 6, T, skyName, i, rnd);

  const dado = `<rect x="0" y="${f(wallY)}" width="${w}" height="${f(floorY - wallY)}" fill="url(#wallrep)"/>
<rect x="0" y="${f(wallY - 8)}" width="${w}" height="16" fill="${P.iron}"/><rect x="0" y="${f(wallY - 8)}" width="${w}" height="3" fill="${P.cream}" opacity=".65"/>
<path d="M 0 ${f(wallY + 6)} H ${w}" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/>
<rect x="0" y="${f(floorY - 14)}" width="${w}" height="14" fill="${P.iron}"/><rect x="0" y="${f(floorY - 14)}" width="${w}" height="3" fill="${P.indigoPale}" opacity=".5"/>`;
  const floor = `<rect x="0" y="${f(floorY)}" width="${w}" height="${f(h - floorY)}" fill="url(#floortile)"/><rect x="0" y="${f(floorY)}" width="${w}" height="${f((h - floorY) * 0.16)}" fill="${K}" opacity=".22"/>`;

  // the bench along the wall, with pots
  const benchY = floorY - 54; const bx0 = landscape ? 0 : 0;
  let pots = '';
  const spec = chapter === 1 ? ['tomato', 'fern', 'lettuce', 'bean', 'mint', 'tomato', 'marigold'] : chapter === 2 ? ['cactus', 'sunflower', 'snake', 'cactus', 'pelargonium', 'sunflower', 'snake'] : chapter === 3 ? ['fern', 'iris', 'fern', 'mint', 'iris', 'fern', 'burdock'] : chapter === 4 ? ['daisy', 'lavender', 'phlox', 'foxglove', 'daisy', 'lavender', 'honeysuckle'] : ['lavender', 'foxglove', 'daisy', 'phlox', 'lavender', 'honeysuckle', 'daisy'];
  const n = Math.ceil(w / 128);
  for (let i = 0; i < n; i++) pots += `<g transform="translate(${f(i * 128 + 60 + rnd() * 20)} ${f(benchY)}) scale(${f(0.8 + rnd() * 0.25)})">${potted(spec[i % spec.length], { stage: 3 + (i % 2), posture: 'happy' }, 54)}</g>`;
  const bench = `<rect x="${bx0}" y="${f(benchY)}" width="${w}" height="16" fill="${P.rust}"/><path d="M 0 ${f(benchY + 8)} H ${w}" stroke="${P.madderDk}" stroke-width="2"/>${[...Array(Math.ceil(w / 160))].map((_, i) => `<path d="M ${i * 160 + 40} ${f(benchY)} v 16" stroke="${P.madderDk}" stroke-width="2"/>`).join('')}<rect x="${bx0}" y="${f(benchY)}" width="${w}" height="16" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/>
<rect x="0" y="${f(benchY + 16)}" width="${w}" height="${f(floorY - benchY - 30)}" fill="${P.madderDk}" opacity=".5"/>`;

  // light: flat pale-gold bands
  let light = '';
  if (T.light === 'low' || T.light === 'hard') {
    const a = T.light === 'hard' ? 0.3 : 0.24;
    for (let i = 0; i < 3; i++) {
      const x = w * (0.04 + i * 0.3 + rnd() * 0.06); const ww = w * (T.light === 'hard' ? 0.1 : 0.07);
      light += `<path d="M ${f(x)} 0 h ${f(ww)} l ${f(w * 0.2)} ${f(h)} h ${f(-ww)} Z" fill="${P.goldPale}" opacity="${a}"/><path d="M ${f(x + ww * 0.4)} 0 h ${f(ww * 0.3)} l ${f(w * 0.2)} ${f(h)} h ${f(-ww * 0.3)} Z" fill="${P.goldPale}" opacity="${a * 0.6}"/>`;
    }
  }
  if (T.light === 'moon') light = `<path d="M ${f(w * 0.3)} 0 h ${f(w * 0.12)} l ${f(-w * 0.1)} ${f(h)} h ${f(-w * 0.14)} Z" fill="${P.indigoPale}" opacity=".16"/>`;
  const mist = T.mist ? `<g class="mist">${[0.3, 0.48, 0.62].map((t, i) => `<rect class="mistband m${i}" x="${f(-w * 0.2)}" y="${f(h * t)}" width="${f(w * 1.4)}" height="${f(18 + i * 8)}" rx="9" fill="${P.cream}" opacity=".26"/>`).join('')}</g>` : '';
  const rain = T.rain ? `<g class="rain">${[...Array(46)].map(() => { const x = rnd() * w; const y = rnd() * h * 1.1; return `<path d="M ${f(x)} ${f(y)} l -6 18" stroke="${P.indigoPale}" stroke-width="2" opacity=".45" stroke-linecap="round"/>`; }).join('')}</g>` : '';
  const moon = T.moon && skyName !== 'dawn' ? `<circle cx="${f(w * 0.78)}" cy="${f(wallY * 0.34)}" r="${f(Math.min(60, w * 0.07))}" fill="${P.cream}"/><circle cx="${f(w * 0.78)}" cy="${f(wallY * 0.34)}" r="${f(Math.min(72, w * 0.083))}" fill="none" stroke="${P.indigoPale}" stroke-width="3" opacity=".7"/>` : '';

  const hang = `<g filter="url(#wob)">${bays}</g>`;
  return `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" preserveAspectRatio="none">
${defs()}<defs>${repeatDef('wallrep', T.wall, 200, 250)}${tileDef('floortile', 56, ...T.floor)}</defs>
<rect width="${w}" height="${h}" fill="${P.indigo}"/>
${skyBands(skyName, 0, 0, w, wallY)}${moon}${hang}
${dado}${bench}<g filter="url(#wob2)">${pots}</g>${floor}${light}${mist}${rain}${extra}
</svg>`;
}
void [acanthus, flower8, bird, plant, pot, sorrel, ironFrame];
