// The title picture: the whole conservatory at dawn, the name lettered into an iron and gold sign hung
// over the doors, a thrush on the sign, brambles in the corners and a lawn to stand on.
import { P, OFF, f, skyBands, defs, rng } from '../art/paint.js';
import { acanthus, acanthusSpray, bird, flower8, glassPane, tileDef } from '../art/motifs.js';
import { potted } from '../art/plants.js';

const K = P.ink; const I = P.iron;

function gableRoof(x, y, w, h, panes = 6) {
  // a pitched glass roof as a triangle with iron ribs and pale panes
  const d = `M ${f(x)} ${f(y + h)} L ${f(x + w / 2)} ${f(y)} L ${f(x + w)} ${f(y + h)} Z`;
  let ribs = '';
  for (let i = 1; i < panes; i++) { const t = i / panes; ribs += `<path d="M ${f(x + w * t)} ${f(y + h)} L ${f(x + w / 2)} ${f(y)}" stroke="${I}" stroke-width="3"/>`; }
  return `<path d="${d}" fill="${P.sage}" opacity=".55"/><path d="${d}" fill="${P.cream}" opacity=".18"/>${ribs}<path d="${d}" fill="none" stroke="${I}" stroke-width="8" stroke-linejoin="round"/><path d="M ${f(x + 6)} ${f(y + h - 4)} L ${f(x + w / 2 - 3)} ${f(y + 8)}" stroke="${P.cream}" stroke-width="2" opacity=".7"/>`;
}
function wing(x, y, w, h, flip) {
  // body with three tall arched windows under a gable
  const roofH = h * 0.34; const bodyY = y + roofH; const bodyH = h - roofH;
  let s = `<rect x="${f(x)}" y="${f(bodyY)}" width="${f(w)}" height="${f(bodyH)}" fill="${P.indigo2}"/>`;
  const n = 3; const ww = w / n;
  for (let i = 0; i < n; i++) {
    const wx = x + i * ww + ww * 0.14; const wwid = ww * 0.72; const wy = bodyY + bodyH * 0.1; const wh = bodyH * 0.74;
    const arch = `M ${f(wx)} ${f(wy + wh)} V ${f(wy + wwid * 0.5)} A ${f(wwid / 2)} ${f(wwid / 2)} 0 0 1 ${f(wx + wwid)} ${f(wy + wwid * 0.5)} V ${f(wy + wh)} Z`;
    s += `<path d="${arch}" fill="${P.sage}" opacity=".6"/><path d="${arch}" fill="${P.cream}" opacity=".2"/><path d="M ${f(wx + wwid / 2)} ${f(wy)} V ${f(wy + wh)} M ${f(wx)} ${f(wy + wh * 0.55)} H ${f(wx + wwid)}" stroke="${I}" stroke-width="3.4"/><path d="${arch}" fill="none" stroke="${I}" stroke-width="6"/><path d="M ${f(wx + 6)} ${f(wy + wh - 6)} L ${f(wx + 6)} ${f(wy + wwid * 0.5)}" stroke="${P.cream}" stroke-width="2" opacity=".55"/>`;
    s += `<g transform="translate(${f(wx + wwid / 2)} ${f(wy + wh - 4)}) scale(${f(wwid / 120)})">${potted(['fern', 'tomato', 'daisy'][(i + (flip ? 1 : 0)) % 3], { stage: 3 }, 54)}</g>`;
  }
  s += `<rect x="${f(x)}" y="${f(bodyY)}" width="${f(w)}" height="${f(bodyH)}" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.6"/>`;
  s += gableRoof(x - 6, y, w + 12, roofH, 7);
  s += `<path d="M ${f(x)} ${f(bodyY + bodyH * 0.92)} H ${f(x + w)}" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
  return s;
}
function dome(cx, y, w, h) {
  const rx = w / 2; const base = y + h;
  const clip = `M ${f(cx - rx)} ${f(base)} V ${f(y + h * 0.5)} A ${f(rx)} ${f(h * 0.55)} 0 0 1 ${f(cx + rx)} ${f(y + h * 0.5)} V ${f(base)} Z`;
  let ribs = '';
  for (let i = -3; i <= 3; i++) { const t = i / 3.5; ribs += `<path d="M ${f(cx + t * rx)} ${f(base)} V ${f(y + h * 0.5)} C ${f(cx + t * rx)} ${f(y + h * 0.1)} ${f(cx + t * rx * 0.4)} ${f(y - 4)} ${f(cx)} ${f(y - 8)}" fill="none" stroke="${I}" stroke-width="${i === 0 ? 5 : 3.2}"/>`; }
  for (let k = 1; k <= 3; k++) ribs += `<path d="M ${f(cx - rx)} ${f(y + h * 0.5 + (k - 2) * h * 0.2)} H ${f(cx + rx)}" stroke="${I}" stroke-width="3" opacity=".8"/>`;
  const plants = [-0.6, -0.2, 0.2, 0.6].map((t, i) => `<g transform="translate(${f(cx + t * rx)} ${f(base - 4)}) scale(${f(w / 560)})">${potted(['sunflower', 'tomato', 'fern', 'bean'][i], { stage: 3 }, 54)}</g>`).join('');
  return `<path d="${clip}" fill="${P.indigo}"/>${plants}<path d="${clip}" fill="${P.sage}" opacity=".5"/><path d="${clip}" fill="${P.cream}" opacity=".16"/>${ribs}<path d="${clip}" fill="none" stroke="${I}" stroke-width="9" stroke-linejoin="round"/><path d="M ${f(cx - rx + 8)} ${f(base - 8)} V ${f(y + h * 0.52)} Q ${f(cx - rx + 14)} ${f(y + h * 0.2)} ${f(cx - 10)} ${f(y + 4)}" fill="none" stroke="${P.cream}" stroke-width="2.4" opacity=".7"/><circle cx="${f(cx)}" cy="${f(y - 16)}" r="9" fill="${P.gold}" stroke="${K}" stroke-width="2.4"/><path d="M ${f(cx)} ${f(y - 8)} v 12" stroke="${I}" stroke-width="4"/>`;
}
function doors(cx, y, w, h) {
  const x = cx - w / 2;
  const arch = `M ${f(x)} ${f(y + h)} V ${f(y + w * 0.35)} C ${f(x)} ${f(y + w * 0.12)} ${f(cx - w * 0.2)} ${f(y + w * 0.08)} ${f(cx)} ${f(y - w * 0.12)} C ${f(cx + w * 0.2)} ${f(y + w * 0.08)} ${f(x + w)} ${f(y + w * 0.12)} ${f(x + w)} ${f(y + w * 0.35)} V ${f(y + h)} Z`;
  let panes = '';
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) panes += `<rect x="${f(x + 8 + i * (w / 2 - 4))}" y="${f(y + w * 0.3 + j * ((h - w * 0.3) / 3.1))}" width="${f(w / 2 - 12)}" height="${f((h - w * 0.3) / 3.1 - 8)}" fill="${P.sage}" opacity=".7"/>`;
  return `<path d="${arch}" fill="${P.indigo}"/>${panes}<path d="M ${f(cx)} ${f(y - w * 0.1)} V ${f(y + h)}" stroke="${I}" stroke-width="6"/><path d="${arch}" fill="none" stroke="${I}" stroke-width="12" stroke-linejoin="round"/><path d="${arch}" transform="translate(-4 0)" fill="none" stroke="${P.cream}" stroke-width="2" opacity=".6"/><path d="${arch}" transform="translate(11 -2) scale(.94 .96)" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/><circle cx="${f(cx - 14)}" cy="${f(y + h * 0.62)}" r="6" fill="${P.gold}" stroke="${K}" stroke-width="2"/><circle cx="${f(cx + 14)}" cy="${f(y + h * 0.62)}" r="6" fill="${P.gold}" stroke="${K}" stroke-width="2"/>`;
}

/** The sign, with the name lettered in. Returns { svg, rect } where rect is the sign's box. */
function sign(cx, y, w, h, line1, line2) {
  const x = cx - w / 2; const fs = Math.min(h * 0.4, w * 0.2);
  const plate = `M ${f(x)} ${f(y + 26)} Q ${f(x)} ${f(y)} ${f(x + 26)} ${f(y)} H ${f(x + w - 26)} Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + 26)} V ${f(y + h - 26)} Q ${f(x + w)} ${f(y + h)} ${f(x + w - 26)} ${f(y + h)} H ${f(x + 26)} Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - 26)} Z`;
  return `<g class="sign"><path d="M ${f(x + 40)} 0 V ${f(y + 6)} M ${f(x + w - 40)} 0 V ${f(y + 6)}" stroke="${I}" stroke-width="5" stroke-dasharray="14 6"/>
