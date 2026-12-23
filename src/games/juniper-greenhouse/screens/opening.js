// Six pictures and six lines: a parcel, a key, a letter, a door. Tap anywhere to go on; Skip is always there.
import { OPENING, UI } from '../lines.js';
import { layout, PLAQUE } from '../layout.js';
import { openingScene, OPENING_PANELS } from '../scenes/opening.js';
import { plaque, onPress, ribbon, html } from '../ui.js';

export function mount(ctx) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen opening'; ctx.stage.appendChild(el);
  let i = Math.max(0, Math.min(OPENING_PANELS - 1, S.openingAt || 0)); let done = false;
  const art = html('<div class="op-art"></div>'); el.appendChild(art);
  const rh = w > 600 ? 92 : 130;
  const rib = ribbon({ x: lay.safe.x0 + 8, y: lay.safe.y1 - rh, w: lay.safe.x1 - lay.safe.x0 - 16, h: rh }); el.appendChild(rib.el);
  rib.el.classList.add('big-line');
  const skip = plaque({ id: 'skip', label: UI.skip, ic: 'skip', rect: { x: lay.safe.x1 - 84, y: lay.safe.y0, w: 84, h: 84 }, cls: 'big' }); skip.dataset.r = 'skip';
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const dots = html(`<div class="dots" role="img" aria-label="Page ${i + 1} of ${OPENING_PANELS}"></div>`);
  dots.style.cssText = `left:${w / 2 - 70}px;top:${lay.safe.y0 + 6}px;width:140px`;
  el.append(skip, home, dots);
  function show() {
    art.innerHTML = openingScene(i, w, h);
    dots.innerHTML = [...Array(OPENING_PANELS)].map((_, k) => `<i class="${k === i ? 'on' : k < i ? 'past' : ''}"></i>`).join('');
    ctx.line(OPENING[i]);
    ctx.prepare(OPENING.slice(i + 1, i + 3));
    art.classList.remove('flip'); void art.offsetWidth; art.classList.add('flip');
  }
  const finish = () => {
    if (done) return; done = true;
    S.phase = 'play'; S.chapter = 1; S.puzzle = S.puzzle || 'p00'; S.openingAt = 0; ctx.save();
    ctx.go('chapter', { chapter: 1 });
  };
  const advance = () => { if (done) return; if (i >= OPENING_PANELS - 1) finish(); else { i += 1; ctx.cue('page'); show(); } };
  art.addEventListener('pointerup', advance);
  rib.el.addEventListener('pointerup', advance);
  onPress(skip, finish); onPress(home, () => ctx.home());
  show();
  return {
    el, ribbon: rib, info: () => ({ puzzleId: null }),
    next: () => { const r = skip.getBoundingClientRect(); return { type: 'tap', label: 'skip', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }; },
    unmount() { done = true; },
  };
  void PLAQUE;
}
