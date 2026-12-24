// Free play: the Pattern Table. Press carved blocks of leaf, flower, bird, berry and vine onto a cloth that
// repeats like wallpaper. Every block and ink is there from the start. Keep a print and it hangs on the wall.
import { PATTERN, UI } from '../lines.js';
import { layout } from '../layout.js';
import { patternLayout } from '../screenlayout.js';
import { roomScene } from '../scenes/room.js'; // loaded first: the art modules depend on each other in this order
import { repeatDef, tileDef, ironFrame } from '../art/motifs.js';
import { defs } from '../art/paint.js';
import { BLOCKS, TILE, stamp, lift, change, freshPrint, cleanMotif, wrap, MAX_MOTIFS, MAX_PRINTS } from '../pattern.js';
import { blockArt, printSvg, motifSvg, GROUND_COL, INK_COL } from '../art/blocks.js';
const printDef = (id, pr, size) => `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}"><g transform="scale(${size / TILE})"><rect width="${TILE}" height="${TILE}" fill="${GROUND_COL[pr.g]}"/>${pr.m.map((m) => motifSvg(m, pr.g)).join('')}</g></pattern>`;
import { P } from '../art/paint.js';
import { plaque, onPress, ribbon, place, html, pieceEl } from '../ui.js';
import { createDnd } from '../board.js';
import { icon } from '../art/pieces.js';

