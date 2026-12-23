// p13: every seed has its own way to travel. Tap a parent plant, choose which way (a wind vane, a pod's
// throw, a gate for the burr) and the seed goes there and stays; the preview is a dotted arc. A seed that
// cannot land goes home. Bare patches need exactly one seed each.
import { land } from '../rules/seeds.js';
import { plant } from '../art/plants.js';
import { fitGrid } from '../layout.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, glowAt, ghostAt, clearMarks, pageCentre, shake } from './common.js';
import { centre } from '../screens/puzzle.js';
import { judge } from '../judge.js';

const DIRS = { N: [0, -1], E: [1, 0], S: [0, 1], W: [-1, 0] };
const ARROW = { N: 'M 0 12 V -12 M -9 -3 L 0 -13 L 9 -3', E: 'M -12 0 H 12 M 3 -9 L 13 0 L 3 9', S: 'M 0 -12 V 12 M -9 3 L 0 13 L 9 3', W: 'M 12 0 H -12 M -3 -9 L -13 0 L -3 9' };

export function seeds(kc) {
  const { p, lay, L } = kc;
  const rows = p.garden.length; const cols = p.garden[0].length;
  const g = fitGrid({ x: 0, y: 0, w: lay.board.w, h: lay.board.h }, lay.frame + 4, cols, rows, 100);
  const R = (c, r) => ({ x: g.x + c * g.cell, y: g.y + r * g.cell, w: g.cell, h: g.cell });
  const G = { rows: p.garden };
  let open = null; let dayDone = false; let touched = false;
  const landing = (id) => (id in kc.placed ? land(G, p.parents[id], kc.placed[id]) : null);
  const options = (id) => { const k = p.parents[id].kind; return k === 'burr' ? [0, 1] : k === 'water' ? [0] : ['N', 'E', 'S', 'W']; };
  function board() {
    let s = `<rect x="${g.x - 5}" y="${g.y - 5}" width="${g.w + 10}" height="${g.h + 10}" fill="${P.ink}"/>`;
    const verdict = judge(p, kc.placed); const landed = Object.values(verdict.landed || {});
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const ch = p.garden[r][c]; const q = R(c, r);
      const stream = '><^v'.includes(ch);
      s += `<rect x="${q.x}" y="${q.y}" width="${q.w}" height="${q.h}" fill="${stream ? P.indigo2 : (c + r) % 2 ? P.olive : P.oliveDk}"/>`;
      if (stream) s += `<path d="M ${q.x + 8} ${q.y + q.h * 0.3} q ${q.w * 0.15} -8 ${q.w * 0.3} 0 t ${q.w * 0.3} 0 M ${q.x + 8} ${q.y + q.h * 0.62} q ${q.w * 0.15} -8 ${q.w * 0.3} 0 t ${q.w * 0.3} 0" stroke="${P.indigoPale}" stroke-width="3" fill="none"/><path d="M ${q.x + q.w * 0.3} ${q.y + q.h * 0.46} l ${q.w * 0.4} 0 m -8 -7 l 8 7 l -8 7" stroke="${P.cream}" stroke-width="3.4" fill="none" stroke-linecap="round" opacity=".8"/>`;
      if (ch === '#') s += `<rect x="${f(q.x + q.w * 0.35)}" y="${f(q.y + q.h * 0.08)}" width="${f(q.w * 0.3)}" height="${f(q.h * 0.84)}" fill="${P.iron}" stroke="${P.ink}" stroke-width="2"/><circle cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h * 0.14)}" r="${f(q.w * 0.1)}" fill="${P.gold}"/>`;
      if (ch === 'T') { const got = landed.includes(`${c},${r}`); s += `<ellipse cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h / 2)}" rx="${f(q.w * 0.38)}" ry="${f(q.h * 0.32)}" fill="${P.rust}" opacity=".85"/><ellipse cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h / 2)}" rx="${f(q.w * 0.38)}" ry="${f(q.h * 0.32)}" fill="none" stroke="${got ? P.goldPale : P.cream}" stroke-width="3" stroke-dasharray="${got ? 0 : '3 7'}"/>`; if (got) s += dayDone ? `<g transform="translate(${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.78)}) scale(${f(q.w / 130)})">${plant('daisy', { stage: 4 })}</g>` : `<ellipse cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h / 2)}" rx="9" ry="6" fill="${P.cream}" stroke="${P.ink}" stroke-width="2"/>`; }
    }
    for (const id of Object.keys(p.parents)) {
      const l = landing(id); if (!l) continue; const [pc, pr] = p.parents[id].at; const a = R(pc, pr); const b = R(l[0], l[1]);
      const ax = a.x + a.w / 2; const ay = a.y + a.h / 2; const bx = b.x + b.w / 2; const by = b.y + b.h / 2;
      s += `<path d="M ${f(ax)} ${f(ay)} Q ${f((ax + bx) / 2)} ${f(Math.min(ay, by) - g.cell * 0.6)} ${f(bx)} ${f(by)}" fill="none" stroke="${P.goldPale}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><ellipse cx="${f(bx)}" cy="${f(by)}" rx="9" ry="6" fill="${P.cream}" stroke="${P.ink}" stroke-width="2"/>`;
    }
    for (const [id, par] of Object.entries(p.parents)) {
      const q = R(par.at[0], par.at[1]);
      s += `<ellipse cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h * 0.86)}" rx="${f(q.w * 0.34)}" ry="${f(q.h * 0.1)}" fill="${P.soil}"/><g transform="translate(${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.88)}) scale(${f(q.w / 130)})">${plant(id === 'maple' ? 'maple' : id, { stage: 4 })}</g>`;
      if (open === id) s += `<rect x="${f(q.x)}" y="${f(q.y)}" width="${f(q.w)}" height="${f(q.h)}" fill="none" stroke="${P.goldPale}" stroke-width="4"/>`;
    }
    return s;
  }
  function dial() {
    if (!open) return;
    const par = p.parents[open]; const q = R(par.at[0], par.at[1]); const cxp = q.x + q.w / 2; const cyp = q.y + q.h / 2;
    const layer = kc.stagePieces; const opts = options(open); const sz = 64;
    const clampx = (x) => Math.max(lay.frame, Math.min(lay.board.w - lay.frame - sz, x)); const clampy = (y) => Math.max(lay.frame, Math.min(lay.board.h - lay.frame - sz, y));
    const mk = (id, label, pathD, x, y, active) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `dialbtn${active ? ' on' : ''}`; b.dataset.r = `dial-${id}`; b.setAttribute('aria-label', label);
      b.innerHTML = `<svg viewBox="-20 -20 40 40" aria-hidden="true"><path d="${pathD}" stroke="${P.cream}" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      place(b, { x: clampx(x), y: clampy(y), w: sz, h: sz }); b.addEventListener('pointerdown', (e) => { e.stopPropagation(); choose(id); }); layer.appendChild(b);
    };
    const cur = kc.placed[open];
    if (par.kind === 'burr') {
      mk('0', 'to the left patch', ARROW.W, cxp - sz * 1.6, cyp - sz / 2, cur === 0); mk('1', 'to the right patch', ARROW.E, cxp + sz * 0.6, cyp - sz / 2, cur === 1);
    } else if (par.kind === 'water') mk('0', 'float on the water', 'M -14 6 q 7 -10 14 0 t 14 0 M -14 -4 q 7 -10 14 0 t 14 0', cxp - sz / 2, cyp - sz * 1.4, cur === 0);
    else for (const d of opts) { const [dx, dy] = DIRS[d]; mk(d, `send ${d}`, ARROW[d], cxp + dx * sz * 1.05 - sz / 2, cyp + dy * sz * 1.05 - sz / 2, cur === d); }
    if (cur !== undefined) mk('home', 'take the seed home', 'M -10 -10 L 10 10 M 10 -10 L -10 10', cxp - sz / 2, cyp - sz / 2 + (par.kind === 'water' ? sz * 1.3 : 0), false);
  }
  function choose(v) {
    const id = open; if (!id || kc.busy || kc.solved) return;
    const n = { ...kc.placed };
    if (v === 'home' || (String(n[id]) === String(v))) { delete n[id]; open = null; kc.commit(n, { cue: 'tuck' }); return; }
    const setting = /^\d+$/.test(v) ? Number(v) : v;
    const l = land(G, p.parents[id], setting);
    if (!l) { shake(kc, id); kc.cue('tuck'); return; }
    n[id] = setting; open = null;
    const k = p.parents[id].kind; const inStream = '><^v'.includes(p.garden[Math.round(0)]?.[0] || ' ') && false;
    void inStream;
    kc.commit(n, { cue: k === 'pop' ? 'pod' : k === 'wind' ? 'moth' : 'seed', line: L.place[k] }); kc.mood('reach', 800);
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (const [id, par] of Object.entries(p.parents)) { const t = document.createElement('div'); t.className = 'target'; t.dataset.target = id; t.dataset.r = `parent-${id}`; place(t, R(par.at[0], par.at[1])); layer.appendChild(t); }
    // before her first tap, every parent plant breathes a ring: these are the ones to touch
    if (!touched && !Object.keys(kc.placed).length && !kc.solved) for (const par of Object.values(p.parents)) { const q = R(par.at[0], par.at[1]); const ring = document.createElement('div'); ring.className = 'cue-ring'; place(ring, { x: q.x + 4, y: q.y + 4, w: q.w - 8, h: q.h - 8 }); layer.appendChild(ring); }
    dial(); kc.renderTray([]);
  }
  return {
    render,
    accept: () => false,
    drop() { return false; },
    tapTarget(tid) { if (!tid || kc.busy || kc.solved || !p.parents[tid]) return; touched = true; open = open === tid ? null : tid; render(); kc.cue('note'); },
    hint(level, step) { clearMarks(kc); const par = p.parents[step.id]; const q = R(par.at[0], par.at[1]); if (level === 1) glowAt(kc, q); else { const l = land(G, par, /^\d+$/.test(step.value) ? Number(step.value) : step.value); if (l) glowAt(kc, R(l[0], l[1]), { round: false }); } },
    clearHints: () => clearMarks(kc),
    locate(step) {
      if (open === step.id) { const b = kc.stagePieces.querySelector(`[data-r="dial-${step.value}"]`); if (b) return { type: 'tap', label: `choose ${step.value}`, from: centre(b) }; }
      const par = p.parents[step.id]; return { type: 'tap', label: `parent ${step.id}`, from: pageCentre(kc, R(par.at[0], par.at[1])) };
    },
    async turnDay() { dayDone = true; open = null; kc.cue('grow'); render(); await new Promise((r) => kc.later(r, 1500)); },
    unmount() {},
  };
  void [OFF, ghostAt];
}
