// p00, the first bean: seed, soil, water, then the key. It cannot fail; each step has one answer.
import { toolArt } from '../art/pieces.js';
import { potted, plant } from '../art/plants.js';
import { P, OFF, f } from '../art/paint.js';
import { TUTORIAL } from '../lines.js';
import { place } from '../ui.js';
import { innerSvg, live, plate, glowAt, ghostAt, clearMarks, pageCentre, trayCentre, shake } from './common.js';
import { centre } from '../screens/puzzle.js';

const ORDER = ['seed', 'soil', 'water'];
export function tutorial(kc) {
  const { lay } = kc; const bw = lay.board.w; const bh = lay.board.h;
  const pw = Math.min(bw * 0.5, bh * 0.76); const potR = { x: bw / 2 - pw / 2, y: bh * 0.1, w: pw, h: pw * 1.05 };
  const sizeU = pw / 160;
  const steps = () => kc.placed.steps;
  const have = (s) => steps().includes(s);

  function board() {
    const x = potR.x; const y = potR.y; const w = potR.w; const h = potR.h; const u = sizeU;
    const soilTop = y + h * 0.36; const potBottom = y + h;
    const sprout = steps().includes('day');
    let s = `${plate(bw * 0.04, bh * 0.04, bw * 0.92, bh * 0.92)}<rect x="${f(bw * 0.1)}" y="${f(bh * 0.84)}" width="${f(bw * 0.8)}" height="14" fill="${P.rust}"/><rect x="${f(bw * 0.1)}" y="${f(bh * 0.84)}" width="${f(bw * 0.8)}" height="14" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`;
    // the pot in cross-section: a glass front so that the roots can be seen
    s += `<path d="M ${f(x)} ${f(y + h * 0.08)} H ${f(x + w)} L ${f(x + w * 0.9)} ${f(potBottom)} H ${f(x + w * 0.1)} Z" fill="${P.cream}" opacity=".9"/><path d="M ${f(x)} ${f(y + h * 0.08)} H ${f(x + w)} L ${f(x + w * 0.9)} ${f(potBottom)} H ${f(x + w * 0.1)} Z" fill="${P.sage}" opacity=".35"/>`;
    if (have('soil')) s += `<path d="M ${f(x + 5)} ${f(soilTop)} H ${f(x + w - 5)} L ${f(x + w * 0.9 - 3)} ${f(potBottom - 4)} H ${f(x + w * 0.1 + 3)} Z" fill="${have('water') ? '#3a2a20' : P.soil}"/>`;
    if (have('soil')) for (let i = 0; i < 26; i++) s += `<circle cx="${f(x + 14 + ((i * 53) % 100) / 100 * (w - 28))}" cy="${f(soilTop + 10 + ((i * 37) % 100) / 100 * (potBottom - soilTop - 20))}" r="${i % 3 ? 1.6 : 2.6}" fill="${i % 2 ? P.rust : P.madderDk}"/>`;
    if (have('seed')) {
      const sx = x + w / 2; const sy = have('soil') ? soilTop + h * 0.2 : soilTop + 10;
      s += `<g transform="translate(${f(sx)} ${f(sy)}) rotate(-24)"><ellipse rx="${f(14 * u)}" ry="${f(9 * u)}" fill="${P.rust}"/><ellipse rx="${f(14 * u)}" ry="${f(9 * u)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.2"/></g>`;
    }
    if (have('water')) for (let i = 0; i < 7; i++) s += `<path d="M ${f(x + 18 + i * (w - 36) / 6)} ${f(soilTop - 14 - (i % 2) * 12)} q 3 6 0 10 q -3 -4 0 -10" fill="${P.indigoPale}" stroke="${P.indigo2}" stroke-width="1.4"/>`;
    if (sprout) {
      s += `<path d="M ${f(x + w / 2)} ${f(soilTop + h * 0.2)} C ${f(x + w / 2 - 10)} ${f(soilTop + h * 0.4)} ${f(x + w / 2 + 14)} ${f(soilTop + h * 0.5)} ${f(x + w / 2 + 6)} ${f(potBottom - 12)} M ${f(x + w / 2)} ${f(soilTop + h * 0.3)} l -26 22 M ${f(x + w / 2 + 6)} ${f(soilTop + h * 0.4)} l 24 16" stroke="${P.cream}" stroke-width="4" fill="none" stroke-linecap="round"/>`;
      s += `<g transform="translate(${f(x + w / 2)} ${f(soilTop)}) scale(${f(u * 1.3)})">${plant('broadbean', { stage: 2 })}</g>`;
    }
    // the glass front: a bright stripe of window light, and where the soil will come to
    s += `<path d="M ${f(x + w * 0.16)} ${f(y + h * 0.2)} L ${f(x + w * 0.22)} ${f(potBottom - 18)}" stroke="${P.cream}" stroke-width="10" opacity=".55" stroke-linecap="round"/>`;
    if (!have('soil')) s += `<path d="M ${f(x + 12)} ${f(soilTop)} H ${f(x + w - 12)}" stroke="${P.gold}" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>`;
    s += `<path d="M ${f(x - 8)} ${f(y + h * 0.02)} H ${f(x + w + 8)} V ${f(y + h * 0.14)} H ${f(x - 8)} Z" fill="${P.rust}"/><path d="M ${f(x - 8)} ${f(y + h * 0.08)} H ${f(x + w + 8)}" stroke="${P.gold}" stroke-width="5"/><path d="M ${f(x - 8)} ${f(y + h * 0.02)} H ${f(x + w + 8)} V ${f(y + h * 0.14)} H ${f(x - 8)} Z" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>`;
    s += `<path d="M ${f(x)} ${f(y + h * 0.14)} L ${f(x + w * 0.1)} ${f(potBottom)} H ${f(x + w * 0.9)} L ${f(x + w)} ${f(y + h * 0.14)}" fill="none" stroke="${P.rust}" stroke-width="9" stroke-linejoin="round"/><path d="M ${f(x)} ${f(y + h * 0.14)} L ${f(x + w * 0.1)} ${f(potBottom)} H ${f(x + w * 0.9)} L ${f(x + w)} ${f(y + h * 0.14)}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4" stroke-linejoin="round"/>`;
    return s;
  }
  const potTarget = () => ({ x: potR.x, y: potR.y, w: potR.w, h: potR.h });
  function render() {
    innerSvg(kc); live(kc).innerHTML = board();
    const layer = kc.stagePieces; layer.replaceChildren();
    const t = document.createElement('div'); t.className = 'target'; t.dataset.target = 'pot'; place(t, potTarget()); layer.appendChild(t);
    kc.renderTray(ORDER.map((id) => ({ id, art: toolArt(id), label: id, count: have(id) ? 0 : 1 })));
  }
  const want = () => ORDER.find((s) => !have(s));
  void potted;
  return {
    render,
    accept: (pid, tid) => tid === 'pot' && pid === want(),
    drop(pid) {
      const n = structuredClone(kc.placed); n.steps.push(pid);
      kc.commit(n, { cue: pid === 'water' ? 'pour' : 'soil' });
      kc.mood('reach', 1000);
      const next = want();
      if (next) kc.say(TUTORIAL[next]); else kc.say(TUTORIAL.day);
      return true;
    },
    tapTarget(tid, near) { if (tid === 'pot' || near === 'pot') { shake(kc, 'pot'); kc.cue('tuck'); } },
    prepareDay(placed) { if (placed.steps.length === 3) { const n = structuredClone(placed); n.steps.push('day'); return n; } return placed; },
    hint(level, step) {
      clearMarks(kc);
      if (level === 1) { const e = kc.trayEl.querySelector(`[data-piece="${step.value}"]`); if (e) { const r = e.getBoundingClientRect(); const h = kc.host.getBoundingClientRect(); void h; const g = document.createElement('div'); g.className = 'glow hint-mark'; g.style.cssText = `left:${r.left - kc.trayEl.getBoundingClientRect().left - 6}px;top:${r.top - kc.trayEl.getBoundingClientRect().top - 6}px;width:${r.width + 12}px;height:${r.height + 12}px`; kc.trayEl.appendChild(g); } }
      else ghostAt(kc, potTarget(), toolArt(step.value));
    },
    clearHints: () => { clearMarks(kc); kc.trayEl.querySelectorAll('.hint-mark').forEach((n) => n.remove()); },
    locate(step) {
      if (step.value === 'day') return null;
      const from = trayCentre(kc, step.value); const to = pageCentre(kc, potTarget());
      return from ? { type: 'drag', label: step.value, from, to } : null;
    },
    async turnDay() { kc.cue('grow'); await new Promise((r) => kc.later(r, 1500)); },
    unmount() {},
  };
  void [centre, glowAt];
}