<path d="${plate}" transform="translate(6 8)" fill="${K}" opacity=".35"/><path d="${plate}" fill="${P.indigo}"/><path d="${plate}" fill="none" stroke="${I}" stroke-width="10" stroke-linejoin="round"/>
<path d="${plate}" transform="translate(${f(x * 0 + 0)} 0) scale(.955) translate(${f(x * 0.0475 + w * 0.0225)} ${f(y * 0.045 + h * 0.022)})" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="1.5 9" stroke-linecap="round"/>
${[[x + 14, y + 14], [x + w - 14, y + 14], [x + 14, y + h - 14], [x + w - 14, y + h - 14]].map(([a, b]) => `<circle cx="${f(a)}" cy="${f(b)}" r="8" fill="${P.gold}" stroke="${K}" stroke-width="2"/><circle cx="${f(a)}" cy="${f(b)}" r="3" fill="${K}"/>`).join('')}
<text x="${f(cx + 3)}" y="${f(y + h * 0.46 + 3)}" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="${f(fs)}" fill="${P.madderDk}" opacity=".85">${line1}</text>
<text x="${f(cx)}" y="${f(y + h * 0.46)}" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="${f(fs)}" fill="${P.cream}">${line1}</text>
<text x="${f(cx + 3)}" y="${f(y + h * 0.84 + 3)}" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="${f(fs)}" fill="${P.madderDk}" opacity=".85">${line2}</text>
<text x="${f(cx)}" y="${f(y + h * 0.84)}" text-anchor="middle" font-family="IM Fell English, Georgia, serif" font-size="${f(fs)}" fill="${P.cream}">${line2}</text></g>`;
}

export function titleScene(w, h) {
  const landscape = w > h; const rnd = rng(5);
  const cx = w / 2;
  const baseY = landscape ? h * 0.82 : h * 0.76;
  const hallW = landscape ? w * 0.44 : w * 0.62;
  const wingW = landscape ? w * 0.19 : w * 0.2;
  const wingH = landscape ? h * 0.4 : h * 0.22;
  const domeH = landscape ? h * 0.62 : h * 0.34;
  const domeY = baseY - domeH - (landscape ? h * 0.03 : h * 0.05);
  const sy = landscape ? 14 : h * 0.05;
  const sw = landscape ? Math.min(430, w * 0.42) : Math.min(560, w * 0.82); const sh = landscape ? 214 : 216;
  const signY = landscape ? h * 0.27 : h * 0.2;

  const sunX = landscape ? w * 0.14 : w * 0.16; const sunY = landscape ? h * 0.24 : h * 0.4;
  const sky = `${skyBands('dawn', 0, 0, w, baseY)}
