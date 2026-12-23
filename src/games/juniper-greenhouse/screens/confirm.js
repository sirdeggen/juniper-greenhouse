// "Start a new game?" asked once, with a picture and a voice. Two equal picture buttons.
import { UI } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { plaque, onPress, ribbon, html, place } from '../ui.js';
import { P, OFF } from '../art/paint.js';
import { icon } from '../art/pieces.js';

export function mount(ctx) {
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen confirm'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(1, w, h));
  const cw = Math.min(w - 40, 560); const chh = Math.min(h * 0.5, 330);
  const card = html('<div class="ask-card"></div>'); place(card, { x: (w - cw) / 2, y: Math.max(lay.ribbon.y + lay.ribbon.h + 30, (h - chh) / 2 - 40), w: cw, h: chh });
  card.innerHTML = `<svg viewBox="0 0 300 150" aria-hidden="true"><rect width="300" height="150" fill="${P.indigo}"/><g transform="translate(64 20)"><path d="M 0 100 V 30 Q 0 0 30 0 Q 60 0 60 30 V 100 Z" fill="${P.sage}" opacity=".6" stroke="${P.ink}" stroke-width="3"/><path d="M 30 0 V 100 M 0 50 H 60" stroke="${P.iron}" stroke-width="4"/></g><g transform="translate(176 36)"><path d="M 0 0 H 70 V 90 H 0 Z" fill="${P.cream}" stroke="${P.ink}" stroke-width="3"/><path d="M 0 0 L 35 30 L 70 0" fill="none" stroke="${P.ink}" stroke-width="2.4"/><circle cx="35" cy="30" r="9" fill="${P.madder}" stroke="${P.ink}" stroke-width="2"/></g><path d="M 140 70 h 20 m -8 -8 l 8 8 l -8 8" stroke="${P.goldPale}" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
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
