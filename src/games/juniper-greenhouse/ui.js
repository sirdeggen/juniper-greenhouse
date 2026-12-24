// Small DOM helpers shared by every screen: placing things by rectangle, building plaques, ribbons
// and tray pieces, and binding presses.
import { bindPress } from '../../press.js';
import { plaqueBg, icon } from './art/pieces.js';

export const place = (el, r) => {
  if (!r) return el;
  el.style.left = `${r.x}px`; el.style.top = `${r.y}px`; el.style.width = `${r.w}px`; el.style.height = `${r.h}px`;
  return el;
};
export const html = (s) => { const t = document.createElement('template'); t.innerHTML = s.trim(); return t.content.firstElementChild; };
export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/** An iron plaque button: icon over a word. */
export function plaque({ id, label, ic, rect, cls = '', pointed = true, aria = null, sub = null }) {
  const b = document.createElement('button');
  b.type = 'button'; b.className = `plaque ${cls}${String(label).includes('\n') ? ' two' : ''}`; // two lines of words: a smaller icon on a short plaque b.dataset.id = id;
  b.setAttribute('aria-label', aria || (sub ? `${label}. ${sub}` : label));
  const lines = String(label).split('\n').map((l) => esc(l)).join('<br>');
  b.innerHTML = `${plaqueBg(rect?.w || 72, rect?.h || 72, pointed)}${icon(ic)}<span class="pl-word">${lines}</span>${sub ? `<span class="pl-sub">${esc(sub)}</span>` : ''}`;
  if (rect) place(b, rect);
  return b;
}
export function onPress(el, fn, opts) { bindPress(el, fn, opts); return el; }

/** The text ribbon. setText keeps an aria-live region in step. */
export function ribbon(rect) {
  const d = document.createElement('div');
  d.className = 'ribbon'; d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
  d.innerHTML = '<div class="rb-in"><span class="rb-text"></span></div>';
  place(d, rect);
  return { el: d, set(text) { d.querySelector('.rb-text').textContent = text || ''; d.classList.toggle('is-empty', !text); }, get text() { return d.querySelector('.rb-text').textContent; } };
}

/** A tray piece: an svg of art in a square, tagged for the drag controller. */
export function pieceEl({ id, from = 'tray', art, rect, cls = '', label = '', vb = '0 0 100 100' }) {
  const d = document.createElement('div');
  d.className = `piece ${cls}`; d.dataset.piece = id; d.dataset.from = from;
  if (label) d.setAttribute('aria-label', label);
  d.setAttribute('role', 'button'); d.tabIndex = 0;
  d.innerHTML = `<svg viewBox="${vb}" aria-hidden="true">${art}</svg>`;
  place(d, rect);
  return d;
}
