// The title: the conservatory at dawn with the name lettered into its sign. Begin (or Continue with where
// she was, and New game), Visit the greenhouse once a bay has begun to wake, Free play, and the grown-ups.
import { UI, OPENING } from '../lines.js';
import { whereLine } from '../save.js';
import { titleScene } from '../scenes/title.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { P } from '../art/paint.js';
import { layout } from '../layout.js';
import { plaque, onPress, place, html } from '../ui.js';
import { icon } from '../art/pieces.js';

const keyArt = `<g transform="translate(150 188) rotate(28)"><circle cx="0" cy="0" r="14" fill="none" stroke="${P.ink}" stroke-width="9"/><circle cx="0" cy="0" r="14" fill="none" stroke="${P.madder}" stroke-width="5"/><path d="M 12 6 L 52 32" stroke="${P.ink}" stroke-width="9" stroke-linecap="round"/><path d="M 12 6 L 52 32" stroke="${P.gold}" stroke-width="4.5" stroke-linecap="round"/><path d="M 38 24 l 6 -8 M 46 29 l 6 -8" stroke="${P.gold}" stroke-width="4.5" stroke-linecap="round"/></g>`;

export function mount(ctx) {
  const S = ctx.session; const { w, h } = ctx.size(); const ins = ctx.insets();
  const lay = layout(w, h, ins, { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen title'; ctx.stage.appendChild(el);
  const scene = titleScene(w, h);
  el.insertAdjacentHTML('beforeend', scene.svg);

  // the buttons: one row on the lawn, wrapping to two on a narrow screen
  const items = [];
  const started = S.started;
  const visit = started && S.done.p01;
  items.push({ id: 'grownups', label: UI.grownups, ic: 'key', w: 128, h: 84, act: () => ctx.go('grownups', {}) });
  if (visit) items.push({ id: 'visit', label: 'Visit the\ngreenhouse', aria: UI.visit, ic: 'eye', w: 128, h: 84, act: () => ctx.go('rest', { chapter: Math.max(1, Math.min(5, S.chapter)), visit: true }) });
  items.push({ id: started ? 'continue' : 'begin', label: started ? UI.cont : UI.begin, ic: 'door', w: 168, h: 108, primary: true, act: () => (started ? doContinue() : doBegin()) });
  if (started) items.push({ id: 'newGame', label: UI.newGame, ic: 'leaf', w: 128, h: 84, act: () => ctx.go('confirm', {}) });
  items.push({ id: 'freePlay', label: UI.freePlay, ic: 'ink', w: 128, h: 84, act: () => ctx.go('pattern', {}) });

  const gap = 12; const maxW = w - lay.safe.x0 * 2;
  const rows = [[]]; let rw = 0;
  for (const it of items) { if (rw + it.w + gap > maxW && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(it); rw += it.w + gap; }
  const rowH = (r) => Math.max(...r.map((i) => i.h));
  let y = lay.safe.y1; const placed = [];
  for (let k = rows.length - 1; k >= 0; k--) {
    const r = rows[k]; const rwid = r.reduce((a, i) => a + i.w, 0) + gap * (r.length - 1);
    let x = (w - rwid) / 2; const top = y - rowH(r);
    for (const it of r) { placed.push({ it, rect: { x: Math.round(x), y: Math.round(top + (rowH(r) - it.h)), w: it.w, h: it.h } }); x += it.w + gap; }
    y = top - gap;
  }
  const rowTop = y + gap;
  for (const { it, rect } of placed) {
    const b = plaque({ id: it.id, label: it.label, aria: it.aria || it.label, ic: it.ic, rect, cls: it.primary ? 'big primary' : 'wide' });
    b.dataset.r = it.id; el.appendChild(b); onPress(b, it.act);
    if (it.primary && started) {
      const cap = html(`<div class="caption">${whereLine(S)}</div>`); el.appendChild(cap);
      cap.style.left = `${rect.x + rect.w / 2}px`; cap.style.top = `${rect.y - 30}px`;
    }
  }

  // Audrey with the key, and Sorrel
  const landscape = w > h; const ah = Math.round(h * (landscape ? 0.36 : 0.3)); const aw = ah * 0.625;
  const feet = Math.min(rowTop + 6, h - lay.safe.y0 * 0.2);
  const ax = landscape ? scene.cx - w * 0.3 - aw / 2 : lay.safe.x0 + 8;
  const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); place(aud, { x: ax - 30 * s, y: feet - ah - 10 * s, w: 260 * s, h: 330 * s });
  aud.innerHTML = `<svg viewBox="-30 -10 260 330" aria-hidden="true">${PEOPLE.audrey('idle', 0)}${keyArt}</svg>`;
  const ss = ah * 0.44 / 190;
  const sor = html('<div class="actor sorrel"></div>'); place(sor, { x: ax + aw * (landscape ? 0.95 : 0.5) - 20 * ss, y: feet - 124 * ss, w: 260 * ss, h: 140 * ss });
  sor.innerHTML = `<svg viewBox="-110 -60 260 140" aria-hidden="true">${sorrel('idle')}</svg>`;
  el.append(aud, sor);

  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const voice = plaque({ id: 'voice', label: 'Voice', aria: S.settings.voice ? UI.voiceOn : UI.voiceOff, ic: S.settings.voice ? 'voiceOn' : 'voiceOff', rect: lay.sound }); voice.dataset.r = 'voice';
  const sound = plaque({ id: 'sound', label: 'Sound', aria: S.settings.sound ? UI.soundOn : UI.soundOff, ic: S.settings.sound ? 'soundOn' : 'soundOff', rect: lay.diary }); sound.dataset.r = 'sound';
  el.append(home, voice, sound);
  onPress(home, () => ctx.home());
  onPress(voice, () => { const on = ctx.toggleVoice(); voice.querySelector('.ic').outerHTML = icon(on ? 'voiceOn' : 'voiceOff'); });
  onPress(sound, () => { const on = ctx.toggleSound(); sound.querySelector('.ic').outerHTML = icon(on ? 'soundOn' : 'soundOff'); });

  function doBegin() {
    S.started = true; S.phase = 'opening'; S.chapter = 1; S.puzzle = 'p00'; ctx.save();
    ctx.go('opening', {});
  }
  function doContinue() {
    if (S.phase === 'opening') ctx.go('opening', {});
    else if (S.phase === 'rest') ctx.go('rest', { chapter: S.chapter });
    else if (S.phase === 'ending') ctx.go('ending', {});
    else if (S.phase === 'done' || !S.puzzle) ctx.go('rest', { chapter: 5, visit: true });
    else if (!S.cur && S.puzzle === 'p07' && !S.choices.tonic) ctx.go('chapter', { chapter: 3 });
    else ctx.go('puzzle', { id: S.puzzle });
  }
  ctx.bed(1);
  ctx.prepare([UI.newAsk, ...OPENING.slice(0, 3)]);
  return { el, info: () => ({}), unmount() {} };
}
