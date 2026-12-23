// A chapter card: the place at its hour, the name lettered on a hanging plaque, two lines. Four seconds, or a tap.
import { CHAPTERS } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { P, OFF, f } from '../art/paint.js';
import { place, html, ribbon, plaque, onPress } from '../ui.js';
import { UI } from '../lines.js';
import { PUZZLE_LINES } from '../lines.js';

const NUMS = ['one', 'two', 'three', 'four', 'five'];
export function mount(ctx, { chapter }) {
  const S = ctx.session; const C = CHAPTERS[chapter - 1]; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = `screen card ch${chapter}`; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(chapter, w, h));
  const pw = Math.min(w - 48, 620); const ph = w > h ? 190 : 200; const px = (w - pw) / 2; const py = Math.max(lay.home.y + lay.home.h + 30, h * (w > h ? 0.18 : 0.2));
  const plate = `M 4 ${ph - 4} V 30 Q 4 4 30 4 H ${pw - 30} Q ${pw - 4} 4 ${pw - 4} 30 V ${ph - 4} Z`;
  const sign = html('<div class="chapter-sign"></div>'); place(sign, { x: px, y: py, w: pw, h: ph });
  sign.innerHTML = `<svg viewBox="0 0 ${pw} ${ph}" width="${pw}" height="${ph}" aria-hidden="true"><path d="M 50 -${py} V 8 M ${pw - 50} -${py} V 8" stroke="${P.iron}" stroke-width="5" stroke-dasharray="14 6"/><path d="${plate}" transform="translate(6 8)" fill="${P.ink}" opacity=".35"/><path d="${plate}" fill="${P.indigo}"/><path d="${plate}" fill="none" stroke="${P.iron}" stroke-width="10"/><path d="${plate}" transform="translate(12 12) scale(${f((pw - 24) / pw)} ${f((ph - 24) / ph)})" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="1.5 9" stroke-linecap="round"/><text x="${pw / 2}" y="52" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="22" letter-spacing="3" fill="${P.goldPale}">CHAPTER ${NUMS[chapter - 1].toUpperCase()}</text><text x="${pw / 2 + 3}" y="${ph * 0.72 + 3}" text-anchor="middle" font-family="IM Fell English, serif" font-size="${f(Math.min(66, pw / (C.name.length * 0.56)))}" fill="${P.madderDk}" opacity=".9">${C.name}</text><text x="${pw / 2}" y="${ph * 0.72}" text-anchor="middle" font-family="IM Fell English, serif" font-size="${f(Math.min(66, pw / (C.name.length * 0.56)))}" fill="${P.cream}">${C.name}</text></svg>`;
  el.appendChild(sign);
  const ah = Math.round(h * (w > h ? 0.38 : 0.26)); const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); place(aud, { x: lay.safe.x0 + 10 - 30 * s, y: lay.safe.y1 - ah - 10 * s, w: 260 * s, h: 330 * s });
  aud.innerHTML = `<svg viewBox="-30 -10 260 330">${PEOPLE.audrey('glad', 1)}</svg>`;
  const ss = ah * 0.44 / 190; const sor = html('<div class="actor sorrel"></div>'); place(sor, { x: lay.safe.x0 + ah * 0.62 - 20 * ss, y: lay.safe.y1 - 124 * ss, w: 260 * ss, h: 140 * ss });
  sor.innerHTML = `<svg viewBox="-110 -60 260 140">${sorrel('idle')}</svg>`;
  el.append(aud, sor);
  const rh = 76; const rib = ribbon({ x: lay.safe.x0 + (w > h ? ah * 0.9 : 0), y: lay.safe.y1 - rh - (w > h ? 0 : ah + 20), w: lay.safe.x1 - lay.safe.x0 - (w > h ? ah * 0.9 : 0), h: rh });
  el.appendChild(rib.el);
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home'; el.appendChild(home);
  onPress(home, () => ctx.home());
  ctx.cue('chapter'); ctx.bed(chapter);
  ctx.line(C.intro[0]);
  let timer = setTimeout(() => ctx.line(C.intro[1]), 2300);
  let gone = false;
  const next = () => {
    if (gone) return; gone = true; clearTimeout(timer); clearTimeout(auto);
    S.phase = 'play'; S.chapter = chapter; ctx.save();
    if (chapter === 3 && !S.choices.tonic) ctx.go('choice', { which: 'tonic' });
    else ctx.go('puzzle', { id: S.puzzle || (chapter === 1 ? 'p00' : 'p04') });
  };
  const auto = setTimeout(next, 5200);
  el.addEventListener('pointerup', (e) => { if (!e.target.closest('.plaque')) next(); });
  ctx.prepare([C.intro[1], PUZZLE_LINES[S.puzzle || 'p00']?.prompt, ...(C.rest || [])]);
  return { el, ribbon: rib, info: () => ({}), next: () => ({ type: 'tap', label: 'card', from: { x: Math.round(w / 2), y: Math.round(h * 0.5) } }), unmount() { gone = true; clearTimeout(timer); clearTimeout(auto); } };
}
