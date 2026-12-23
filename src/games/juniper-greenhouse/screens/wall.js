// The Pattern Wall: kept prints hung like wallpaper strips on rods. Tap one to hang it in the Potting Bay or lift it off.
import { PATTERN, UI } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { printSvg } from '../art/blocks.js';
import { P } from '../art/paint.js';
import { plaque, onPress, ribbon, place, html } from '../ui.js';

export function mount(ctx, { back = null } = {}) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen wall'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(1, w, h));
  const landscape = w > h; const cols = landscape ? 4 : 3; const rows = landscape ? 3 : 4;
  const top = lay.ribbon.y + lay.ribbon.h + 14; const aw = lay.safe.x1 - lay.safe.x0; const ah = lay.safe.y1 - top - 110;
  const cell = Math.floor(Math.min(aw / cols, ah / rows)) - 14;
  const gx = Math.round((w - (cell + 14) * cols + 14) / 2);
  let picked = -1; let lifted = null; let liftTimer = null; const rib = ribbon(lay.ribbon); el.appendChild(rib.el);
  const grid = html('<div class="wall-grid"></div>'); el.appendChild(grid);
  const bar = html('<div class="wall-bar"></div>'); el.appendChild(bar);
  function paint() {
    grid.replaceChildren(); bar.replaceChildren();
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols; const r = Math.floor(i / cols); const x = gx + c * (cell + 14); const y = top + r * (cell + 14);
      const d = document.createElement('div'); d.className = `strip${S.prints[i] ? ' has' : ''}${picked === i ? ' sel' : ''}${S.hung === i ? ' hung' : ''}`; place(d, { x, y, w: cell, h: cell });
      d.innerHTML = S.prints[i] ? printSvg(S.prints[i], cell, { id: `w${i}` }) : `<div class="rod"></div>`;
      if (S.prints[i]) { d.dataset.r = `print-${i}`; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `print ${i + 1}`); d.addEventListener('pointerup', () => { picked = picked === i ? -1 : i; ctx.cue('note'); paint(); }); }
      grid.appendChild(d);
    }
    if (lifted) {
      const b = plaque({ id: 'undo', label: 'Put it\nback', ic: 'back', rect: { x: Math.round(w / 2 - 66), y: lay.safe.y1 - 96, w: 132, h: 96 }, cls: 'big wide' }); b.dataset.r = 'undo'; bar.appendChild(b);
      onPress(b, () => { const l = lifted; lifted = null; clearTimeout(liftTimer); S.prints.splice(l.at, 0, l.pr); if (l.hung) S.hung = l.at; else if (S.hung >= l.at) S.hung += 1; ctx.save(); ctx.cue('tuck'); paint(); });
    }
    if (picked >= 0) {
      const mk = (id, label, ic, fn, k) => { const b = plaque({ id, label, ic, rect: { x: Math.round(w / 2 - 190 + k * 132), y: lay.safe.y1 - 96, w: 120, h: 96 }, cls: 'big wide' }); b.dataset.r = id; bar.appendChild(b); onPress(b, fn); };
      mk('hang', UI.hang, 'wall', () => { S.hung = S.hung === picked ? -1 : picked; ctx.save(); ctx.line(PATTERN.saved, { speak: false }); picked = -1; paint(); }, 0);
      mk('edit', 'Press more', 'ink', () => ctx.go('pattern', { edit: picked, back }), 1);
      mk('lift', PATTERN.tools.erase, 'erase', () => { lifted = { pr: S.prints[picked], at: picked, hung: S.hung === picked }; clearTimeout(liftTimer); liftTimer = setTimeout(() => { lifted = null; paint(); }, 12000); S.prints.splice(picked, 1); if (S.hung === picked) S.hung = -1; else if (S.hung > picked) S.hung -= 1; picked = -1; ctx.save(); ctx.line(PATTERN.lift, { speak: false }); paint(); }, 2);
    }
  }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const bk = plaque({ id: 'back', label: 'Pattern\ntable', ic: 'ink', rect: { x: lay.safe.x0, y: lay.safe.y1 - 84, w: 120, h: 84 }, cls: 'wide' }); bk.dataset.r = 'close';
  el.append(home, bk); onPress(home, () => ctx.home()); onPress(bk, () => ctx.go('pattern', { back }));
  ctx.line(PATTERN.tools.wall, { speak: false }); paint();
  void P;
  return { el, ribbon: rib, info: () => ({}), unmount() { clearTimeout(liftTimer); } };
}
