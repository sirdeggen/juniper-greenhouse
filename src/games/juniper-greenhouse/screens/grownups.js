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
  const pw = lay.compact ? w - 32 : Math.min(w - 40, 760); const top = lay.home.y + lay.home.h + (lay.compact ? 8 : 16); const ph = lay.compact ? lay.safe.y1 - top : h - top - 20;
  const pg = html('<div class="gu-page"></div>'); place(pg, { x: (w - pw) / 2, y: top, w: pw, h: ph });
  pg.innerHTML = `<h2>${esc(UI.title)}</h2><p><b>What it teaches.</b> ${esc(GROWNUPS.teaches)}</p><p><b>To talk about.</b> ${esc(GROWNUPS.ask)}</p><p><b>Away from the screen.</b> ${esc(GROWNUPS.doAway)}</p><p class="small">${esc(GROWNUPS.notes)}</p><p class="small">${esc(GROWNUPS.credit)} ${esc(VOICE_CREDIT)}</p>`;
  const jar = `<svg class="gu-jar" viewBox="0 0 300 150" aria-hidden="true"><rect x="96" y="14" width="108" height="128" rx="14" fill="${P.sage}" opacity=".45" stroke="${P.ink}" stroke-width="3"/><rect x="100" y="66" width="100" height="72" fill="${P.cream}" opacity=".85"/><path d="M 100 76 h 100 M 100 96 h 100 M 100 116 h 100" stroke="${P.sage}" stroke-width="2"/><ellipse cx="152" cy="108" rx="9" ry="6" fill="${P.rust}" stroke="${P.ink}" stroke-width="2"/><path d="M 148 112 C 140 124 146 132 140 138 M 150 114 l 10 14" stroke="${P.cream}" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M 154 104 C 150 80 160 60 152 36" stroke="${P.olive}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M 152 40 C 130 30 124 48 134 54 C 144 54 150 48 152 40 Z M 152 40 C 174 28 182 46 172 54 C 162 54 154 48 152 40 Z" fill="${P.oliveLt}" stroke="${P.ink}" stroke-width="2.2"/><path d="M 90 14 h 120" stroke="${P.rust}" stroke-width="8" stroke-linecap="round"/><path d="M 236 30 h 36 M 236 52 h 28 M 236 74 h 36" stroke="${P.gold}" stroke-width="3" stroke-linecap="round"/><path d="M 28 30 h 36 M 36 52 h 28 M 28 74 h 36" stroke="${P.gold}" stroke-width="3" stroke-linecap="round"/><text x="150" y="146" text-anchor="middle" font-family="Andika" font-weight="700" font-size="16" fill="${P.indigo}"></text></svg>`;
  pg.insertAdjacentHTML('beforeend', jar);
  el.appendChild(pg);
  // every word of the page stays on the page: the type shrinks a little before anything would be cut
  for (let k = 1; k >= 0.6 && (pg.scrollHeight > pg.clientHeight + 1 || pg.scrollWidth > pg.clientWidth + 1); k -= 0.04) pg.style.setProperty('--k', k.toFixed(2));
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const bk = plaque({ id: 'back', label: UI.toTitle, ic: 'door', rect: { x: lay.home.x + lay.home.w + 12, y: lay.home.y, w: 120, h: lay.home.h }, cls: 'wide' }); bk.dataset.r = 'close';
  el.append(home, bk); onPress(home, () => ctx.home()); onPress(bk, () => ctx.go('title', {}));
  return { el, info: () => ({}), unmount() {} };
}
