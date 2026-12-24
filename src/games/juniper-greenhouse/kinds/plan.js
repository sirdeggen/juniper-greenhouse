// p15: the Great Bed. Eight plants, a rain barrel, a path. Sun comes from the south; a tall plant shades
// the cell to its north; wet plants want to touch the barrel, dry ones keep away; fruit wants a bee flower.
import { checkPlan, PLANTS15 } from '../rules/plan.js';
import { plant, pot } from '../art/plants.js';
import { fitGrid } from '../layout.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, glowAt, ghostAt, clearMarks, pageCentre, trayCentre } from './common.js';
import { centre } from '../screens/puzzle.js';
import { postureMap } from './plan-posture.js';

const need = (n) => { const q = PLANTS15[n]; return { sun: q.light === 'sun', shade: q.light === 'shade', wet: q.water === 'wet', dry: q.water === 'dry', bee: !!q.bee, fruit: !!q.fruit, tall: q.h === 2 }; };
const mini = (n, x, y, s = 1) => {
  const q = need(n); const out = [];
  out.push(q.sun ? `<circle r="6" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="1.6"/>` : `<path d="M -6 4 C -6 -8 6 -8 6 4 Z" fill="${P.oliveDk}" stroke="${P.ink}" stroke-width="1.6"/>`);
  if (q.wet) out.push(`<path d="M 0 -6 q 6 8 0 12 q -6 -4 0 -12" fill="${P.indigoPale}" stroke="${P.ink}" stroke-width="1.4"/>`);
  else if (q.dry) out.push(`<circle r="4" fill="${P.rust}" stroke="${P.ink}" stroke-width="1.4"/>`);
  if (q.bee) out.push(`<ellipse rx="6" ry="4" fill="${P.gold}" stroke="${P.ink}" stroke-width="1.4"/>`);
  return out.map((o, i) => `<g transform="translate(${f(x + i * 15 * s)} ${f(y)}) scale(${s})">${o}</g>`).join('');
};
const mini2 = (n) => { const q = need(n); return 1 + (q.wet || q.dry ? 1 : 0) + (q.bee ? 1 : 0) - 0.4; };
export const planPiece = (n) => `<g transform="translate(50 76) scale(.74)">${plant(n, { stage: 4 })}${pot(54)}</g><rect x="2" y="2" width="96" height="28" rx="4" fill="${P.ink}" opacity=".82"/>${mini(n, 20, 16, 1.6)}`;

