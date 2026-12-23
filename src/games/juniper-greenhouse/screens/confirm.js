// "Start a new game?" asked once, with a picture and a voice. Two equal picture buttons.
import { UI } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { plaque, onPress, ribbon, html, place } from '../ui.js';
import { P, OFF } from '../art/paint.js';
import { icon } from '../art/pieces.js';
import { bayArt } from '../scenes/conservatory.js';

export function mount(ctx) {
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen confirm'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(1, w, h));
  const cw = Math.min(w - 40, 560); const chh = Math.min(h * 0.5, 330);
  const card = html('<div class="ask-card"></div>'); place(card, { x: (w - cw) / 2, y: Math.max(lay.ribbon.y + lay.ribbon.h + 30, (h - chh) / 2 - 40), w: cw, h: chh });
  // the bay she has grown, wrapped up and put in a box; the patterns she kept stay hanging on the rail beside it
  const bay = bayArt(1, 3, { x: 22, y: 14, w: 104, h: 118 }, { id: 'cfm', marks: {} }).svg;
  card.innerHTML = `<svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="${P.indigo}"/><rect x="4" y="4" width="292" height="142" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 6" stroke-linecap="round"/>${bay}<path d="M 138 74 h 22 m -8 -8 l 8 8 l -8 8" stroke="${P.goldPale}" stroke-width="4" fill="none" stroke-linecap="round"/><g transform="translate(168 52)"><path d="M 0 24 H 70 V 80 H 0 Z" fill="${P.rust}" stroke="${P.ink}" stroke-width="3"/><path d="M -4 14 H 74 V 28 H -4 Z" fill="${P.madder}" stroke="${P.ink}" stroke-width="3"/><path d="M 35 14 V 80" stroke="${P.gold}" stroke-width="6"/><path d="M 20 4 q 15 -14 30 0 q -15 8 -30 0" fill="${P.gold}" stroke="${P.ink}" stroke-width="2.4"/></g><g transform="translate(262 22)"><path d="M -18 0 H 18" stroke="${P.gold}" stroke-width="5" stroke-linecap="round"/><path d="M -10 2 V 8 M 10 2 V 8" stroke="${P.goldPale}" stroke-width="2.4"/><rect x="-14" y="8" width="28" height="34" fill="${P.cream}" stroke="${P.ink}" stroke-width="2.4"/><path d="M -8 34 C -10 22 -2 16 8 16 C 8 26 2 34 -8 34 Z" fill="${P.olive}"/></g></svg>`;
  el.appendChild(card);
  const rib = ribbon({ x: lay.ribbon.x, y: lay.ribbon.y, w: lay.ribbon.w, h: lay.ribbon.h }); el.appendChild(rib.el);
  const by = card.offsetTop + chh + 24;
  const no = plaque({ id: 'no', label: UI.no.replace(', ', ',\n'), aria: UI.no, ic: 'gate', rect: { x: Math.round(w / 2 - 12 - 150), y: Math.round(Math.min(by, h - 130)), w: 150, h: 110 }, cls: 'big wide' });
  const yes = plaque({ id: 'yes', label: UI.yes.replace(', ', ',\n'), aria: UI.yes, ic: 'packet', rect: { x: Math.round(w / 2 + 12), y: Math.round(Math.min(by, h - 130)), w: 150, h: 110 }, cls: 'big wide' });
  no.dataset.r = 'no'; yes.dataset.r = 'yes';
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  el.append(no, yes, home);
  onPress(no, () => ctx.go('title', {}));
  onPress(yes, () => { ctx.newGame(); ctx.go('title', {}); });
  onPress(home, () => ctx.home());
  ctx.line(UI.newAsk);
  void [icon, OFF];
  return { el, ribbon: rib, info: () => ({}), unmount() {} };
}
