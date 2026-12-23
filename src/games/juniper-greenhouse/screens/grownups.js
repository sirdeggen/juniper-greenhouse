// A plain printed page for the grown-ups: what the game teaches, one question, one thing to do away from the screen.
import { GROWNUPS, UI } from '../lines.js';
import { VOICE_CREDIT } from '../../../sound.js';
import { layout } from '../layout.js';
import { P, defs } from '../art/paint.js';
import { repeatDef } from '../art/motifs.js';
import { plaque, onPress, html, place, esc } from '../ui.js';

export function mount(ctx) {
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen grownups'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('gdesk', 'wall', 200, 250)}</defs><rect width="${w}" height="${h}" fill="url(#gdesk)"/><rect width="${w}" height="${h}" fill="${P.ink}" opacity=".4"/></svg>`);
  const pw = Math.min(w - 40, 760); const top = lay.home.y + lay.home.h + 16; const ph = h - top - 20;
  const pg = html('<div class="gu-page"></div>'); place(pg, { x: (w - pw) / 2, y: top, w: pw, h: ph });
  pg.innerHTML = `<h2>${esc(UI.title)}</h2><p><b>What it teaches.</b> ${esc(GROWNUPS.teaches)}</p><p><b>To talk about.</b> ${esc(GROWNUPS.ask)}</p><p><b>Away from the screen.</b> ${esc(GROWNUPS.doAway)}</p><p class="small">${esc(GROWNUPS.notes)}</p><p class="small">${esc(GROWNUPS.credit)} ${esc(VOICE_CREDIT)}</p>`;
  el.appendChild(pg);
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const bk = plaque({ id: 'back', label: UI.toTitle, ic: 'door', rect: { x: lay.home.x + 84, y: lay.home.y, w: 120, h: 72 }, cls: 'wide' }); bk.dataset.r = 'close';
  el.append(home, bk); onPress(home, () => ctx.home()); onPress(bk, () => ctx.go('title', {}));
  return { el, info: () => ({}), unmount() {} };
}