<g>${[...Array(16)].map((_, k) => `<path d="M ${f(sunX)} ${f(sunY)} L ${f(sunX + Math.cos(k * 0.39) * w)} ${f(sunY + Math.sin(k * 0.39) * w)} L ${f(sunX + Math.cos(k * 0.39 + 0.12) * w)} ${f(sunY + Math.sin(k * 0.39 + 0.12) * w)} Z" fill="${P.goldPale}" opacity="${k % 2 ? 0.1 : 0.05}"/>`).join('')}</g>
<circle cx="${f(sunX)}" cy="${f(sunY)}" r="${f(Math.min(w, h) * 0.075)}" fill="${P.goldPale}"/><circle cx="${f(sunX)}" cy="${f(sunY)}" r="${f(Math.min(w, h) * 0.075)}" transform="${OFF}" fill="none" stroke="${P.gold}" stroke-width="3"/>
<g class="cloudbands">${[0.12, 0.24, 0.36].map((t, i) => `<rect x="${f(w * (0.05 + i * 0.3))}" y="${f(baseY * t)}" width="${f(w * 0.3)}" height="10" rx="5" fill="${P.cream}" opacity=".5"/>`).join('')}</g>
<path d="M 0 ${f(baseY - 40)} C ${f(w * 0.15)} ${f(baseY - 90)} ${f(w * 0.3)} ${f(baseY - 30)} ${f(w * 0.5)} ${f(baseY - 70)} S ${f(w * 0.85)} ${f(baseY - 100)} ${w} ${f(baseY - 50)} V ${f(baseY)} H 0 Z" fill="${K}" opacity=".2"/>`;

  const stoneY = baseY - 18;
  const house = `${wing(cx - hallW / 2 - wingW + 4, baseY - wingH - 18, wingW, wingH, false)}${wing(cx + hallW / 2 - 4, baseY - wingH - 18, wingW, wingH, true)}
