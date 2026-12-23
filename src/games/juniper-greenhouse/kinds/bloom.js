// p12: day flowers open only where the sun touches them. First place mirrors and a blind so that the light
// reaches the flowers she wants; then draw a route for the bee and one for the butterfly. A flower that is
// still a bud cannot be visited. The key sends the visitors out, one after the other.
import { parseGrid, traceLight, ORIENT, key as ck } from '../rules/bed.js';
import { beamSegments } from '../rules/paths.js';
import { runRoute, VISITORS, FLOWERS } from '../rules/route.js';
import { meadowFor } from '../judge.js';
import { fitGrid } from '../layout.js';
import { bedPiece, medallion, flowerHead } from '../art/pieces.js';
import { P, OFF, f } from '../art/paint.js';
import { place } from '../ui.js';
import { innerSvg, live, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, shake, turnBadge } from './common.js';
import { centre } from '../screens/puzzle.js';

const cheb = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
const ROUTE_COL = { bee: P.madderDk, butterfly: P.indigo2 };

export function bloom(kc) {
  const { p, lay, L } = kc;
  const g = p.g || (p.g = parseGrid(p.grid)); const m = meadowFor(p);
  const beams = p.hours.flat();
  const hasT = beams.some((b) => b.dir === 2);
  // a phone on its side: thin margins, and the visitors' chooser stands in a column beside the grid
  const cmp = lay.compact; const F = lay.frame; const B = lay.board; const tool = cmp ? 0 : 64 + 10; const toolW = cmp ? 60 : 0; const PAD = cmp || lay.narrow ? 2 : 6;
  const slim = cmp || lay.narrow; let eL = cmp ? 0.55 : 0.9; let eT = hasT ? (cmp ? 0.12 : 0.8) : (cmp ? 0.05 : 0.1);
  const aw = B.w - 2 * F - 2 * PAD - toolW; const ah = B.h - 2 * F - 2 * PAD - tool;
  const tmin = cmp ? 56 : 60; eL *= Math.max(0.1, Math.min(1, (aw / tmin - g.cols) / eL)); eT *= Math.max(0.1, Math.min(1, (ah / tmin - g.rows) / eT)); // the margins give way to cells of 60 px (56 on a phone on its side)
  const cell = Math.floor(Math.min(aw / (g.cols + eL), ah / (g.rows + eT), 108));
  const gx = Math.round(F + PAD + toolW + (aw - cell * (g.cols + eL)) / 2 + cell * eL); const gy = Math.round(F + PAD + tool + (ah - cell * (g.rows + eT)) / 2 + cell * eT);
  const cellRect = (c, r) => ({ x: gx + c * cell, y: gy + r * cell, w: cell, h: cell });
  const cx = (c) => gx + (c + 0.5) * cell; const cy = (r) => gy + (r + 0.5) * cell;
  let who = 'bee'; let flyer = null;
  const kinds = Object.keys(p.tray);
  const lit = () => { const t = traceLight(g, kc.placed.pieces, beams, true); return new Set(Object.keys(t.lit).filter((k) => t.lit[k] === 2)); };
  const counts = () => { const n = {}; for (const v of Object.values(kc.placed.pieces)) n[v.kind] = (n[v.kind] || 0) + 1; return n; };
  const routeOf = (v) => kc.placed.routes[v];
  const pol = () => { const out = new Set(); const open = lit(); for (const v of p.offered) { const r = routeOf(v); if (r.length) (runRoute(m, v, r, open) || new Set()).forEach((k) => out.add(k)); } return out; };
  function board() {
    const open = lit(); const pollinated = pol();
    let s = `<rect x="${gx - 8}" y="${gy - 8}" width="${cell * g.cols + 16}" height="${cell * g.rows + 16}" fill="${P.ink}" opacity=".85"/><rect x="${gx - 5}" y="${gy - 5}" width="${cell * g.cols + 10}" height="${cell * g.rows + 10}" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 7" stroke-linecap="round"/>`;
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const ch = g.cells[ck(c, r)]; const q = cellRect(c, r);
      s += `<rect x="${q.x + 1}" y="${q.y + 1}" width="${q.w - 2}" height="${q.h - 2}" fill="${ch === '#' ? P.iron : (c + r) % 2 ? P.oliveLt : P.olive}"/>`;
      if (ch !== '#') s += `<rect x="${q.x + 1}" y="${q.y + 1}" width="${q.w - 2}" height="${q.h - 2}" fill="none" stroke="${P.gold}" stroke-width="2" opacity=".55"/>`;
      if (ch === '#') s += `<circle cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h / 2)}" r="${f(cell * 0.32)}" fill="${P.indigo2}" stroke="${P.ink}" stroke-width="3"/><circle cx="${f(q.x + q.w / 2)}" cy="${f(q.y + q.h / 2)}" r="${f(cell * 0.12)}" fill="${P.gold}"/>`;
    }
    for (const b of beams) { const x = b.dir === 1 ? gx - cell * 0.5 : cx(b.c); const y = b.dir === 1 ? cy(b.r) : gy - cell * 0.45; s += `<g transform="translate(${f(x)} ${f(y)})">${[...Array(10)].map((_, k) => `<path d="M 0 ${-cell * 0.22} l 3 ${-cell * 0.1} h -6 Z" fill="${P.gold}" transform="rotate(${k * 36})"/>`).join('')}<circle r="${f(cell * 0.2)}" fill="${P.goldPale}" stroke="${P.ink}" stroke-width="2.4"/></g>`; }
    const { segs, ends } = beamSegments(g, kc.placed.pieces, beams, true);
    for (const sg of segs) {
      const wdt = cell * 0.5; const x0 = cx(sg.x0); const y0 = cy(sg.y0); const x1 = cx(sg.x1); const y1 = cy(sg.y1); const hz = Math.abs(y1 - y0) < 1e-6;
      s += `<rect x="${f(Math.min(x0, x1) - (hz ? 0 : wdt / 2))}" y="${f(Math.min(y0, y1) - (hz ? wdt / 2 : 0))}" width="${f(hz ? Math.abs(x1 - x0) : wdt)}" height="${f(hz ? wdt : Math.abs(y1 - y0))}" fill="${P.goldPale}" opacity=".48"/><path d="M ${f(x0)} ${f(y0)} L ${f(x1)} ${f(y1)}" stroke="${P.gold}" stroke-width="${f(cell * 0.05)}" stroke-dasharray="${f(cell * 0.05)} ${f(cell * 0.14)}" stroke-linecap="round"/>`;
    }
    for (const e of ends) if (e.kind === 'blind') s += `<rect x="${f(cx(e.c) - cell * 0.4)}" y="${f(cy(e.r) + cell * 0.05)}" width="${f(cell * 0.8)}" height="${f(cell * 0.4)}" fill="${P.ink}" opacity=".32"/>`;
    // flowers: a bud in the dark, open in the sun
    for (const [k, fl] of Object.entries(m.flowers)) {
      const [c, r] = k.split(',').map(Number); const q = cellRect(c, r); const isOpen = open.has(k);
      s += `<g transform="translate(${f(q.x + q.w * 0.08)} ${f(q.y + q.h * 0.0)}) scale(${f(q.w * 0.84 / 100)})" opacity="${isOpen ? 1 : 0.8}">${isOpen ? flowerHead(fl.species) : `<g transform="translate(50 34) scale(1.9)"><path d="M -14 14 C -22 -14 22 -14 14 14 Z" fill="${P.oliveDk}" stroke="${P.ink}" stroke-width="2.4"/><path d="M -6 6 C -10 -8 10 -8 6 6" fill="${P.olive}"/></g>`}</g>`;
      s += `<path d="M ${f(q.x + q.w / 2)} ${f(q.y + q.h * 0.62)} V ${f(q.y + q.h * 0.94)}" stroke="${P.olive}" stroke-width="4"/>`;
      if (fl.seed) s += `<g transform="translate(${f(q.x + q.w * 0.84)} ${f(q.y + q.h * 0.18)})"><circle r="${f(q.w * 0.17)}" fill="${pollinated.has(k) ? P.gold : P.cream}" stroke="${P.ink}" stroke-width="2.6"/><path d="M ${f(-q.w * 0.06)} ${f(q.w * 0.03)} q ${f(q.w * 0.06)} ${f(-q.w * 0.14)} ${f(q.w * 0.12)} 0" stroke="${P.ink}" stroke-width="2.4" fill="none"/></g>`;
    }
    for (const v of p.offered) {
      const rt = routeOf(v); if (!rt.length) continue;
      const pts = rt.map((k) => { const [c, r] = k.split(',').map(Number); return [cx(c), cy(r)]; });
      s += `<path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'} ${f(x)} ${f(y)}`).join(' ')}" fill="none" stroke="${ROUTE_COL[v]}" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/>`;
      pts.forEach(([x, y], i) => { s += `<g transform="translate(${f(x + (v === 'butterfly' ? 12 : -12))} ${f(y + 16)})"><circle r="13" fill="${ROUTE_COL[v]}"/><text y="5" text-anchor="middle" font-family="Andika" font-weight="700" font-size="15" fill="${P.cream}">${i + 1}</text></g>`; });
    }
    return s;
  }
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (let r = 0; r < g.rows; r++) for (let c = 0; c < g.cols; c++) {
      const ch = g.cells[ck(c, r)]; const q = cellRect(c, r); const k = ck(c, r);
      if (ch === '.') {
        const t = document.createElement('div'); t.className = 'target'; t.dataset.target = k; place(t, q); layer.appendChild(t);
        const pc = kc.placed.pieces[k];
        if (pc) { const e = document.createElement('div'); e.className = 'piece placed'; e.dataset.piece = k; e.dataset.from = k; e.dataset.r = `cell-${k}`; place(e, slim ? q : { x: q.x + 3, y: q.y + 3, w: q.w - 6, h: q.h - 6 }); e.innerHTML = `<svg viewBox="0 0 100 100">${bedPiece(pc.kind, pc.o)}</svg>`; layer.appendChild(e); }
      } else if (m.flowers[k]) { const t = document.createElement('div'); t.className = 'target'; t.dataset.target = k; t.dataset.r = `flower-${k}`; place(t, q); layer.appendChild(t); }
    }
    if (flyer) { const e = document.createElement('div'); e.className = 'piece bee-fly'; place(e, flyer.rect); e.innerHTML = medallion(flyer.v); layer.appendChild(e); }
    // chooser: whose route is she drawing
    let tl = kc.host.querySelector('.bed-tools'); if (!tl) { tl = document.createElement('div'); tl.className = 'bed-tools'; kc.host.appendChild(tl); }
    tl.replaceChildren();
    p.offered.forEach((v, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.className = `rtool medalbtn${who === v ? ' on' : ''}`; b.dataset.r = `who-${v}`; b.setAttribute('aria-label', `route for the ${v}`);
      if (cmp) { b.style.width = '56px'; b.style.height = '56px'; b.style.left = `${F + 4}px`; b.style.top = `${F + 4 + i * 64}px`; } else { b.style.left = `${F + 6 + i * 76}px`; b.style.top = `${F + 4}px`; } b.innerHTML = medallion(v);
      b.addEventListener('pointerdown', (e) => { e.stopPropagation(); who = v; render(); kc.cue('note'); });
      tl.appendChild(b);
    });
    const used = counts();
    kc.renderTray(kinds.map((k) => ({ id: k, label: k, count: p.tray[k] - (used[k] || 0), art: bedPiece(k, ORIENT[k][0]) })));
  }
  const ok = (v, k) => {
    const rt = routeOf(v); const fl = m.flowers[k]; if (!fl || rt.includes(k) || rt.length >= VISITORS[v].stamina) return false;
    if (!lit().has(k) || FLOWERS[fl.species].depth > VISITORS[v].tongue) return false;
    if (rt.length && cheb(rt[rt.length - 1].split(',').map(Number), k.split(',').map(Number)) > VISITORS[v].range) return false;
    return true;
  };
  const clone = () => structuredClone(kc.placed);
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? from !== 'tray' && !!kc.placed.pieces[from] : g.cells[tid] === '.' && (!kc.placed.pieces[tid] || tid === from)),
    drop(pid, from, tid) {
      const n = clone();
      if (tid === 'tray') { delete n.pieces[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      if (from === 'tray') n.pieces[tid] = { kind: pid, o: ORIENT[pid][0] }; else { n.pieces[tid] = n.pieces[from]; delete n.pieces[from]; }
      kc.commit(n, { cue: n.pieces[tid].kind === 'mirror' ? 'mirrorBeam' : 'blind', line: null }); kc.mood('reach', 800);
      if (ORIENT[n.pieces[tid].kind].length > 1) turnBadge(kc, cellRect(...tid.split(',').map(Number)));
      return true;
    },
    tap(pid, from) {
      const pc = kc.placed.pieces[from]; if (!pc) return false; const list = ORIENT[pc.kind]; if (list.length < 2) return true;
      const n = clone(); n.pieces[from] = { kind: pc.kind, o: list[(list.indexOf(pc.o) + 1) % list.length] }; kc.commit(n, { cue: 'rotate' });
      return true;
    },
    lift(pid, from, long) { if (long && from !== 'tray' && kc.placed.pieces[from]) { const n = clone(); delete n.pieces[from]; kc.commit(n, { cue: 'tuck' }); } },
    tapTarget(tid) {
      if (!tid || kc.busy || kc.solved || !m.flowers[tid]) return;
      if (!ok(who, tid)) { shake(kc, tid); kc.cue('tuck'); if (!lit().has(tid)) kc.say(L.h1, undefined); return; }
      const n = clone(); n.routes[who] = [...n.routes[who], tid];
      kc.commit(n, { cue: 'bee', line: L.place.open });
    },
    hint(level, step) {
      clearMarks(kc);
      if (step.id.startsWith('m:')) { const [c, r] = step.id.slice(2).split(',').map(Number); const q = cellRect(c, r); const [kind, o] = step.value.split('|'); if (level === 1) glowAt(kc, q, { round: false }); else ghostAt(kc, { x: q.x + 3, y: q.y + 3, w: q.w - 6, h: q.h - 6 }, bedPiece(kind, o)); }
      else { const [c, r] = step.value.split(',').map(Number); if (level === 1) glowAt(kc, cellRect(c, r)); else ghostAt(kc, cellRect(c, r), `<circle cx="50" cy="50" r="30" fill="${P.gold}"/>`); }
    },
    clearHints: () => clearMarks(kc),
    locate(step) {
      if (step.id.startsWith('m:')) {
        const k = step.id.slice(2); const [c, r] = k.split(',').map(Number); const [kind, o] = step.value.split('|'); const cur = kc.placed.pieces[k]; const to = pageCentre(kc, cellRect(c, r));
        if (cur && cur.kind === kind && cur.o !== o) return { type: 'tap', label: 'rotate', from: to };
        if (cur) { const e = kc.stagePieces.querySelector(`[data-piece="${k}"]`); return { type: 'drag', label: 'lift', from: e ? centre(e) : to, to: centre(kc.trayEl) }; }
        const from = trayCentre(kc, kind); return from ? { type: 'drag', label: kind, from, to } : null;
      }
      const [v] = step.id.split(':');
      if (v !== who) { const b = kc.host.querySelector(`[data-r="who-${v}"]`); return { type: 'tap', label: `choose ${v}`, from: centre(b) }; }
      const [c, r] = step.value.split(',').map(Number); return { type: 'tap', label: `flower ${step.value}`, from: pageCentre(kc, cellRect(c, r)) };
    },
    async turnDay() {
      for (const v of p.offered) {
        const rt = routeOf(v); if (!rt.length) continue;
        kc.cue('bee');
        for (const k of rt) { const [c, r] = k.split(',').map(Number); const q = cellRect(c, r); flyer = { v, rect: { x: q.x + q.w * 0.1, y: q.y - q.h * 0.15, w: q.w * 0.8, h: q.h * 0.8 } }; render(); await new Promise((res) => kc.later(res, 420)); }
      }
      flyer = null; render();
    },
    unmount() {},
  };
}
