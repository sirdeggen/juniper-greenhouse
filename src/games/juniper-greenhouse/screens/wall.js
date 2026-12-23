// The Pattern Wall: kept prints hung like wallpaper strips on rods. Tap one to hang it in the Potting Bay, take it down, or press more on it. Nothing she kept is ever thrown away.
import { PATTERN, UI } from '../lines.js';
import { layout } from '../layout.js';
import { repeatDef, tileDef } from '../art/motifs.js';
import { defs } from '../art/paint.js';
import { printSvg } from '../art/blocks.js';
import { P } from '../art/paint.js';
import { plaque, onPress, ribbon, place, html } from '../ui.js';

export function mount(ctx, { back = null } = {}) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen wall'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('wallpaper', 'wall', 200, 250)}${tileDef('wallfloor', 56, P.indigo2, P.cream, P.indigo, P.gold)}</defs><rect width="${w}" height="${h}" fill="url(#wallpaper)"/><rect width="${w}" height="${h}" fill="${P.ink}" opacity=".3"/><rect x="0" y="${h - 130}" width="${w}" height="130" fill="url(#wallfloor)"/><rect x="0" y="${h - 144}" width="${w}" height="14" fill="${P.iron}"/></svg>`);
  const landscape = w > h; const cols = landscape ? 4 : 3; const rows = landscape ? 3 : 4;
  const top = lay.ribbon.y + lay.ribbon.h + 14; const aw = lay.safe.x1 - lay.safe.x0; const ah = lay.safe.y1 - top - 110;
  const cell = Math.floor(Math.min(aw / cols, ah / rows)) - 14;
  const gx = Math.round((w - (cell + 14) * cols + 14) / 2);
  let picked = -1; const rib = ribbon(lay.ribbon); el.appendChild(rib.el);
  const grid = html('<div class="wall-grid"></div>'); el.appendChild(grid);
  const bar = html('<div class="wall-bar"></div>'); el.appendChild(bar);
  function paint() {
    grid.replaceChildren(); bar.replaceChildren();
    // a brass rail for every row; each strip hangs from it on two cords
    for (let r = 0; r < rows; r++) {
      const y = top + r * (cell + 14) - 10;
      const rail = html(`<svg class="wall-rail" viewBox="0 0 ${w} 20" width="${w}" height="20" aria-hidden="true"><rect x="0" y="6" width="${w}" height="8" fill="${P.gold}"/><rect x="0" y="6" width="${w}" height="3" fill="${P.goldPale}"/><rect x="0" y="6" width="${w}" height="8" transform="translate(1.4 .9)" fill="none" stroke="${P.ink}" stroke-width="2"/>${[0, 1].map((k) => `<circle cx="${k ? w - 20 : 20}" cy="10" r="9" fill="${P.gold}" stroke="${P.ink}" stroke-width="2.4"/>`).join('')}</svg>`);
      rail.style.cssText = `position:absolute;left:0;top:${y}px`; grid.appendChild(rail);
    }
    for (let i = 0; i < cols * rows; i++) {
      const c = i % cols; const r = Math.floor(i / cols); const x = gx + c * (cell + 14); const y = top + r * (cell + 14);
      const d = document.createElement('div'); d.className = `strip${S.prints[i] ? ' has' : ''}${picked === i ? ' sel' : ''}${S.hung === i ? ' hung' : ''}`; place(d, { x, y, w: cell, h: cell });
      const cords = `<svg class="cords" viewBox="0 0 ${cell} 22" width="${cell}" height="22" aria-hidden="true"><path d="M ${cell * 0.22} 0 V 22 M ${cell * 0.78} 0 V 22" stroke="${P.goldPale}" stroke-width="3"/><circle cx="${cell * 0.22}" cy="3" r="5" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.6"/><circle cx="${cell * 0.78}" cy="3" r="5" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.6"/></svg>`;
      d.innerHTML = S.prints[i] ? `${cords}${printSvg(S.prints[i], cell, { id: `w${i}` })}${S.hung === i ? `<span class="hung-tag">Hung in the bay</span>` : ''}` : `${cords}<svg class="empty-slot" viewBox="0 0 100 100" aria-hidden="true"><rect x="8" y="8" width="84" height="84" fill="${P.cream}" opacity=".28"/><rect x="8" y="8" width="84" height="84" fill="none" stroke="${P.goldPale}" stroke-width="3" stroke-dasharray="7 7" stroke-linecap="round" opacity=".85"/><path d="M 50 36 V 64 M 36 50 H 64" stroke="${P.goldPale}" stroke-width="4" stroke-linecap="round" opacity=".8"/></svg>`;
      if (S.prints[i]) { d.dataset.r = `print-${i}`; d.setAttribute('role', 'button'); d.setAttribute('aria-label', `print ${i + 1}`); d.addEventListener('pointerup', () => { picked = picked === i ? -1 : i; ctx.cue('note'); paint(); }); }
      grid.appendChild(d);
    }
    if (picked >= 0) {
      const mk = (id, label, ic, fn, k) => { const b = plaque({ id, label, ic, rect: { x: Math.round(w / 2 - 190 + k * 132), y: lay.safe.y1 - 96, w: 120, h: 96 }, cls: 'big wide' }); b.dataset.r = id; bar.appendChild(b); onPress(b, fn); };
      mk('hang', S.hung === picked ? PATTERN.takeDown : UI.hang, 'wall', () => { S.hung = S.hung === picked ? -1 : picked; ctx.save(); ctx.line(PATTERN.saved, { speak: false }); picked = -1; paint(); }, 0);
      mk('edit', 'Press more', 'ink', () => ctx.go('pattern', { edit: picked, back }), 1);
    }
  }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const bk = plaque({ id: 'back', label: 'Pattern\ntable', ic: 'ink', rect: { x: lay.safe.x0, y: lay.safe.y1 - 96, w: 132, h: 96 }, cls: 'big wide' }); bk.dataset.r = 'close';
  el.append(home, bk); onPress(home, () => ctx.home()); onPress(bk, () => ctx.go('pattern', { back }));
  ctx.line(PATTERN.tools.wall, { speak: false }); paint();
  void P;
  return { el, ribbon: rib, info: () => ({}), unmount() {} };
}