export function mount(ctx, { back = null, edit = null } = {}) {
  const S = ctx.session; const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = 'screen pattern'; ctx.stage.appendChild(el);
  // an indigo block-printed wall, a tiled floor: the table stands in a printer's workshop
  el.insertAdjacentHTML('beforeend', `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('ptwall', 'wall', 200, 250)}${tileDef('ptfloor', 56, P.indigo2, P.cream, P.indigo, P.gold)}</defs><rect width="${w}" height="${h}" fill="url(#ptwall)"/><rect width="${w}" height="${h}" fill="${P.ink}" opacity=".35"/><rect x="0" y="${h - 112}" width="${w}" height="112" fill="url(#ptfloor)"/><rect x="0" y="${h - 124}" width="${w}" height="12" fill="${P.iron}"/></svg>`);
  let pr = edit != null && S.prints[edit] ? structuredClone(S.prints[edit]) : S.draft ? structuredClone(S.draft) : freshPrint(3);
  let ink = 1; let sel = -1; let active = null;
  const PL = patternLayout(lay); const cloth = PL.cloth; const side = cloth.w; // one pure function places every control
  const clothEl = html('<div class="cloth" data-target="cloth" data-r="cloth"></div>'); place(clothEl, cloth); el.appendChild(clothEl);
  el.insertAdjacentHTML('afterbegin', `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true" style="pointer-events:none"><g transform="translate(${cloth.x - 16} ${cloth.y - 16})">${ironFrame(0, 0, side + 32, side + 32, 16)}</g></svg>`);
  const preview = html('<div class="pt-preview" aria-hidden="true"></div>');
  const pvS = PL.preview ? PL.preview.w : 148;
  if (PL.preview) { place(preview, PL.preview); el.appendChild(preview); }
  const layer = html('<div class="cloth-layer"></div>'); el.appendChild(layer);
  const rib = ribbon(PL.ribbon); el.appendChild(rib.el);
  // the cloth shows its own repeat: the tile in the middle and a faint edge of its neighbours all round
  const PAD = TILE * 0.18; const scale = side / (TILE + 2 * PAD); const ox = cloth.x + PAD * scale; const oy = cloth.y + PAD * scale;
  const rack = [];
  function paint() {
    clothEl.innerHTML = printSvg(pr, 0, { around: true, id: 'cl' });
    if (!pr.m.length) clothEl.insertAdjacentHTML('beforeend', `<svg viewBox="${-PAD} ${-PAD} ${TILE + 2 * PAD} ${TILE + 2 * PAD}" width="100%" height="100%" style="position:absolute;inset:0;pointer-events:none" aria-hidden="true"><g opacity=".4" transform="translate(${TILE / 2} ${TILE / 2})">${blockArt(0, ink, pr.g)}</g><path d="M ${TILE / 2} 0 V ${TILE} M 0 ${TILE / 2} H ${TILE}" stroke="${P.gold}" stroke-width="2" stroke-dasharray="2 12" opacity=".5" fill="none"/></svg>`);
    if (preview.isConnected) preview.innerHTML = `<svg viewBox="0 0 ${pvS} ${pvS + 22}" width="${pvS}" height="${pvS + 22}"><defs>${printDef('pvp', pr, pvS / 2)}</defs><rect x="0" y="0" width="${pvS}" height="${pvS}" fill="url(#pvp)"/><rect x="0" y="0" width="${pvS}" height="${pvS}" fill="none" stroke="${P.gold}" stroke-width="5"/><rect x="0" y="0" width="${pvS}" height="${pvS}" transform="translate(1.4 .9)" fill="none" stroke="${P.ink}" stroke-width="2.4"/><text x="${pvS / 2}" y="${pvS + 18}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="16" fill="${P.cream}">Four repeats</text></svg>`;
    layer.replaceChildren();
    pr.m.forEach((m, i) => {
      const d = document.createElement('div'); d.className = `motif${sel === i ? ' sel' : ''}`; d.dataset.piece = `m${i}`; d.dataset.from = 'cloth'; d.dataset.r = `motif-${i}`;
      place(d, { x: ox + m[1] * scale - 40, y: oy + m[2] * scale - 40, w: 80, h: 80 });
      d.setAttribute('role', 'button'); d.setAttribute('aria-label', `${BLOCKS[m[0]]} motif`); layer.appendChild(d);
    });
    if (sel >= 0 && pr.m[sel]) {
      const m = pr.m[sel]; const T = PL.tool; const step = T + PL.toolGap; const tabY = Math.max(cloth.y + 4, oy + m[2] * scale - T - 56);
      const tab = html('<div class="motif-tab"></div>'); place(tab, { x: Math.min(cloth.x + cloth.w - 3 * step, Math.max(cloth.x, ox + m[1] * scale - 1.5 * step)), y: tabY, w: 3 * step, h: T }); layer.appendChild(tab);
      [['turn', 'turn', PATTERN.tools.turn], ['flip', 'flip', PATTERN.tools.flip], ['erase', 'erase', PATTERN.tools.erase]].forEach(([id, ic, lab], k) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'rtool tabbtn'; b.dataset.r = `tab-${id}`; b.setAttribute('aria-label', lab); b.style.left = `${k * step}px`; b.style.width = `${T}px`; b.style.height = `${T}px`; b.innerHTML = icon(ic);
        b.addEventListener('pointerdown', (e) => { e.stopPropagation(); tabAct(id); }); tab.appendChild(b);
      });
    }
    // the stamped motifs are drawn in the cloth svg; keep it light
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
  BLOCKS.forEach((b, i) => {
    const r = PL.blocks[i];
    const pc = pieceEl({ id: `b${i}`, art: `<rect x="2" y="2" width="96" height="96" fill="#C48A4E" stroke="${P.ink}" stroke-width="4"/><path d="M 8 18 C 30 12 60 24 92 16 M 8 40 C 36 34 62 46 92 38 M 8 64 C 30 58 64 70 92 62 M 8 86 C 34 80 60 90 92 84" fill="none" stroke="#8F5E2E" stroke-width="2" opacity=".55"/><rect x="14" y="14" width="72" height="72" fill="${P.cream}" stroke="${P.ink}" stroke-width="2.4"/><g transform="translate(50 50) scale(.46)">${blockArt(i, ink, pr.g)}</g><circle cx="90" cy="90" r="4" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.6"/>`, rect: r, label: `${BLOCKS[i]} block`, cls: 'block' });
    pc.dataset.r = `block-${BLOCKS[i]}`; el.appendChild(pc); rack.push(pc);
  });
  const sw = (id, col, i, rect, onClick, label) => { const b = document.createElement('button'); b.type = 'button'; b.className = `swatch${onClick.on ? ' on' : ''}`; b.dataset.r = id; b.setAttribute('aria-label', label); place(b, rect); b.style.background = col; b.addEventListener('pointerdown', (e) => { e.stopPropagation(); onClick(i); }); el.appendChild(b); };
  INK_COL.forEach((c, i) => sw(`ink-${i}`, c, i, PL.inks[i], (k) => { ink = k; if (sel >= 0) { snap(); pr = change(pr, sel, (m) => [m[0], m[1], m[2], m[3], m[4], k]); } ctx.cue('note'); redo(); }, `ink ${i + 1}`));
  GROUND_COL.forEach((c, i) => sw(`ground-${i}`, c, i, PL.grounds[i], (k) => { snap(); pr = { ...pr, g: k }; ctx.cue('note'); redo(); }, `cloth ${i + 1}`));
  function redo() { rack.forEach((pc, i) => { pc.querySelector('g').innerHTML = blockArt(i, ink, pr.g); }); paint(); }
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const undoB = plaque({ id: 'back', label: UI.undo, ic: 'back', rect: PL.undo, cls: 'wide' }); undoB.dataset.r = 'back';
  const keep = plaque({ id: 'keep', label: PATTERN.tools.save, ic: 'save', rect: PL.keep, cls: 'wide' }); keep.dataset.r = 'keep';
  const wall = plaque({ id: 'wall', label: lay.narrow ? 'Pattern\nwall' : lay.compact ? 'Pattern wall' : 'The pattern\nwall', aria: PATTERN.tools.wall, ic: 'wall', rect: PL.wall, cls: 'wide' }); wall.dataset.r = 'wall';
  const exit = plaque({ id: 'exit', label: UI.toTitle, ic: 'door', rect: PL.exit, cls: 'wide' }); exit.dataset.r = 'close';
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
void roomScene;