${dome(cx, domeY, hallW, domeH)}
<rect x="${f(cx - hallW / 2 - wingW)}" y="${f(stoneY)}" width="${f(hallW + wingW * 2)}" height="22" fill="url(#stone)"/><rect x="${f(cx - hallW / 2 - wingW)}" y="${f(stoneY)}" width="${f(hallW + wingW * 2)}" height="22" transform="${OFF}" fill="none" stroke="${K}" stroke-width="2.4"/>
${doors(cx, baseY - (landscape ? h * 0.25 : h * 0.17), landscape ? w * 0.13 : w * 0.2, landscape ? h * 0.25 - 4 : h * 0.17 - 4)}
<path d="M ${f(cx - hallW * 0.2)} ${f(baseY - 4)} H ${f(cx + hallW * 0.2)} V ${f(baseY + 8)} H ${f(cx - hallW * 0.2)} Z" fill="${P.cream}" stroke="${K}" stroke-width="2.4"/>`;

  const lawnY = baseY;
  const lawn = `<rect x="0" y="${f(lawnY)}" width="${w}" height="${f(h - lawnY)}" fill="${P.olive}"/>
<path d="M ${f(cx - w * 0.07)} ${f(lawnY)} L ${f(cx - w * 0.22)} ${h} H ${f(cx + w * 0.22)} L ${f(cx + w * 0.07)} ${f(lawnY)} Z" fill="${P.goldPale}" opacity=".85"/>
<path d="M ${f(cx - w * 0.07)} ${f(lawnY)} L ${f(cx - w * 0.22)} ${h} M ${f(cx + w * 0.07)} ${f(lawnY)} L ${f(cx + w * 0.22)} ${h}" stroke="${K}" stroke-width="2.4" fill="none"/>
${[...Array(70)].map(() => { const x = rnd() * w; const y = lawnY + 10 + rnd() * (h - lawnY - 10); return `<path d="M ${f(x)} ${f(y)} l -3 -10 M ${f(x)} ${f(y)} l 0 -12 M ${f(x)} ${f(y)} l 3 -10" stroke="${P.oliveDk}" stroke-width="2.2" stroke-linecap="round" opacity=".85"/>`; }).join('')}
${[...Array(14)].map((_, i) => { const x = (i % 2 ? w * 0.04 : w * 0.7) + (i * 53 % 280) * (w < 800 ? 0.7 : 1); const y = lawnY + 30 + (i * 37 % 90); return x > cx - w * 0.2 && x < cx + w * 0.2 ? '' : flower8(x, y, 14, { ink: i % 3 ? 'cream' : 'madder', heart: 'gold' }); }).join('')}`;
  const corners = `${acanthusSpray(-10, h + 10, w * 0.26, -62, 'oliveDk')}${acanthusSpray(w + 10, h + 10, w * 0.26, 242, 'oliveDk', true)}${acanthus(-6, h * 0.1, w * 0.18, 40, 'oliveDk')}${acanthus(w + 6, h * 0.1, w * 0.18, 140, 'oliveDk', { flip: true })}`;
  const signSvg = sign(cx, signY, sw, sh, 'Juniper’s', 'Greenhouse');
  const thrush = bird(cx + sw * 0.34, signY - 12, 0.9, false);
  void sy;
  return {
    svg: `<svg class="room title-art" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${tileDef('stone', 22, P.indigo2, P.indigoPale, P.indigo, P.gold)}</defs>
<rect width="${w}" height="${h}" fill="${P.indigo}"/><g filter="url(#wob)">${sky}${house}</g>${signSvg}<g filter="url(#wob2)">${thrush}</g><g filter="url(#wob)">${lawn}${corners}</g></svg>`,
    sign: { x: cx - sw / 2, y: signY, w: sw, h: sh },
    door: { cx, y: baseY - (landscape ? h * 0.25 : h * 0.17), h: landscape ? h * 0.25 : h * 0.17 },
    lawnY, cx,
  };
}
void [glassPane];
