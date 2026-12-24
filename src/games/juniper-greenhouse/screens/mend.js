// A torn page of the diary is mended with the plant she just grew: the stub slides, the pressed plant
// lowers with a soft thud, paper corners fold on. Then one quiet button.
import { PUZZLE_LINES, UI } from '../lines.js';
import { pressedPanel } from '../art/page.js';
import { PUZZLE_IDS } from '../judge.js';
import { plaque, onPress, place, html } from '../ui.js';
import { P } from '../art/paint.js';

export function mendPage(ctx, el, p, { replay = false, onDone } = {}) {
  const { w, h } = ctx.size(); const L = PUZZLE_LINES[p.id];
  const land = w > h; const cmp = land && h < 520; const pw = Math.min(w - 40, land ? 680 : 560); const ph = land ? Math.min(h * (cmp ? 0.66 : 0.62), 420) : Math.min(h * (w < 600 ? 0.66 : 0.58), w < 600 ? 620 : 560);
  const wide = pw > 600;
  const box = html('<div class="mend" role="dialog" aria-label="Diary page"></div>');
  const panelW = wide ? Math.round(pw * (cmp ? 0.36 : 0.52)) : Math.round(pw * 0.86); // a phone on its side: the words get the room
  const panelH = wide ? ph - 52 : Math.round(ph * (w < 600 ? 0.42 : 0.56));
  const n = PUZZLE_IDS.indexOf(p.id);
  box.innerHTML = `<div class="mend-page${wide ? ' wide' : ''}" style="width:${pw}px;height:${ph}px${cmp ? ";margin-bottom:56px" : ""}">
<div class="mend-stub"></div>
<div class="mend-art" style="width:${panelW}px;height:${panelH}px">${pressedPanel(p.id, panelW, panelH, { corners: 0, plantDrop: 40 })}</div>
<div class="mend-text"><div class="mend-num">${n === 0 ? 'The first page' : `Page ${n}`}</div><p class="mend-line">${L.diary}</p><div class="mend-mended">${UI.mended}</div></div></div>`;
  el.appendChild(box);
  // the words of the page always fit it: the type shrinks a little before anything would be cut
  if (cmp || w < 600) { // a phone: the words of the page always fit it, the type shrinks a little before anything would be cut
    const pg = box.querySelector('.mend-page'); const tx = box.querySelector('.mend-text');
    const first = tx.querySelector('.mend-num'); const last = tx.querySelector('.mend-mended'); // the words themselves, not the box that stretches under them
    const over = () => { const g = pg.getBoundingClientRect(); return last.getBoundingClientRect().bottom > g.bottom - 30 || first.getBoundingClientRect().top < g.top + 14; };
    for (let k = 1; k >= 0.55 && over(); k -= 0.04) pg.style.setProperty('--k', k.toFixed(2));
  }
  ctx.cue('page');
  let k = 0; const steps = [0, 1, 2, 3, 4];
  const art = box.querySelector('.mend-art');
  const corners = () => { art.innerHTML = pressedPanel(p.id, panelW, panelH, { corners: k, plantDrop: 0 }); };
  setTimeout(corners, 150);
  for (const s of steps.slice(1)) setTimeout(() => { k = s; corners(); }, 900 + s * 160);
  // the one plaque hangs from the bottom edge of the page, in the middle: 84 px, the main thing to press
  const pageEl = box.querySelector('.mend-page'); const gw = 132; const gh = cmp ? 64 : 92;
  const go = plaque({ id: 'go', label: UI.go, ic: 'play', rect: { x: Math.round(pw / 2 - gw / 2), y: ph - 14, w: gw, h: gh }, cls: 'big primary' });
  go.dataset.r = 'go'; go.style.opacity = '0'; go.style.zIndex = '82';
  pageEl.appendChild(go);
  setTimeout(() => { go.style.opacity = '1'; ctx.say(L.diary); }, 1500);
  onPress(go, () => { if (go.style.opacity === '1') onDone?.(); });
  void [place, P];
  return box;
}