export function plan(kc) {
  const { p, lay, L } = kc;
  const rows = p.bed.length; const cols = p.bed[0].length;
  const g = fitGrid({ x: 0, y: 0, w: lay.board.w, h: lay.board.h }, lay.frame, cols, rows + (lay.compact ? 0.45 : 0.7), 110);
  const R = (c, r) => ({ x: g.x + c * g.cell, y: g.y + r * g.cell, w: g.cell, h: g.cell });
  const bad = () => checkPlan(p.bed, kc.placed, true);
  let dayDone = false;
  function board() {
    let s = '';
    // sun from the south: a row of arrows pointing north under the bed
    s += `<g opacity=".95">${[0.2, 0.5, 0.8].map((t) => `<g transform="translate(${f(g.x + g.w * t)} ${f(g.y + (rows + 0.38) * g.cell)})"><path d="M -9 ${f(-g.cell * 0.42)} L 0 ${f(-g.cell * 0.62)} L 9 ${f(-g.cell * 0.42)}" fill="none" stroke="${P.goldPale}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><circle r="${f(g.cell * 0.2)}" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="2.4"/>${[...Array(8)].map((_, k) => `<path d="M 0 ${-g.cell * 0.22} l 3 ${-g.cell * 0.1} h -6 Z" fill="${P.gold}" transform="rotate(${k * 45})"/>`).join('')}</g>`).join('')}</g>`;
    s += `<text x="${f(g.x + g.w + 4)}" y="${f(g.y + g.cell * 0.4)}" font-family="Andika" font-weight="700" font-size="15" fill="${P.cream}" opacity="0"></text>`;
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const ch = p.bed[r][c]; const q = R(c, r);
      const fill = ch === '#' ? P.cream : (c + r) % 2 ? '#A06F47' : '#945F3A';
      s += `<rect x="${q.x + 1}" y="${q.y + 1}" width="${q.w - 2}" height="${q.h - 2}" fill="${fill}"/>`;
      if (ch !== '#') s += `<rect x="${q.x + 1}" y="${q.y + 1}" width="${q.w - 2}" height="${q.h - 2}" fill="none" stroke="${P.gold}" stroke-width="2" opacity=".65"/><path d="M ${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.14)} L ${f(q.x + q.w * 0.86)} ${f(q.y + q.h / 2)} L ${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.86)} L ${f(q.x + q.w * 0.14)} ${f(q.y + q.h / 2)} Z" fill="none" stroke="${P.cream}" stroke-width="1.6" opacity=".18"/>`;
      if (ch === '#') s += `<path d="M ${q.x + 6} ${q.y + q.h * 0.3} h ${q.w - 12} M ${q.x + 6} ${q.y + q.h * 0.66} h ${q.w - 12} M ${q.x + q.w * 0.4} ${q.y + 4} v ${q.h * 0.26} M ${q.x + q.w * 0.66} ${q.y + q.h * 0.34} v ${q.h * 0.3}" stroke="${P.indigoPale}" stroke-width="2.4" fill="none"/>`;
      if (ch === 'w') s += `<g transform="translate(${f(q.x + q.w / 2)} ${f(q.y + q.h / 2)}) scale(${f(q.w / 100)})"><path d="M -28 -40 C -40 -14 -40 14 -28 40 H 28 C 40 14 40 -14 28 -40 Z" fill="${P.rust}"/><path d="M -36 -18 H 36 M -36 18 H 36" stroke="${P.gold}" stroke-width="7"/><ellipse cx="0" cy="-40" rx="28" ry="8" fill="${P.madderDk}"/><ellipse cx="0" cy="-40" rx="24" ry="5" fill="${P.indigoPale}"/><path d="M -28 -40 C -40 -14 -40 14 -28 40 H 28 C 40 14 40 -14 28 -40" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.6"/></g>`;
    }
    // shade: a tall plant shades the cell to its north
    for (const [k, n] of Object.entries(kc.placed)) {
      if (PLANTS15[n].h !== 2) continue; const [c, r] = k.split(',').map(Number); if (r - 1 < 0) continue;
      const q = R(c, r - 1); s += `<path d="M ${q.x} ${q.y + q.h} L ${q.x + q.w * 0.5} ${q.y} h ${q.w * 0.5} V ${q.y + q.h} Z" fill="${P.ink}" opacity=".36"/><rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${P.indigo}" opacity=".18"/>`;
    }
    s += `<rect x="${g.x}" y="${g.y}" width="${g.w}" height="${f(g.cell * rows)}" fill="none" stroke="${P.indigoPale}" stroke-width="2" opacity=".7"/><g transform="translate(${f(g.x + g.w - 16)} ${f(g.y + (rows + 0.38) * g.cell)})"><path d="M 0 -14 v -22" stroke="${P.cream}" stroke-width="3"/><circle r="11" fill="${P.cream}" stroke="${P.ink}" stroke-width="2"/><text y="5" text-anchor="middle" font-family="Andika" font-weight="700" font-size="14" fill="${P.ink}">N</text></g>`;
    return s;
  }
  const bees = (k, n) => PLANTS15[n].fruit && bad().some(([kk, why]) => kk === k && why === 'no bees');
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    const pm = postureMap(p, kc.placed);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const k = `${c},${r}`; const q = R(c, r);
      if (p.bed[r][c] === '.') {
        const t = document.createElement('div'); t.className = 'target'; t.dataset.target = k; place(t, q); layer.appendChild(t);
        const n = kc.placed[k];
        if (n) {
          const e = document.createElement('div'); e.className = 'piece placed'; e.dataset.piece = k; e.dataset.from = k; e.dataset.r = `cell-${k}`;
          // the hit is the cell itself, so that no two plants cover each other; the picture of the plant may stand taller than its cell
          const ax = lay.compact ? 0 : 2; place(e, { x: q.x, y: q.y, w: q.w, h: q.h });
          const post = pm[k] || 'happy'; const stage = dayDone && post === 'happy' ? 4 : 4;
          e.setAttribute('role', 'img'); e.setAttribute('aria-label', `${n}: ${post}`);
          e.innerHTML = `<svg viewBox="0 0 100 ${100 + 16}" aria-hidden="true"><g transform="translate(54 ${f(70 + 22)}) scale(.82)">${plant(n, { stage, posture: post })}${pot(54)}</g><rect x="1" y="1" width="${f(Math.min(98, 16 + 26 * (mini2(n))))}" height="26" rx="4" fill="${P.ink}" opacity=".82"/>${mini(n, 14, 14, 1.5)}${kc.cur.day && bees(k, n) ? `<g opacity=".95" transform="translate(80 18)"><ellipse rx="11" ry="8" fill="${P.ink}" opacity=".5" stroke="${P.goldPale}" stroke-width="2.4" stroke-dasharray="3.5 3.5"/><path d="M -3 -7 C -8 -17 2 -19 2 -9 M 3 -7 C 8 -17 15 -13 7 -6" fill="none" stroke="${P.goldPale}" stroke-width="2" stroke-dasharray="3 3"/></g>` : ''}</svg>`;
          { const sv = e.querySelector('svg'); sv.style.cssText = `position:absolute;left:${ax}px;top:${-q.h * 0.18}px;width:${q.w - 2 * ax}px;height:${q.h * 1.16}px`; }
          layer.appendChild(e);
        }
      }
    }
    const used = new Set(Object.values(kc.placed));
    kc.renderTray(p.plants.map((n) => ({ id: n, label: n, count: used.has(n) ? 0 : 1, art: planPiece(n) })));
  }
  const nameAt = (k) => kc.placed[k];
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? from !== 'tray' : p.bed[Number(tid.split(',')[1])]?.[Number(tid.split(',')[0])] === '.' && (!nameAt(tid) || tid === from)),
    drop(pid, from, tid) {
      const n = { ...kc.placed };
      if (tid === 'tray') { delete n[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      const name = from === 'tray' ? pid : n[from]; if (from !== 'tray') delete n[from];
      n[tid] = name;
      const q = PLANTS15[name]; const [c, r] = tid.split(',').map(Number);
      let line = null;
      if (q.h === 2) line = null; else if (q.light === 'shade') line = n[`${c},${r + 1}`] && PLANTS15[n[`${c},${r + 1}`]].h === 2 ? L.place.shade : null; else if (q.water === 'wet') line = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => p.bed[r + dy]?.[c + dx] === 'w') ? L.place.wet : null;
      kc.commit(n, { cue: 'drop', line: line || (q.water === 'dry' ? L.place.dry : q.light === 'sun' ? L.place.sun : null) });
      kc.mood('reach', 900); return true;
    },
    tap() { return false; },
    lift(pid, from, long) { if (long && from !== 'tray' && kc.placed[from]) { const n = { ...kc.placed }; delete n[from]; kc.commit(n, { cue: 'tuck' }); } },
    tapTarget() {},
    hint(level, step) {
      clearMarks(kc); const [c, r] = step.id.split(',').map(Number); const q = R(c, r);
      if (level === 1) glowAt(kc, q, { round: false }); else ghostAt(kc, { x: q.x + 2, y: q.y - q.h * 0.18, w: q.w - 4, h: q.h + q.h * 0.16 }, planPiece(step.value), '0 0 100 116');
    },
    clearHints: () => clearMarks(kc),
    locate(step) {
      const [c, r] = step.id.split(',').map(Number); const to = pageCentre(kc, R(c, r));
      const cur = kc.placed[step.id];
      if (cur) { const e = kc.stagePieces.querySelector(`[data-piece="${step.id}"]`); return { type: 'drag', label: 'lift', from: e ? centre(e) : to, to: centre(kc.trayEl) }; }
      const placedElse = Object.entries(kc.placed).find(([, v]) => v === step.value);
      if (placedElse) { const e = kc.stagePieces.querySelector(`[data-piece="${placedElse[0]}"]`); return { type: 'drag', label: 'move', from: centre(e), to }; }
      const from = trayCentre(kc, step.value);
      return from ? { type: 'drag', label: step.value, from, to } : null;
    },
    async turnDay() { dayDone = true; kc.cue('grow'); render(); await new Promise((r) => kc.later(r, 1500)); },
    unmount() {},
  };
}
