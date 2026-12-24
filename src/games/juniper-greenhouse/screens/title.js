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

  // the buttons: the main door plaque with where she was written on it, the small ones in rows under it
  const items = [];
  const started = S.started;
  const visit = started && S.done.p01;
  const narrow = w <= h; const landscape = w > h;
  const small = [];
  small.push({ id: 'grownups', label: UI.grownups, ic: 'key', act: () => ctx.go('grownups', {}) });
  if (visit) small.push({ id: 'visit', label: 'Visit the\ngreenhouse', aria: UI.visit, ic: 'eye', act: () => ctx.go('rest', { chapter: Math.max(1, Math.min(5, S.chapter)), visit: true }) });
  if (started) small.push({ id: 'newGame', label: UI.newGame, ic: 'leaf', act: () => ctx.go('confirm', {}) });
  small.push({ id: 'freePlay', label: UI.freePlay, ic: 'ink', act: () => ctx.go('pattern', {}) });
  const main = { id: started ? 'continue' : 'begin', label: started ? UI.cont : UI.begin, sub: started ? whereLine(S) : null, ic: 'door', primary: true, act: () => (started ? doContinue() : doBegin()) };
  const comp = lay.compact; const gap = comp ? 8 : 12; const maxW = lay.safe.x1 - lay.safe.x0;
  const placed = []; let y = lay.safe.y1 - 14; // the row stands a little off the frame, on a calm strip of tile
  const tight = comp && w < 760; const smW = comp ? (tight ? 96 : 112) : 128; const mainW = started ? (tight ? 208 : 252) : 168; const smH = comp ? 64 : 84; // two-line labels need 64 px of plaque
  const rowTotal = mainW + smW * small.length + gap * small.length;
  if (rowTotal <= maxW) {
    // one row: small, main, small (the main one in the middle), wrapping to two rows when the screen is narrow
    const order = [...small.slice(0, Math.ceil(small.length / 2)), main, ...small.slice(Math.ceil(small.length / 2))];
    const mw = mainW; const mh = comp ? (started ? 76 : 64) : started ? 118 : 108;
    const row = order.map((it) => ({ it, w: it.primary ? mw : smW, h: it.primary ? mh : smH }));
    const tot = row.reduce((a2, r) => a2 + r.w, 0) + gap * (row.length - 1);
    let x = (w - tot) / 2; const top = y - mh;
    for (const r of row) { placed.push({ it: r.it, rect: { x: Math.round(x), y: Math.round(top + (mh - r.h)), w: r.w, h: r.h } }); x += r.w + gap; }
    y = top - gap;
  } else {
    // a phone: the main plaque alone on the bottom row, the small ones in even rows above it
    const mw = Math.min(260, maxW); const mh = started ? 120 : 108;
    placed.push({ it: main, rect: { x: Math.round((w - mw) / 2), y: y - mh, w: mw, h: mh } }); y -= mh + gap;
    const perRow = small.length > 3 ? Math.ceil(small.length / 2) : small.length; const rowsN = Math.ceil(small.length / perRow);
    const sw = Math.min(150, Math.floor((maxW - gap * (perRow - 1)) / perRow));
    for (let k = rowsN - 1; k >= 0; k--) {
      const r = small.slice(k * perRow, (k + 1) * perRow); const tot = r.length * sw + gap * (r.length - 1); let x = (w - tot) / 2;
      for (const it of r) { placed.push({ it, rect: { x: Math.round(x), y: y - 84, w: sw, h: 84 } }); x += sw + gap; }
      y -= 84 + gap;
    }
  }
  const rowTop = y + gap;
  const scene = titleScene(w, h, { print: S.hung >= 0 ? S.prints[S.hung] : null, band: Math.round(h - rowTop + 16), compact: comp, rowTop });
  el.insertAdjacentHTML('afterbegin', scene.svg);
  void items;
  for (const { it, rect } of placed) {
    const b = plaque({ id: it.id, label: it.label, sub: it.sub, aria: it.aria || it.label, ic: it.ic, rect, cls: it.primary ? 'big primary' : 'wide' });
    b.dataset.r = it.id; el.appendChild(b); onPress(b, it.act);
  }

  // Audrey with the key, and Sorrel. On a wide screen they stand on the lawn at the side; on a phone they stand
  // in front of the doors, so that neither of them touches the sign.
  const feet = narrow ? scene.lawnY + h * 0.07 : rowTop - 24;
  const ah = Math.round(h * (landscape ? 0.36 : narrow ? 0.19 : 0.3)); const aw = ah * 0.625;
  const ax = landscape ? scene.cx - w * 0.3 - aw / 2 : narrow ? scene.cx - aw - 4 : lay.safe.x0 + 8;
  const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); place(aud, { x: ax - 30 * s, y: feet - ah - 10 * s, w: 260 * s, h: 330 * s });
  aud.innerHTML = `<svg viewBox="-30 -10 260 330" aria-hidden="true">${PEOPLE.audrey('idle', 0)}${keyArt}</svg>`;
  const ss = ah * 0.44 / 190;
  const sor = html('<div class="actor sorrel"></div>'); place(sor, { x: narrow ? scene.cx + 6 - 20 * ss : ax + aw * (landscape ? 0.95 : 0.9) - 20 * ss, y: feet - 124 * ss, w: 260 * ss, h: 140 * ss });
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
