// The seed diary: a cloth-bound book that is exactly as thick as what she has done, plus the one next torn
// page. Each mended page holds her pressed plant and Grandmother Rue's line; any page can be visited again.
import { UI, LETTER, PUZZLE_LINES, END_CARD, FACTS } from '../lines.js';
import { layout } from '../layout.js';
import { PUZZLE_IDS, byId } from '../judge.js';
import { pressedPanel, PRESSED } from '../art/page.js';
import { PEOPLE } from '../art/characters.js';
import { P, OFF, f, defs } from '../art/paint.js';
import { repeatDef, acanthus, flower8 } from '../art/motifs.js';
import { plant } from '../art/plants.js';
import { plaque, onPress, place, html, esc } from '../ui.js';

export function mount(ctx, { page = null, back = null } = {}) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen diary'; ctx.stage.appendChild(el);
  const landscape = w > h;
  const doneIds = PUZZLE_IDS.filter((id) => S.done[id]);
  const next = PUZZLE_IDS.find((id) => !S.done[id]) || null;
  const pages = ['title', ...doneIds, ...(next ? [next] : ['last'])];
  // she opens it on the page she mended last (or the letter, before any), not on the closing page
  const lastDone = doneIds.length ? doneIds[doneIds.length - 1] : 'title';
  let i = page && pages.includes(page) ? pages.indexOf(page) : pages.indexOf(lastDone);
  el.insertAdjacentHTML('beforeend', `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('deskrep', 'wall', 200, 250)}</defs><rect width="${w}" height="${h}" fill="${P.indigo}"/><rect width="${w}" height="${h}" fill="url(#deskrep)" opacity=".7"/><rect width="${w}" height="${h}" fill="${P.ink}" opacity=".35"/></svg>`);
  const bookW = Math.min(w - 40, landscape ? 940 : 700); const bookH = Math.min(h - (landscape ? 210 : 330), landscape ? 520 : 760);
  const bx = Math.round((w - bookW) / 2); const by = Math.round(lay.home.y + lay.home.h + 20);
  const book = html('<div class="book"></div>'); place(book, { x: bx, y: by, w: bookW, h: bookH }); el.appendChild(book);
  const plant8 = (sp) => `<svg viewBox="-70 -140 140 160" aria-hidden="true"><g>${plant(sp, { stage: 4 })}</g></svg>`;
  function paint() {
    const id = pages[i]; const half = landscape ? Math.round(bookW / 2) - 30 : bookW - 50;
    const left = html('<div class="pg left"></div>'); const right = html('<div class="pg right"></div>');
    const ph = landscape ? bookH - 50 : Math.round(bookH * 0.5) - 20;
    if (id === 'title') {
      left.innerHTML = `<div class="portrait" style="height:${ph}px"><svg viewBox="-20 -10 240 330" aria-hidden="true">${PEOPLE.rue('glad', 0)}</svg></div>`;
      right.innerHTML = `<div class="letter">${LETTER.map((l, k) => `<p class="${k === 0 || k === LETTER.length - 1 ? 'sal' : ''}">${esc(l)}</p>`).join('')}</div>`;
      const old = Object.entries(S.legacy?.sold || {}).filter(([, n]) => n > 0).map(([k]) => k);
      if (old.length) right.innerHTML += `<div class="endpapers"><span>${UI.endpapers}</span>${old.map((k) => plant8(k)).join('')}</div>`;
    } else if (id === 'last') {
      left.innerHTML = `<div class="pressed" style="height:${ph}px">${pressedPanel('p15', half, ph, { corners: 4 })}</div>`;
      right.innerHTML = `<p class="margin">${esc('A garden is made of care and time.')}</p><p class="card1">${esc(END_CARD[0])}</p><p class="card2">${esc(END_CARD[1])}</p><div class="sprig">${['hollyhock', 'foxglove', 'sunflower', 'lavender', 'daisy'].map((k) => plant8(k)).join('')}</div>`;
    } else if (S.done[id]) {
      const L = PUZZLE_LINES[id]; const n = PUZZLE_IDS.indexOf(id);
      left.innerHTML = `<div class="pressed" style="height:${ph}px">${pressedPanel(id, half, ph, { corners: 4 })}</div>`;
      let extra = '';
      if (id === 'p14' && S.sols.p14) extra = `<ul class="found">${['light', 'water', 'soil'].map((k) => `<li>${esc(UI[k])}: ${S.sols.p14.pins[k] ? esc(UI.pinMatters) : esc(UI.pinNot)}</li>`).join('')}</ul>`;
      right.innerHTML = `<div class="num">${n === 0 ? 'The first page' : `Page ${n}`}</div><p class="margin" data-say="${esc(L.diary)}">${esc(L.diary)}</p>${extra}<p class="fact">${esc(FACTS[PRESSED[id]] || '')}</p><div class="sprig">${plant8(PRESSED[id])}</div>`;
      right.insertAdjacentHTML('beforeend', '<div class="visitslot"></div>');
    } else {
      left.innerHTML = `<div class="stub" style="height:${ph}px"><div class="torn"></div></div>`;
      right.innerHTML = `<div class="num">${PUZZLE_IDS.indexOf(id) === 0 ? 'The first page' : `Page ${PUZZLE_IDS.indexOf(id)}`}</div><p class="margin dim">${esc(PUZZLE_LINES[id].prompt)}</p><div class="visitslot"></div>`;
    }
    book.replaceChildren(left, landscape ? right : right);
    book.classList.toggle('single', !landscape);
    // the page foot: visit / mend
    const slot = book.querySelector('.visitslot');
    if (slot) {
      const mend = !S.done[id];
      const b = plaque({ id: mend ? 'mend' : 'visit', label: (mend ? UI.mendPage : UI.visitPage).replace(' this', '\nthis'), aria: mend ? UI.mendPage : UI.visitPage, ic: mend ? 'hint' : 'eye', rect: { x: 0, y: 0, w: 150, h: 96 }, cls: 'big wide inpage' });
      b.dataset.r = mend ? 'mend' : 'visit'; slot.appendChild(b);
      onPress(b, () => ctx.go('puzzle', { id, replay: !mend }));
    }
    book.querySelector('.margin')?.addEventListener('pointerup', (e) => { const t = e.currentTarget.dataset.say; if (t) ctx.line(t, { ribbon: false }); });
    prev.classList.toggle('is-off', i === 0); nextB.classList.toggle('is-off', i === pages.length - 1);
    dots.textContent = `${i + 1} / ${pages.length}`;
    if (id !== 'title' && id !== 'last' && S.done[id]) ctx.line(PUZZLE_LINES[id].diary, { ribbon: false });
  }
  const arrowY = by + bookH + 14;
  const prev = plaque({ id: 'prev', label: 'Back', ic: 'back', rect: { x: bx, y: arrowY, w: 96, h: 96 }, cls: 'big' }); prev.dataset.r = 'prev';
  const nextB = plaque({ id: 'nextpage', label: 'Turn', ic: 'skip', rect: { x: bx + bookW - 96, y: arrowY, w: 96, h: 96 }, cls: 'big' }); nextB.dataset.r = 'nextpage';
  const dots = html('<div class="pagecount"></div>'); place(dots, { x: w / 2 - 60, y: arrowY + 30, w: 120, h: 30 });
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const bk = plaque({ id: 'back', label: UI.backToBay.replace(' to the', ' to\nthe'), aria: UI.backToBay, ic: 'door', rect: { x: lay.home.x + 84, y: lay.home.y, w: 180, h: 72 }, cls: 'wide' }); bk.dataset.r = 'close';
  el.append(prev, nextB, dots, home, bk);
  onPress(prev, () => { if (i > 0) { i -= 1; ctx.cue('page'); paint(); } }, { repeat: true });
  onPress(nextB, () => { if (i < pages.length - 1) { i += 1; ctx.cue('page'); paint(); } }, { repeat: true });
  onPress(home, () => ctx.home());
  onPress(bk, () => { const b = back || { screen: S.phase === 'rest' ? 'rest' : 'title', params: {} }; ctx.go(b.screen, b.params || {}); });
  ctx.hush(); paint();
  void [acanthus, flower8, byId, OFF, f];
  return { el, info: () => ({}), unmount() {} };
}
