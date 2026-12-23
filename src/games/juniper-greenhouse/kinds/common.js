// Pieces shared by the kinds: the second board svg that sits under the iron frame, halos and ghosts.
import { P, OFF, f } from '../art/paint.js';
import { place, html } from '../ui.js';
import { centre } from '../screens/puzzle.js';
import { repeatDef } from '../art/motifs.js';
import { icon } from '../art/pieces.js';

export function innerSvg(kc) {
  let s = kc.host.querySelector('.binner');
  if (!s) {
    s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'binner'); s.setAttribute('aria-hidden', 'true');
    s.setAttribute('viewBox', `0 0 ${kc.lay.board.w} ${kc.lay.board.h}`);
    kc.host.insertBefore(s, kc.host.firstChild);
    const ground = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    ground.setAttribute('class', 'bground');
    ground.innerHTML = `<defs>${repeatDef('bg-rep', 'wall', 160, 200)}</defs><rect width="${kc.lay.board.w}" height="${kc.lay.board.h}" fill="url(#bg-rep)"/><rect width="${kc.lay.board.w}" height="${kc.lay.board.h}" fill="${P.indigo}" opacity=".58"/>`;
    s.appendChild(ground);
    const live = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    live.setAttribute('class', 'blive');
    s.appendChild(live);
  }
  return s;
}

/** A breathing halo round a place (hint level one). rect is relative to the board host. */
export function glowAt(kc, rect, { round = true } = {}) {
  const g = html('<div class="glow hint-mark"></div>');
  place(g, { x: rect.x - 6, y: rect.y - 6, w: rect.w + 12, h: rect.h + 12 });
  if (!round) g.style.borderRadius = '10px';
  kc.stagePieces.appendChild(g);
  return g;
}
/** A shadow of the piece that goes there (hint level two). */
export function ghostAt(kc, rect, art, vb = '0 0 100 100') {
  const g = html(`<div class="ghost hint-mark"><svg viewBox="${vb}" width="100%" height="100%">${art}</svg></div>`);
  place(g, rect);
  kc.stagePieces.appendChild(g);
  return g;
}
/** The part of the inner svg that is redrawn each time (the ground stays). */
export const live = (kc) => innerSvg(kc).querySelector('.blive');
export const clearMarks = (kc) => kc.host.querySelectorAll('.hint-mark').forEach((n) => n.remove());
export const hostRect = (kc) => kc.host.getBoundingClientRect();
/** Page-space centre of a rectangle given relative to the board host. */
export function pageCentre(kc, rect) { const h = hostRect(kc); return { x: Math.round(h.left + rect.x + rect.w / 2), y: Math.round(h.top + rect.y + rect.h / 2) }; }
export const trayCentre = (kc, id) => { const e = kc.trayEl.querySelector(`[data-piece="${id}"]`); return e ? centre(e) : null; };
export const shake = (kc, id) => { const t = kc.host.querySelector(`[data-target="${CSS.escape(String(id))}"]`); if (!t) return; t.classList.remove('shake'); void t.offsetWidth; t.classList.add('shake'); };
void [P, OFF, f];

/** A cream herbarium plate: paper, a faint printed repeat, a green rule and a gold dotted rule. */
let plateN = 0;
export function plate(x, y, w, h, { rep = true } = {}) {
  const id = `plate-rep-${++plateN}`;
  return `<defs>${repeatDef(id, 'paper', 150, 190)}</defs><rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${P.cream}"/>${rep ? `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="url(#${id})" opacity=".1"/>` : ''}
<rect x="${f(x + 6)}" y="${f(y + 6)}" width="${f(w - 12)}" height="${f(h - 12)}" fill="none" stroke="${P.olive}" stroke-width="2"/>
<rect x="${f(x + 11)}" y="${f(y + 11)}" width="${f(w - 22)}" height="${f(h - 22)}" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 7" stroke-linecap="round"/>
<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`;
}

/** A curved arrow on a piece that can be turned: it shows for a moment after the piece lands (a tap turns it). */
export function turnBadge(kc, rect, ms = 2600) {
  const b = html(`<div class="turn-badge hint-mark" aria-hidden="true">${icon('turn')}</div>`);
  const s = Math.max(40, Math.min(52, rect.w * 0.46));
  place(b, { x: rect.x + rect.w - s * 0.8, y: rect.y - s * 0.2, w: s, h: s });
  kc.stagePieces.appendChild(b);
  kc.later(() => b.remove(), ms);
  return b;
}
