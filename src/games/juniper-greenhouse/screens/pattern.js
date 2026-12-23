// Free play: the Pattern Table. Press carved blocks of leaf, flower, bird, berry and vine onto a cloth that
// repeats like wallpaper. Every block and ink is there from the start. Keep a print and it hangs on the wall.
import { PATTERN, UI } from '../lines.js';
import { layout } from '../layout.js';
import { roomScene } from '../scenes/room.js';
import { BLOCKS, TILE, stamp, lift, change, freshPrint, cleanMotif, wrap, MAX_MOTIFS, MAX_PRINTS } from '../pattern.js';
import { blockArt, printSvg, GROUND_COL, INK_COL } from '../art/blocks.js';
import { P } from '../art/paint.js';
import { plaque, onPress, ribbon, place, html, pieceEl } from '../ui.js';
import { createDnd } from '../board.js';
import { icon } from '../art/pieces.js';

export function mount(ctx, { back = null, edit = null } = {}) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen pattern'; ctx.stage.appendChild(el);
  el.insertAdjacentHTML('beforeend', roomScene(1, w, h));
  const landscape = w > h;
  let pr = edit != null && S.prints[edit] ? structuredClone(S.prints[edit]) : S.draft ? structuredClone(S.draft) : freshPrint(3);
  let ink = 1; let sel = -1; let active = null;
  const top = landscape ? lay.safe.y0 + 96 : lay.ribbon.y + lay.ribbon.h + 10; const bottom = lay.safe.y1 - 100;
  // one grid: blocks on the left margin, inks and cloths on the right margin, the cloth between them
  const railW = 84; const swW = 72 * 2 + 14; const gapX = 16;
  const availW = landscape ? lay.safe.x1 - swW - gapX - (lay.safe.x0 + railW + gapX) : w - 24;
  const side = Math.min(landscape ? bottom - top : w - 24, availW, landscape ? 640 : h * 0.46);
  const cloth = { x: landscape ? Math.round(lay.safe.x0 + railW + gapX + (availW - side) / 2) : Math.round((w - side) / 2), y: landscape ? top + Math.round((bottom - top - side) / 2) : top + 6, w: side, h: side };
  const clothEl = html('<div class="cloth" data-target="cloth" data-r="cloth"></div>'); place(clothEl, cloth); el.appendChild(clothEl);
  const layer = html('<div class="cloth-layer"></div>'); el.appendChild(layer);
  const rib = ribbon(lay.ribbon); el.appendChild(rib.el);
  // the cloth shows its own repeat: the tile in the middle and a faint edge of its neighbours all round
  const PAD = TILE * 0.18; const scale = side / (TILE + 2 * PAD); const ox = cloth.x + PAD * scale; const oy = cloth.y + PAD * scale;
  const rack = [];
  function paint() {
    clothEl.innerHTML = printSvg(pr, 0, { around: true, id: 'cl' });
    if (!pr.m.length) clothEl.insertAdjacentHTML('beforeend', `<svg viewBox="${-PAD} ${-PAD} ${TILE + 2 * PAD} ${TILE + 2 * PAD}" width="100%" height="100%" style="position:absolute;inset:0;pointer-events:none" aria-hidden="true"><g opacity=".4" transform="translate(${TILE / 2} ${TILE / 2})">${blockArt(0, ink, pr.g)}</g><path d="M ${TILE / 2} 0 V ${TILE} M 0 ${TILE / 2} H ${TILE}" stroke="${P.gold}" stroke-width="2" stroke-dasharray="2 12" opacity=".5" fill="none"/></svg>`);
    layer.replaceChildren();
    pr.m.forEach((m, i) => {
      const d = document.createElement('div'); d.className = `motif${sel === i ? ' sel' : ''}`; d.dataset.piece = `m${i}`; d.dataset.from = 'cloth'; d.dataset.r = `motif-${i}`;
      place(d, { x: ox + m[1] * scale - 40, y: oy + m[2] * scale - 40, w: 80, h: 80 });
      d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${BLOCKS[m[0]]} motif`); layer.appendChild(d);
    });
    if (sel >= 0 && pr.m[sel]) {
      const m = pr.m[sel]; const tabY = Math.max(cloth.y + 4, oy + m[2] * scale - 120);
      const tab = html('<div class="motif-tab"></div>'); place(tab, { x: Math.min(cloth.x + cloth.w - 3 * 76, Math.max(cloth.x, ox + m[1] * scale - 114)), y: tabY, w: 228, h: 72 }); layer.appendChild(tab);
      [['turn', 'turn', PATTERN.tools.turn], ['flip', 'flip', PATTERN.tools.flip], ['erase', 'erase', PATTERN.tools.erase]].forEach(([id, ic, lab], k) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rtool tabbtn'; b.dataset.r = `tab-${id}`; b.setAttribute('aria-label', lab); b.style.left = `${k * 76}px`; b.innerHTML = icon(ic);
        b.addEventListener('pointerdown', (e) => { e.stopPropagation(); tabAct(id); }); tab.appendChild(b);
      });
    }
    // the stamped motifs are drawn in the cloth svg; keep it light
    const preview = html('<div class="preview"></div>'); void preview;
    draft();
  }
  const draft = () => { S.draft = pr; ctx.saveSoon(); };
  // Back takes back the last thing she did, whatever it was (a stamp, a turn, a colour, a lifted motif)
  let history = [];
  const snap = () => { history = [...history.slice(-60), structuredClone(pr)]; };
  function tabAct(id) {
    if (sel < 0) return;
    snap();
    if (id === 'turn') pr = change(pr, sel, (m) => [m[0], m[1], m[2], (m[3] + 1) % 8, m[4], m[5]]);
    else if (id === 'flip') pr = change(pr, sel, (m) => [m[0], m[1], m[2], m[3], 1 - m[4], m[5]]);
    else { pr = lift(pr, sel); sel = -1; ctx.line(PATTERN.lift, { speak: false }); }
    ctx.cue('stamp'); paint();
  }
  const dnd = createDnd(el, {
    accept: (pid, tid) => tid === 'cloth' && (pid.startsWith('b') || pid.startsWith('m')),
    onDrop: (pid, from, tid, how) => {
      snap();
      const x = wrap(((how.x ?? cloth.x + side / 2) - ox) / scale); const y = wrap(((how.y ?? cloth.y + side / 2) - oy) / scale);
      if (pid.startsWith('b')) {
        if (pr.m.length >= MAX_MOTIFS) { ctx.line(PATTERN.full.replace('wall', 'cloth'), { speak: false }); return false; }
        pr = stamp(pr, [Number(pid.slice(1)), x, y, 0, 0, ink]); sel = pr.m.length - 1;
      } else { const i = Number(pid.slice(1)); pr = change(pr, i, (m) => [m[0], x, y, m[3], m[4], m[5]]); sel = i; }
      ctx.cue('stamp'); paint(); return true;
    },
    onTap: (pid) => { const i = Number(pid.slice(1)); sel = sel === i ? -1 : i; paint(); return true; },
    onTapTarget: (tid) => { if (tid === 'cloth' || tid == null) { /* nothing */ } },
  });
  // the rack of blocks (left), inks (right)
  const blockSize = 84; const rx = landscape ? lay.safe.x0 + 4 : cloth.x; const ry = landscape ? top + 10 : cloth.y + side + 14;
  BLOCKS.forEach((b, i) => {
    const r = landscape ? { x: rx, y: ry + i * (blockSize + 14), w: blockSize, h: blockSize } : { x: Math.round((w - (5 * 84 + 4 * 12)) / 2) + i * 96, y: ry, w: blockSize, h: blockSize };
    const pc = pieceEl({ id: `b${i}`, art: `<rect x="2" y="2" width="96" height="96" fill="${P.rust}" stroke="${P.ink}" stroke-width="4"/><g transform="translate(50 50) scale(.5)">${blockArt(i, ink, pr.g)}</g>`, rect: r, label: `${BLOCKS[i]} block`, cls: 'block' });
    pc.dataset.r = `block-${BLOCKS[i]}`; el.appendChild(pc); rack.push(pc);
  });
  const sw = (id, col, i, rect, onClick, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = `swatch${onClick.on ? ' on' : ''}`; b.dataset.r = id; b.setAttribute('aria-label', label); place(b, rect); b.style.background = col; b.addEventListener('pointerdown', (e) => { e.stopPropagation(); onClick(i); }); el.appendChild(b); };
  const ix = landscape ? lay.safe.x1 - swW : Math.round((w - (8 * 72 + 7 * 8)) / 2); const iy = landscape ? top + 10 : ry + 100;
  INK_COL.forEach((c, i) => sw(`ink-${i}`, c, i, landscape ? { x: ix, y: iy + i * 80, w: 72, h: 72 } : { x: ix + i * 80, y: iy, w: 72, h: 72 }, (k) => { ink = k; if (sel >= 0) { snap(); pr = change(pr, sel, (m) => [m[0], m[1], m[2], m[3], m[4], k]); } ctx.cue('note'); redo(); }, `ink ${i + 1}`));
  GROUND_COL.forEach((c, i) => sw(`ground-${i}`, c, i, landscape ? { x: ix + 86, y: iy + i * 80, w: 72, h: 72 } : { x: ix + (i + 4) * 80, y: iy, w: 72, h: 72 }, (k) => { snap(); pr = { ...pr, g: k }; ctx.cue('note'); redo(); }, `cloth ${i + 1}`));
  function redo() { rack.forEach((pc, i) => { pc.querySelector('g').innerHTML = blockArt(i, ink, pr.g); }); paint(); }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const undoB = plaque({ id: 'back', label: UI.undo, ic: 'back', rect: { x: lay.back.x, y: lay.safe.y1 - 84, w: 96, h: 84 }, cls: 'wide' }); undoB.dataset.r = 'back';
  const keep = plaque({ id: 'keep', label: PATTERN.tools.save, ic: 'save', rect: { x: lay.back.x - 120 - 12, y: lay.safe.y1 - 84, w: 120, h: 84 }, cls: 'wide' }); keep.dataset.r = 'keep';
  const wall = plaque({ id: 'wall', label: 'The pattern\nwall', aria: PATTERN.tools.wall, ic: 'wall', rect: { x: lay.back.x - 120 - 12 - 132 - 12, y: lay.safe.y1 - 84, w: 132, h: 84 }, cls: 'wide' }); wall.dataset.r = 'wall';
  const exit = plaque({ id: 'exit', label: UI.toTitle, ic: 'door', rect: { x: lay.safe.x0, y: lay.safe.y1 - 84, w: 120, h: 84 }, cls: 'wide' }); exit.dataset.r = 'close';
  el.append(home, exit, undoB, keep, wall);
  onPress(home, () => ctx.home());
  onPress(exit, () => { const b = back || { screen: 'title', params: {} }; ctx.go(b.screen, b.params || {}); });
  onPress(undoB, () => { if (!history.length) return; pr = history[history.length - 1]; history = history.slice(0, -1); sel = -1; ctx.cue('tuck'); redo(); }, { repeat: true });
  onPress(keep, () => {
    if (!pr.m.length) { ctx.line(PATTERN.empty, { speak: false }); return; }
    if (S.prints.length >= MAX_PRINTS && edit == null) { ctx.line(PATTERN.full); return; }
    if (edit != null) S.prints[edit] = structuredClone(pr); else S.prints.push(structuredClone(pr));
    S.draft = null; S.started = S.started; ctx.save(); ctx.cue('bell'); ctx.line(PATTERN.saved); pr = freshPrint(pr.g); history = []; sel = -1; edit = null; paint();
  });
  onPress(wall, () => { ctx.save(); ctx.go('wall', { back }); });
  ctx.line(PATTERN.prompt); ctx.bed(1);
  paint();
  void [cleanMotif, history];
  return { el, ribbon: rib, info: () => ({}), unmount() { dnd.destroy(); ctx.save(); } };
}
