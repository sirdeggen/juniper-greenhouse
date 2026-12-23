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
  const B = lay.board; const F = lay.frame;
  const rowH = (B.h - 2 * F - 24) / 4; const tok = Math.min(rowH - 12, 98, B.w * 0.14);
  const lx = F + B.w * 0.08; const rx = B.w * 0.6;
  const home = (i) => ({ x: lx, y: F + 12 + i * rowH + (rowH - tok) / 2, w: tok, h: tok });
  const fl = (j) => ({ x: rx, y: F + 12 + j * rowH + (rowH - tok) / 2, w: tok * 1.2, h: tok });
  const beside = (j) => ({ x: fl(j).x - tok * 1.35, y: fl(j).y, w: tok, h: tok });
  const mm = (v) => (v === 'moth' ? 'about 30' : String(VISITORS[v].tongue));
  const pxmm = Math.min(2.4, (tok * 1.6) / 30);
  function board() {
    let s = plate(F * 0.4, F * 0.4, B.w - F * 0.8, B.h - F * 0.8);
    p.visitors.forEach((v, i) => {
      const r = home(i);
      s += `<circle cx="${f(r.x + r.w / 2)}" cy="${f(r.y + r.h / 2)}" r="${f(r.w / 2 + 4)}" fill="${P.ink}" opacity=".78"/>`;
      s += `<text x="${f(r.x + r.w / 2)}" y="${f(r.y + r.h + 14)}" text-anchor="middle" font-family="Andika" font-weight="700" font-size="16" fill="${P.indigo}">${VISITORS[v].tongue} mm</text>`;
    });
    p.flowers.forEach((fn, j) => {
      const r = fl(j); const depth = FLOWERS[fn].depth;
      s += `<g transform="translate(${f(r.x)} ${f(r.y - tok * 0.06)}) scale(${f(r.w / 100)})">${flowerHead(fn)}</g>`;
      const tx = r.x + r.w * 0.5; const ty = r.y + tok * 0.5;
      s += `<rect x="${f(tx - 7)}" y="${f(ty)}" width="14" height="${f(Math.max(8, depth * pxmm))}" fill="${P.rust}" stroke="${P.ink}" stroke-width="2"/>`;
      s += `<rect x="${f(tx - 7)}" y="${f(ty)}" width="14" height="${f(Math.max(8, depth * pxmm))}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="1.2"/>`;
      s += `<text x="${f(r.x + r.w + 8)}" y="${f(r.y + tok * 0.62)}" font-family="Andika" font-weight="700" font-size="16" fill="${P.indigo}">${depth} mm</text>`;
    });
    // a pairing: the tongue against the tube, to scale
    for (const [v, fn] of Object.entries(kc.placed)) {
      const j = p.flowers.indexOf(fn); const r = beside(j); const rr = fl(j);
      const tongue = VISITORS[v].tongue; const depth = FLOWERS[fn].depth; const ok = tongue >= depth;
      const sx = r.x + r.w - 6; const sy = r.y + r.h * 0.56;
      const reach = (ok ? depth : tongue) * pxmm;
      s += `<path d="M ${f(sx)} ${f(sy)} q ${f(reach * 0.5)} ${f(reach * 0.15)} ${f(Math.min(reach, rr.x - sx + 6))} ${f(reach * 0.2)}" stroke="${P.madderDk}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      if (!ok) s += `<path d="M ${f(sx + Math.min(reach, rr.x - sx))} ${f(sy + reach * 0.2)} q 6 4 14 2" stroke="${P.madderDk}" stroke-width="3" stroke-dasharray="2 6" fill="none" stroke-linecap="round"/>`;
    }
    // a brass ruler along the foot of the plate: the tongues and tubes are drawn to this scale
    const rx0 = F + B.w * 0.08; const ry = B.h - F - 30; const rw = Math.min(B.w * 0.5, 30 * pxmm * 1.0 + 60);
    s += `<g><rect x="${f(rx0)}" y="${f(ry)}" width="${f(rw)}" height="18" fill="${P.gold}" stroke="${P.ink}" stroke-width="2.4"/>${[...Array(11)].map((_, i) => `<path d="M ${f(rx0 + 6 + i * 3 * pxmm)} ${ry} v ${i % 5 === 0 ? 12 : 7}" stroke="${P.ink}" stroke-width="1.6"/>`).join('')}<text x="${f(rx0 + rw + 8)}" y="${f(ry + 14)}" font-family="Andika" font-weight="700" font-size="16" fill="${P.indigo}">mm</text></g>`;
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
