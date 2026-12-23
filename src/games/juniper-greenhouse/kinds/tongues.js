// p10: measure. Each visitor has a tongue (millimetres); each flower has a tube as deep as its nectar.
// A visitor sits beside a flower; a tongue that is too short stretches and stops short, with a little shrug.
import { medallion } from '../art/pieces.js';
import { flowerHead } from '../art/pieces.js';
import { VISITORS, FLOWERS } from '../rules/route.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, plate, glowAt, ghostAt, clearMarks, shake } from './common.js';
import { centre } from '../screens/puzzle.js';

export function tongues(kc) {
  const { p, lay, L } = kc;
  const B = lay.board; const F = lay.frame; const narrow = B.w < 520;
  const cmp = lay.compact; const top0 = cmp ? 4 : 12; // a phone on its side has no height to spare
  const rowH = (B.h - 2 * F - 2 * top0) / 4; const tok = Math.max(cmp ? 56 : 64, Math.min(rowH - (narrow ? 26 : 12), 98, B.w * 0.16));
  // the two columns stand close, with room between them for a visitor to sit beside its flower
  const lx = F + Math.round(B.w * 0.06); const rx = Math.round(B.w * (narrow ? 0.56 : 0.54));
  const home = (i) => ({ x: lx, y: F + top0 + i * rowH + (rowH - tok - (narrow ? 20 : 0)) / 2, w: tok, h: tok });
  const fl = (j) => ({ x: rx, y: F + top0 + j * rowH + (rowH - tok) / 2, w: tok * 1.2, h: tok });
  const beside = (j) => ({ x: fl(j).x - tok * 1.3, y: fl(j).y, w: tok, h: tok });
  const pxmm = Math.max(1.4, Math.min(2.2, (rowH - ((rowH - tok) / 2 + tok * 0.42) - 8) / 30));
  const lab = (x, y, t, anchor = 'start') => `<text x="${f(x)}" y="${f(y)}" text-anchor="${anchor}" font-family="Andika" font-weight="700" font-size="20" fill="${P.indigo}" stroke="${P.cream}" stroke-width="4" paint-order="stroke" stroke-linejoin="round">${t}</text>`;
  function board() {
    let s = plate(F * 0.4, F * 0.4, B.w - F * 0.8, B.h - F * 0.8);
    p.visitors.forEach((v, i) => {
      const r = home(i);
      s += `<circle cx="${f(r.x + r.w / 2)}" cy="${f(r.y + r.h / 2)}" r="${f(r.w / 2 + 4)}" fill="${P.ink}" opacity=".78"/>`;
      // the tongue, drawn to the same scale as the tubes, and its length in words
      const tl = VISITORS[v].tongue;
      s += narrow ? lab(r.x + r.w / 2, r.y + r.h + 22, `${tl} mm`, 'middle') : lab(r.x + r.w + 12, r.y + r.h / 2 + 2, `${tl} mm`);
      // the tongue itself, to the same scale as the tubes and their rulers
      const bx = narrow ? r.x + r.w / 2 - (tl * pxmm) / 2 : r.x + r.w + 12; const by = narrow ? r.y + r.h + 28 : r.y + r.h / 2 + 14;
      s += `<rect x="${f(bx)}" y="${f(by)}" width="${f(tl * pxmm)}" height="9" rx="4.5" fill="${P.madder}" stroke="${P.ink}" stroke-width="2"/>`;
    });
    p.flowers.forEach((fn, j) => {
      const r = fl(j); const depth = FLOWERS[fn].depth;
      s += `<g transform="translate(${f(r.x)} ${f(r.y - tok * 0.06)}) scale(${f(r.w / 100)})">${flowerHead(fn)}</g>`;
      const tx = r.x + r.w * 0.5; const ty = r.y + tok * 0.42; const th = Math.max(8, depth * pxmm);
      s += `<rect x="${f(tx - 7)}" y="${f(ty)}" width="14" height="${f(th)}" fill="${P.rust}" stroke="${P.ink}" stroke-width="2"/>`;
      s += `<rect x="${f(tx - 7)}" y="${f(ty)}" width="14" height="${f(th)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="1.2"/>`;
      // a brass ruler laid against the tube: read the depth off it (the flowers carry no number)
      const rxs = tx + 12; const marks = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27, 30];
      s += `<g><rect x="${f(rxs)}" y="${f(ty)}" width="22" height="${f(30 * pxmm)}" fill="${P.gold}" stroke="${P.ink}" stroke-width="2"/>${marks.map((m) => `<path d="M ${f(rxs)} ${f(ty + m * pxmm)} h ${m % 15 === 0 ? 16 : m % 3 === 0 && m % 6 === 0 ? 11 : 6}" stroke="${P.ink}" stroke-width="1.6"/>`).join('')}${[0, 10, 20, 30].map((m) => `<text x="${f(rxs + 26)}" y="${f(ty + m * pxmm + 6)}" font-family="Andika" font-weight="700" font-size="18" fill="${P.indigo}" stroke="${P.cream}" stroke-width="3.4" paint-order="stroke">${m}</text>`).join('')}</g>`;
    });
    // a pairing: the tongue against the tube, to scale, drawn from the visitor across to the flower
    for (const [v, fn] of Object.entries(kc.placed)) {
      const j = p.flowers.indexOf(fn); const r = beside(j); const rr = fl(j);
      const tongue = VISITORS[v].tongue; const depth = FLOWERS[fn].depth; const ok = tongue >= depth;
      const sx = r.x + r.w - 6; const sy = r.y + r.h * 0.56;
      const reach = (ok ? depth : tongue) * pxmm;
      s += `<path d="M ${f(sx)} ${f(sy)} q ${f(reach * 0.5)} ${f(reach * 0.15)} ${f(Math.min(reach, rr.x - sx + 6))} ${f(reach * 0.2)}" stroke="${P.madderDk}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      if (!ok) s += `<path d="M ${f(sx + Math.min(reach, rr.x - sx))} ${f(sy + reach * 0.2)} q 6 4 14 2" stroke="${P.madderDk}" stroke-width="3" stroke-dasharray="2 6" fill="none" stroke-linecap="round"/>`;
    }
    return s;
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    p.flowers.forEach((fn, j) => { const t = document.createElement('div'); t.className = 'target'; t.dataset.target = fn; place(t, { x: fl(j).x - 10, y: fl(j).y - 6, w: fl(j).w + 20, h: fl(j).h + 24 }); layer.appendChild(t); });
    p.visitors.forEach((v, i) => {
      const at = kc.placed[v]; const r = at ? beside(p.flowers.indexOf(at)) : home(i);
      const e = document.createElement('div'); e.className = `piece${at ? ' placed' : ''}`; e.dataset.piece = v; e.dataset.from = at ? 'flower' : 'tray'; e.dataset.r = `visitor-${v}`;
      place(e, r); e.setAttribute('role', 'button'); e.setAttribute('aria-label', `${v}, tongue ${VISITORS[v].tongue} millimetres`);
      const ok = at && VISITORS[v].tongue >= FLOWERS[at].depth;
      e.classList.toggle('shrug', !!at && !ok && !kc.solved);
      e.innerHTML = medallion(v, { feed: at && ok ? 12 : 0 }); layer.appendChild(e);
    });
  }
  const owner = (fn) => Object.entries(kc.placed).find(([, x]) => x === fn)?.[0];
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? false : from === 'tray' || from === 'flower' ? !owner(tid) || owner(tid) === pid : false),
    drop(pid, from, tid) {
      const n = { ...kc.placed }; n[pid] = tid;
      kc.commit(n, { cue: 'drop', line: L.place[pid] });
      kc.mood('reach', 900); return true;
    },
    tap(pid) { void pid; return false; },
    lift(pid, from, long) { if (long && kc.placed[pid]) { const n = { ...kc.placed }; delete n[pid]; kc.commit(n, { cue: 'tuck' }); } },
    tapTarget(tid) { if (tid) { shake(kc, tid); kc.cue('tuck'); } },
    hint(level, step) {
      clearMarks(kc); const j = p.flowers.indexOf(step.value); const i = p.visitors.indexOf(step.id);
      if (level === 1) { glowAt(kc, home(i)); glowAt(kc, fl(j)); }
      else ghostAt(kc, beside(j), medallion(step.id));
    },
    clearHints: () => clearMarks(kc),
    locate(step) {
      const e = kc.stagePieces.querySelector(`[data-piece="${step.id}"]`); const t = kc.stagePieces.querySelector(`[data-target="${step.value}"]`);
      return e && t ? { type: 'drag', label: step.id, from: centre(e), to: centre(t) } : null;
    },
    async turnDay() { kc.cue('bee'); kc.host.classList.add('feeding'); await new Promise((r) => kc.later(r, 1500)); kc.host.classList.remove('feeding'); },
    unmount() {},
  };
  void [glowAt];
}
