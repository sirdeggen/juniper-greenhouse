// A chapter card: the place at its hour, the name lettered on a hanging plaque, two lines. It waits for her: a Go plaque after the second line, or a tap.
import { CHAPTERS } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { P, OFF, f } from '../art/paint.js';
import { place, html, ribbon, plaque, onPress } from '../ui.js';
import { UI } from '../lines.js';
import { PUZZLE_LINES } from '../lines.js';

const NUMS = ['one', 'two', 'three', 'four', 'five'];
// Five cards, five compositions: where the sign hangs, which side Audrey stands, and what she is doing.
const CARD = [
  { sx: 0.5, sy: 0.17, side: 'left', pose: 'wave', prop: null },
  { sx: 0.64, sy: 0.27, side: 'left', pose: 'point', prop: null },
  { sx: 0.5, sy: 0.36, side: 'right', pose: 'hold', prop: 'can' },
  { sx: 0.4, sy: 0.2, side: 'right', pose: 'reach', prop: null },
  { sx: 0.5, sy: 0.14, side: 'left', pose: 'thinking', prop: null },
];
export function mount(ctx, { chapter }) {
  const S = ctx.session; const C = CHAPTERS[chapter - 1]; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = `screen card ch${chapter}`; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(chapter, w, h));
  const cfg = CARD[chapter - 1]; const land = w > h;
  const pw = Math.min(w - 48, land ? 560 : 620); const ph = land ? 180 : 200; const px = Math.max(16, Math.min(w - pw - 16, (land ? cfg.sx : 0.5) * w - pw / 2)); const py = Math.max(lay.home.y + lay.home.h + 30, h * (land ? cfg.sy : [0.2, 0.3, 0.36, 0.24, 0.17][chapter - 1]));
  const plate = `M 4 ${ph - 4} V 30 Q 4 4 30 4 H ${pw - 30} Q ${pw - 4} 4 ${pw - 4} 30 V ${ph - 4} Z`;
  const sign = html('<div class="chapter-sign"></div>'); place(sign, { x: px, y: py, w: pw, h: ph });
  sign.innerHTML = `<svg viewBox="0 0 ${pw} ${ph}" width="${pw}" height="${ph}" aria-hidden="true"><path d="M 50 -${py} V 8 M ${pw - 50} -${py} V 8" stroke="${P.iron}" stroke-width="5" stroke-dasharray="14 6"/><path d="${plate}" transform="translate(6 8)" fill="${P.ink}" opacity=".35"/><path d="${plate}" fill="${P.indigo}"/><path d="${plate}" fill="none" stroke="${P.iron}" stroke-width="10"/><path d="${plate}" transform="translate(12 12) scale(${f((pw - 24) / pw)} ${f((ph - 24) / ph)})" fill="none" stroke="${P.gold}" stroke-width="3" stroke-dasharray="1.5 9" stroke-linecap="round"/><text x="${pw / 2}" y="52" text-anchor="middle" font-family="Andika, sans-serif" font-weight="700" font-size="22" letter-spacing="3" fill="${P.goldPale}">CHAPTER ${NUMS[chapter - 1].toUpperCase()}</text><text x="${pw / 2 + 3}" y="${ph * 0.72 + 3}" text-anchor="middle" font-family="IM Fell English, serif" font-size="${f(Math.min(66, pw / (C.name.length * 0.56)))}" fill="${P.madderDk}" opacity=".9">${C.name}</text><text x="${pw / 2}" y="${ph * 0.72}" text-anchor="middle" font-family="IM Fell English, serif" font-size="${f(Math.min(66, pw / (C.name.length * 0.56)))}" fill="${P.cream}">${C.name}</text></svg>`;
  el.appendChild(sign);
  const ah = Math.round(h * (w > h ? 0.38 : 0.26)); const s = ah / 320;
  const right = cfg.side === 'right'; const aw = ah * 0.625;
  const axl = right ? lay.safe.x1 - aw - 10 : lay.safe.x0 + 10;
  const aud = html('<div class="actor audrey"></div>'); place(aud, { x: axl - 30 * s, y: lay.safe.y1 - ah - 10 * s, w: 260 * s, h: 330 * s });
  aud.innerHTML = `<svg viewBox="-30 -10 260 330">${PEOPLE.audrey(cfg.pose, right ? -1 : 1, cfg.prop)}</svg>`;
  const ss = ah * 0.44 / 190; const sor = html('<div class="actor sorrel"></div>'); place(sor, { x: (right ? axl - ah * 0.46 : axl + aw * 0.78) - 20 * ss, y: lay.safe.y1 - 124 * ss, w: 260 * ss, h: 140 * ss });
  sor.innerHTML = `<svg viewBox="-110 -60 260 140">${sorrel('idle')}</svg>`;
  el.append(aud, sor);
  const rh = 76; const rx0 = lay.safe.x0 + (w > h && !right ? ah * 1.05 : 0); const rx1 = lay.safe.x1 - (w > h && right ? ah * 1.05 : 0);
  const ribY = lay.safe.y1 - rh - (w > h ? 0 : ah + 20); const rib = ribbon({ x: rx0, y: ribY, w: rx1 - rx0, h: rh });
  el.appendChild(rib.el);
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home'; el.appendChild(home);
  onPress(home, () => ctx.home());
  ctx.cue('chapter'); ctx.bed(chapter);
  ctx.line(C.intro[0]);
  const goBtn = plaque({ id: 'go', label: UI.go, ic: 'play', rect: { x: right ? lay.safe.x0 + 8 : lay.safe.x1 - 128, y: ribY - 108, w: 120, h: 96 }, cls: 'big wide' }); goBtn.dataset.r = 'go'; goBtn.style.visibility = 'hidden';
  el.appendChild(goBtn);
  let timer = setTimeout(() => { ctx.line(C.intro[1]); goBtn.style.visibility = ''; }, 2300);
  let gone = false;
  const next = () => {
    if (gone) return; gone = true; clearTimeout(timer);
    S.phase = 'play'; S.chapter = chapter; ctx.save();
    if (chapter === 3 && !S.choices.tonic) ctx.go('choice', { which: 'tonic' });
    else ctx.go('puzzle', { id: S.puzzle || (chapter === 1 ? 'p00' : 'p04') });
  };
  onPress(goBtn, next);
  el.addEventListener('pointerup', (e) => { if (!e.target.closest('.plaque')) next(); });
  ctx.prepare([C.intro[1], PUZZLE_LINES[S.puzzle || 'p00']?.prompt, ...(C.rest || [])]);
  return { el, ribbon: rib, info: () => ({}), next: () => ({ type: 'tap', label: 'card', from: { x: Math.round(w / 2), y: Math.round(h * 0.5) } }), unmount() { gone = true; clearTimeout(timer); } };
}
