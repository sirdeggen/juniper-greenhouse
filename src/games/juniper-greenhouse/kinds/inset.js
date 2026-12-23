// p01: five parts of a bean, each cut to its own shape. A part that is the wrong shape will not sink:
// the material itself shows the answer. Drag it in, or tap the part and tap the hollow.
import { PART_SHAPES, partArt } from '../art/pieces.js';
import { P, OFF, f } from '../art/paint.js';
import { acanthus } from '../art/motifs.js';
import { place } from '../ui.js';
import { innerSvg, live, plate, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, shake } from './common.js';
import { flower8, repeatDef } from '../art/motifs.js';
import { GENERIC } from '../lines.js';

const U = { w: 400, h: 330 };
const SLOT = { flower: [200, 58], stem: [200, 160], root: [200, 268], leaf: [96, 150], pod: [304, 148] };

export function inset(kc) {
  const { p, lay, S, L } = kc;
  const F = lay.frame; const bw = lay.board.w; const bh = lay.board.h;
  const u = Math.min((bw - 2 * F - 10) / (U.w + 28), (bh - 2 * F - 10) / (U.h + 16));
  const ox = (bw - U.w * u) / 2; const oy = (bh - U.h * u) / 2;
  const size = 98 * u;
  const rectOf = (name) => ({ x: ox + (SLOT[name][0] - 49) * u, y: oy + (SLOT[name][1] - 49) * u, w: size, h: size });
  const silhouette = (name, dark = true) => {
    const r = rectOf(name);
    const body = name === 'flower'
      ? flower8(50, 50, 46, { ink: 'madder' })
      : `<path d="${PART_SHAPES[name]}"/>`;
    return name === 'flower'
      ? `<g transform="translate(${f(r.x)} ${f(r.y)}) scale(${f(size / 100)})" opacity=".92"><g fill="${P.ink}">${[0, 1, 2, 3, 4, 5, 6, 7].map((k) => `<ellipse cx="${f(46 * 0.62)}" cy="0" rx="${f(46 * 0.42)}" ry="${f(46 * 0.2)}" transform="translate(50 50) rotate(${k * 45})"/>`).join('')}<circle cx="50" cy="50" r="13"/></g></g>`
      : `<g transform="translate(${f(r.x)} ${f(r.y)}) scale(${f(size / 100)})"><path d="${PART_SHAPES[name]}" fill="${dark ? P.ink : P.soil}" opacity=".9"/><path d="${PART_SHAPES[name]}" transform="translate(-1.6 -1.2)" fill="none" stroke="${P.indigoPale}" stroke-width="2" opacity=".7"/></g>`;
    void body;
  };
  function board() {
    const x = ox - 14 * u; const y = oy - 8 * u; const w = U.w * u + 28 * u; const h = U.h * u + 16 * u;
    const soilY = oy + 222 * u;
    let dots = ''; for (let i = 0; i < 46; i++) { const a = (i * 97) % 100; const b = (i * 53) % 100; dots += `<circle cx="${f(x + 6 + (a / 100) * (w - 12))}" cy="${f(soilY + 8 + (b / 100) * (y + h - soilY - 16))}" r="${i % 3 === 0 ? 2.4 : 1.6}" fill="${i % 2 ? P.rust : P.madderDk}" opacity=".8"/>`; }
    const plateBg = `${plate(x, y, w, h)}
<rect x="${f(x + 12)}" y="${f(soilY)}" width="${f(w - 24)}" height="${f(y + h - soilY - 12)}" fill="${P.soil}"/>${dots}
<path d="M ${f(x + 12)} ${f(soilY)} H ${f(x + w - 12)}" stroke="${P.ink}" stroke-width="2.4"/>
<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`;
    // faint printed outline of the plant, to say how the parts belong together
    const c = (n) => [ox + SLOT[n][0] * u, oy + SLOT[n][1] * u];
    const line = (a, b, curve = 0) => { const [x1, y1] = c(a); const [x2, y2] = c(b); return `M ${f(x1)} ${f(y1)} Q ${f((x1 + x2) / 2)} ${f((y1 + y2) / 2 - curve)} ${f(x2)} ${f(y2)}`; };
    const outline = `<path d="${line('flower', 'stem')} ${line('stem', 'root')} ${line('stem', 'leaf', 20)} ${line('stem', 'pod', 20)}" fill="none" stroke="${P.sage}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    const flourish = acanthus(x + 22 * u, y + 40 * u, 54 * u, -50, 'oliveLt') + acanthus(x + w - 22 * u, y + 40 * u, 54 * u, 230, 'oliveLt', { flip: true });
    const slots = Object.keys(SLOT).map((n) => (kc.placed[n] ? '' : silhouette(n))).join('');
    return `${plateBg}${outline}${flourish}${slots}`;
  }

  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    for (const n of Object.keys(SLOT)) {
      const t = document.createElement('div'); t.className = 'target'; t.dataset.target = n; place(t, rectOf(n)); t.style.borderRadius = '12px';
      layer.appendChild(t);
      if (kc.placed[n]) {
        const pc = document.createElement('div'); pc.className = 'piece placed'; pc.dataset.piece = n; pc.dataset.from = n; pc.dataset.r = `slot-${n}`;
        place(pc, rectOf(n)); pc.setAttribute('role', 'img'); pc.setAttribute('aria-label', `${n}, placed`);
        pc.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true">${partArt(n)}</svg>`;
        layer.appendChild(pc);
      }
    }
    const items = p.pieces.map((n) => ({ id: n, art: partArt(n), label: n, count: Object.values(kc.placed).includes(n) ? 0 : 1 }));
    kc.renderTray(items);
  }
  const free = (slot) => !kc.placed[slot];
  return {
    render,
    accept: (pid, tid, from) => (tid === 'tray' ? from !== 'tray' : pid === tid && free(tid)),
    drop(pid, from, tid) {
      if (tid === 'tray') { const n = { ...kc.placed }; delete n[from]; kc.commit(n, { cue: 'tuck' }); return true; }
      const n = { ...kc.placed }; if (from !== 'tray') delete n[from];
      n[tid] = pid;
      const done = p.slots.every((s) => n[s] === s);
      kc.commit(n, { cue: 'drop', line: done ? null : L.place[pid] });
      if (done) { kc.say(L.place[pid]); kc.later(() => kc.say(GENERIC.placed), 2200); }
      kc.mood('reach', 900);
      return true;
    },
    tapTarget(tid, near) { const t = tid || near; if (t && t !== 'tray') { shake(kc, t); kc.cue('tuck'); } },
    hint(level, step) {
      clearMarks(kc); const r = rectOf(step.id);
      if (level === 1) glowAt(kc, r); else ghostAt(kc, r, partArt(step.value));
    },
    clearHints: () => clearMarks(kc),
    locate(step) { const from = trayCentre(kc, step.value); const to = pageCentre(kc, rectOf(step.id)); return from ? { type: 'drag', label: step.value, from, to } : null; },
    async turnDay() {
      kc.host.classList.add('growing'); kc.cue('grow');
      await new Promise((r) => kc.later(r, 1500));
      kc.host.classList.remove('growing');
    },
    unmount() {},
  };
}
