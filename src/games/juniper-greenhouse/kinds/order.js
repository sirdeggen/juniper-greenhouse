// p02: the life of a bean as five cards. Cards go round a ring, seed to seed. The arrows between
// the slots fill with gold when the next card really follows the last: the material shows the answer.
import { stageArt, ICONS } from '../art/pieces.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, plate, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, shake } from './common.js';

export function order(kc) {
  const { p, lay, L } = kc;
  const bw = lay.board.w; const bh = lay.board.h; const F = lay.frame;
  // a phone on its side: five cards of 72 px on a ring as large as the board lets it be (the ring is 1.9 R wide and 1.81 R high, plus a card)
  const cmp = lay.compact;
  const R = cmp ? Math.min((bw - 2 * F - 80) / 1.9, (bh - 2 * F - 80) / 1.81, 150) : Math.min(bw - 2 * F - 110, bh - 2 * F - 110) / 2 * 0.95;
  const cx = bw / 2; const cy = cmp ? bh / 2 + 0.095 * R : bh / 2;
  const card = cmp ? 72 : Math.min(100, R * 0.78);
  const pos = (i) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / 5; return [cx + R * Math.cos(a), cy + R * Math.sin(a)]; };
  const slotRect = (i) => { const [x, y] = pos(i); return { x: x - card / 2, y: y - card / 2, w: card, h: card }; };
  let spin = 0;
  const stageAt = (i) => kc.placed[String(i + 1)];
  function board() {
    let s = `${plate(bw * 0.03, bh * 0.03, bw * 0.94, bh * 0.94)}<g transform="rotate(${spin} ${cx} ${cy})">`;
    s += `<circle cx="${cx}" cy="${cy}" r="${f(R)}" fill="none" stroke="${P.olive}" stroke-width="3" stroke-dasharray="2 10" stroke-linecap="round"/>`;
    for (let i = 0; i < 5; i++) {
      const j = (i + 1) % 5; const a = stageAt(i); const b = stageAt(j);
      const ok = a && b && p.stages.indexOf(b) === (p.stages.indexOf(a) + 1) % 5 && !(a === 'pod' && b === 'seed' && false);
      const aa = -Math.PI / 2 + (i * 2 * Math.PI) / 5 + Math.PI / 5; const [mx, my] = [cx + R * Math.cos(aa), cy + R * Math.sin(aa)];
      const rot = (aa * 180) / Math.PI + 90;
      s += `<g transform="translate(${f(mx)} ${f(my)}) rotate(${f(rot)})"><path d="M -12 -8 L 0 8 L 12 -8 L 7 -9 L 0 0 L -7 -9 Z" fill="${ok ? P.gold : P.indigo2}" stroke="${P.ink}" stroke-width="2" stroke-linejoin="round"/></g>`;
    }
    for (let i = 0; i < 5; i++) {
      const r = slotRect(i);
      s += `<rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="${P.ink}" opacity=".78"/><rect x="${f(r.x)}" y="${f(r.y)}" width="${f(r.w)}" height="${f(r.h)}" fill="none" stroke="${P.indigoPale}" stroke-width="2" opacity=".5"/>`;
      s += `<text x="${f(r.x + 12)}" y="${f(r.y + 22)}" font-family="IM Fell English, serif" font-size="22" fill="${P.goldPale}">${i + 1}</text>`;
    }
    s += `</g>`;
    // the middle: a small bean and the circular arrow
    s += `<g transform="translate(${f(cx)} ${f(cy)})"><circle r="${f(R * 0.34)}" fill="${P.indigo}" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 8" stroke-linecap="round"/><g transform="scale(${f(R / 260)})"><path d="M 30 -50 A 56 56 0 1 1 -50 -30" fill="none" stroke="${P.cream}" stroke-width="9" stroke-linecap="round"/><path d="M 30 -50 L 52 -26 L 8 -28 Z" fill="${P.cream}" transform="translate(-14 -6) rotate(10)"/><ellipse rx="22" ry="14" transform="rotate(-24)" fill="${P.rust}" stroke="${P.ink}" stroke-width="2.4"/></g></g>`;
    return s;
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (let i = 0; i < 5; i++) {
      const r = slotRect(i);
      const t = document.createElement('div'); t.className = 'target'; t.dataset.target = String(i + 1); place(t, r); layer.appendChild(t);
      const st = stageAt(i);
      if (st) {
        const pc = document.createElement('div'); pc.className = 'piece placed'; pc.dataset.piece = st; pc.dataset.from = String(i + 1); pc.dataset.r = `slot-${i + 1}`;
        place(pc, r); pc.setAttribute('role', 'img'); pc.setAttribute('aria-label', `${st} card in place ${i + 1}`);
        pc.innerHTML = `<svg viewBox="0 0 100 100"><rect width="100" height="100" fill="${P.cream}"/>${stageArt(st)}<rect width="100" height="100" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="3"/></svg>`;
        layer.appendChild(pc);
      }
    }
    kc.renderTray(p.pieces.map((st) => ({ id: st, label: st, count: Object.values(kc.placed).includes(st) ? 0 : 1, art: `<rect width="100" height="100" fill="${P.cream}"/>${stageArt(st)}<rect width="100" height="100" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="3"/>` })));
  }
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? from !== 'tray' : tid !== from),
    drop(pid, from, tid) {
      const n = { ...kc.placed };
      if (tid === 'tray') { delete n[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      const there = n[tid];
      if (from !== 'tray') delete n[from];
      n[tid] = pid;
      if (there && from !== 'tray') n[from] = there; // two cards swap places
      kc.commit(n, { cue: 'drop', line: L.place[pid] });
      kc.mood('reach', 900);
      return true;
    },
    tapTarget(tid, near) { void tid; void near; },
    hint(level, step) { clearMarks(kc); const r = slotRect(Number(step.id) - 1); if (level === 1) glowAt(kc, r, { round: false }); else ghostAt(kc, r, `<rect width="100" height="100" fill="${P.cream}"/>${stageArt(step.value)}`); },
    clearHints: () => clearMarks(kc),
    locate(step) { const e = kc.stagePieces.querySelector(`[data-piece="${step.value}"]`); const from = e ? (() => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; })() : trayCentre(kc, step.value); return { type: 'drag', label: step.value, from, to: pageCentre(kc, slotRect(Number(step.id) - 1)) }; },
    async turnDay() {
      kc.cue('grow');
      for (let i = 0; i <= 36; i++) { spin = i * 10 * (1 - Math.cos((i / 36) * Math.PI)) / 2 * 0.5 ; render(); await new Promise((r) => kc.later(r, 40)); }
      spin = 0; render();
    },
    unmount() {},
  };
  void [ICONS, shake];
}
