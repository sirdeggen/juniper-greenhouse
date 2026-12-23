// The one screen all sixteen puzzles share: the room behind, the board in its iron frame, the tray,
// Audrey and Sorrel, the ribbon with the instruction, and the plaques. The kind of puzzle (inset, order,
// bed...) fills the board and the tray and says what a drop means; everything else is here.
import { layout, slotCount, traySlots } from '../layout.js';
import { byId, emptyPlacement, judge, count, setFlat, unsetFlat, nextId, chapterOf, PUZZLE_IDS } from '../judge.js';
import { nextStep, allSteps, needsUndo, inTheWay } from '../hint.js';
import { PUZZLE_LINES, GENERIC, UI, TUTORIAL, CHAPTERS } from '../lines.js';
import { roomScene } from '../scenes/room.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { P, OFF } from '../art/paint.js';
import { ironFrame } from '../art/motifs.js';
import { plaque, ribbon, onPress, place, pieceEl, html } from '../ui.js';
import { createDnd } from '../board.js';
import { icon } from '../art/pieces.js';
import { KINDS } from '../kinds/index.js';
import { mendPage } from './mend.js';

const figureBox = (r, bust) => { if (bust) return { x: r.x, y: r.y, w: r.w, h: r.h }; const s = r.h / 320; return { x: r.x - 30 * s, y: r.y - 10 * s, w: 260 * s, h: 330 * s }; };
const FIG_VB = '-30 -10 260 330'; const BUST_VB = '36 8 128 132';
const sorrelBox = (r) => { const s = r.w / 190; return { x: r.x + r.w / 2 - 110 * s, y: r.y + r.h - 122 * s, w: 260 * s, h: 140 * s }; };

export function trayBg(rect) {
  const { w, h } = rect;
  const d = `M 2 2 H ${w - 2} V ${h - 2} H 2 Z`;
  let vine = ''; const n = Math.floor(w / 46);
  for (let i = 0; i < n; i++) { const x = 20 + i * ((w - 40) / Math.max(1, n - 1)); vine += `<path d="M ${x} ${h - 8} q 8 -7 14 0" fill="none" stroke="${P.gold}" stroke-width="2" stroke-linecap="round"/><circle cx="${x + 7}" cy="${h - 11}" r="2" fill="${P.gold}"/>`; }
  return `<svg class="tbg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" transform="${OFF}" fill="${P.indigoPale}" opacity=".5"/><path d="${d}" fill="${P.madderDk}"/><path d="M 8 8 H ${w - 8} V ${h - 8} H 8 Z" fill="none" stroke="${P.gold}" stroke-width="2" stroke-dasharray="1.5 8" stroke-linecap="round"/><path d="${d}" transform="${OFF}" fill="none" stroke="${P.ink}" stroke-width="2.4"/>${vine}</svg>`;
}

export function mount(ctx, { id, replay = false }) {
  const p = byId(id); const S = ctx.session; const L = PUZZLE_LINES[id];
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: slotCount(p), aside: true });
  const el = document.createElement('div'); el.className = `screen puzzle ch${p.ch}`;
  ctx.stage.appendChild(el);

  // A page that is already mended is never played again from the saved slot (a turn of the screen while
  // the mended card was open used to leave a frozen board): go on to wherever the story is.
  if (!replay && S.done[id]) {
    const nid = S.puzzle; const same = nid && chapterOf(nid) === p.ch;
    const redirect = () => (ctx.wiping ? setTimeout(redirect, 60) : ctx.go(same ? 'puzzle' : 'rest', same ? { id: nid } : { chapter: p.ch }, { instant: true }));
    setTimeout(redirect, 0);
    return { el, ribbon: null, info: () => ({ busy: true }), next: () => null, unmount() {} };
  }
  let cur = !replay && S.cur?.id === id ? S.cur : null;
  if (!cur) {
    cur = { id, placed: replay && S.sols[id] ? structuredClone(S.sols[id]) : emptyPlacement(p), undo: [], day: 0, hint: 0 };
    if (!replay) { S.cur = cur; S.puzzle = id; S.chapter = p.ch; S.phase = 'play'; S.started = true; ctx.save(); }
  }
  const persist = () => { if (!replay && !solved) { S.cur = cur; ctx.save(); } };
  let busy = false; let solved = !!S.done[id] && !replay; let destroyed = false; let nudgeTimer = null; let lastNudge = -Infinity;
  const timers = new Set();
  const later = (fn, ms) => { const t = setTimeout(() => { timers.delete(t); if (!destroyed) fn(); }, ms); timers.add(t); return t; };

  // the room, characters, board, tray
  el.insertAdjacentHTML('beforeend', roomScene(p.ch, w, h));
  const aud = html('<div class="actor audrey"></div>'); place(aud, figureBox(lay.audrey, lay.bust));
  const audVb = lay.bust ? BUST_VB : FIG_VB;
  aud.innerHTML = `<svg viewBox="${audVb}" aria-hidden="true">${PEOPLE.audrey('idle', 1)}</svg>`;
  const sor = html('<div class="actor sorrel"></div>'); place(sor, sorrelBox(lay.sorrel));
  sor.innerHTML = `<svg viewBox="-110 -60 260 140" aria-hidden="true">${sorrel('idle')}</svg>`;
  el.append(aud, sor);
  if (lay.bust) { aud.classList.add('bust'); sor.style.display = 'none'; } // on a phone only her portrait fits; Sorrel's wiggle is hers
  const setAudrey = (state) => { aud.querySelector('svg').innerHTML = PEOPLE.audrey(state, 1); };
  const setSorrel = (state, aim = 0) => { sor.querySelector('svg').innerHTML = sorrel(state, aim); };
  let moodTimer = null;
  const mood = (state, ms = 1600) => { setAudrey(state); if (state === 'glad' || state === 'reach') { aud.classList.remove('hop'); void aud.offsetWidth; aud.classList.add('hop'); } clearTimeout(moodTimer); moodTimer = later(() => { setAudrey('idle'); }, ms); };

  const host = html('<div class="boardhost"></div>'); place(host, lay.board);
  host.innerHTML = `<svg class="bframe" viewBox="0 0 ${lay.board.w} ${lay.board.h}" aria-hidden="true">${ironFrame(0, 0, lay.board.w, lay.board.h, lay.frame)}</svg><div class="bpieces"></div>`;
  const trayEl = html('<div class="tray"></div>');
  if (lay.tray) { place(trayEl, lay.tray); trayEl.innerHTML = trayBg(lay.tray); }
  el.append(host, trayEl);
  host.dataset.r = 'board'; if (lay.tray) trayEl.dataset.r = 'tray';
  const rib = ribbon(lay.ribbon); el.appendChild(rib.el);
  rib.el.classList.add('tappable');
  // The ribbon always comes back to the task: a fact or a reaction shows for a while, then the instruction returns,
  // and a tap on the ribbon says the instruction (or, if it is already showing, says it again).
  let promptTimer = null;
  const promptText = p.kind === 'tutorial' ? TUTORIAL.seed : L.prompt;
  rib.el.addEventListener('pointerdown', () => { if (p.kind === 'tutorial' || rib.text === promptText) ctx.repeat(); else { clearTimeout(promptTimer); ctx.line(promptText); } });

  // plaques
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home });
  const voice = plaque({ id: 'voice', label: 'Voice', aria: S.settings.voice ? UI.voiceOn : UI.voiceOff, ic: S.settings.voice ? 'voiceOn' : 'voiceOff', rect: lay.voice });
  const sound = plaque({ id: 'sound', label: 'Sound', aria: S.settings.sound ? UI.soundOn : UI.soundOff, ic: S.settings.sound ? 'soundOn' : 'soundOff', rect: lay.sound });
  const diary = plaque({ id: 'diary', label: UI.diary, ic: 'diary', rect: lay.diary });
  const back = plaque({ id: 'back', label: UI.undo, ic: 'back', rect: lay.back });
  const hint = plaque({ id: 'hint', label: UI.hint, ic: 'hint', rect: lay.hint, cls: 'big' });
  const key = plaque({ id: 'key', label: 'Turn the\nday', aria: UI.day, ic: 'key', rect: lay.key, cls: 'big key', pointed: true });
  for (const [b, name] of [[home, 'home'], [voice, 'voice'], [sound, 'sound'], [diary, 'diary'], [back, 'back'], [hint, 'hint'], [key, 'key']]) { b.dataset.r = name; el.appendChild(b); }

  const dnd = createDnd(el, {
    accept: (pid, tid, from, hover) => kind.accept?.(pid, tid, from, hover) ?? false,
    onDrop: (pid, from, tid, how) => { if (busy || solved) return false; clearHints(); return kind.drop(pid, from, tid, how); },
    onTap: (pid, from) => (busy || solved ? true : kind.tap?.(pid, from) ?? false),
    onTapTarget: (tid, near, pt) => kind.tapTarget?.(tid, near, pt),
    onLift: (pid, from, long) => { clearHints(); kind.lift?.(pid, from, long); ctx.cue('lift'); if (!long) mood('hold', 2400); },
  });

  const kc = {
    p, lay, el, host, trayEl, ctx, dnd, S, L,
    get placed() { return cur.placed; },
    get cur() { return cur; },
    get busy() { return busy; },
    get solved() { return solved; },
    later, mood, setSorrel, aud, sor,
    stagePieces: host.querySelector('.bpieces'),
    /** Make a new placement the current one: undo stack, save, redraw. */
    commit(next, { cue = 'drop', line = null } = {}) {
      cur.undo = [...cur.undo, structuredClone(cur.placed)].slice(-100);
      cur.placed = next; cur.day = 0; cur.hint = 0; hintLevel = 0;
      persist(); kind.render(); updateKey();
      if (cue) ctx.cue(cue);
      if (line) ctx.line(line);
      resetNudge();
    },
    say(text, who) { ctx.line(text, { who }); },
    cue: (k) => ctx.cue(k),
    renderTray(items) {
      trayEl.replaceChildren(...[...trayEl.children].filter((c) => c.classList.contains('tbg')));
      const rects = traySlots(lay, items.length);
      items.forEach((it, i) => {
        const r = rects[i];
        const slot = html('<div class="slot"></div>'); place(slot, { x: r.x - lay.tray.x, y: r.y - lay.tray.y, w: r.w, h: r.h });
        trayEl.appendChild(slot);
        if (!(it.count > 0)) return;
        const pc = pieceEl({ id: it.id, from: 'tray', art: it.art, rect: { x: r.x - lay.tray.x, y: r.y - lay.tray.y, w: r.w, h: r.h }, label: it.label, cls: it.cls || '', vb: it.vb });
        if (it.count > 1) pc.insertAdjacentHTML('beforeend', `<span class="count">${it.count}</span>`);
        pc.dataset.r = `tray-${it.id}`;
        trayEl.appendChild(pc);
      });
    },
    slotRect: (i, n) => traySlots(lay, n)[i],
    finish: () => finish(),
  };
  const kind = KINDS[p.kind](kc);
  kc.kind = kind;

  /* ---------------------------------------------------------------- the key, hints, undo */
  let hintLevel = cur.hint || 0;
  // From the third chapter on the key does not glow when the arrangement is right: she tries the day to find out
  // (the pulse would tell her the moment she is right, and she could just feel her way there).
  let keyTried = !!cur.day;
  const updateKey = () => {
    const ready = !solved && judge(p, cur.placed).solved && (p.diff < 4 || keyTried);
    key.classList.toggle('is-ready', ready);
    back.classList.toggle('is-off', solved || (!cur.undo.length && !cur.day));
  };
  function clearHints() { kind.clearHints?.(); hintLevel = 0; cur.hint = 0; }
  function resetNudge() {
    clearTimeout(nudgeTimer);
    nudgeTimer = setTimeout(nudge, 25000);
  }
  function nudge() {
    if (destroyed || document.hidden || solved) return;
    if (performance.now() - lastNudge < 60000) { resetNudge(); return; }
    lastNudge = performance.now();
    sor.classList.add('wiggle'); setSorrel('thinking'); if (lay.bust) setAudrey('thinking');
    later(() => { sor.classList.remove('wiggle'); setSorrel('idle'); if (lay.bust) setAudrey('idle'); }, 2600);
  }

  onPress(home, () => ctx.home());
  onPress(voice, () => {
    const on = ctx.toggleVoice();
    voice.querySelector('.ic').outerHTML = icon(on ? 'voiceOn' : 'voiceOff');
    if (on) ctx.repeat();
  });
  onPress(sound, () => {
    const on = ctx.toggleSound();
    sound.querySelector('.ic').outerHTML = icon(on ? 'soundOn' : 'soundOff');
  });
  onPress(diary, () => { persist(); ctx.go('diary', { back: { screen: 'puzzle', params: { id, replay } } }); });
  onPress(back, () => {
    if (busy || solved) return;
    if (cur.day) { cur.day = 0; persist(); kind.render(); updateKey(); ctx.line(GENERIC.undone, { speak: false }); return; }
    const prev = cur.undo[cur.undo.length - 1];
    if (!prev) return;
    cur.undo = cur.undo.slice(0, -1); cur.placed = prev; hintLevel = 0; cur.hint = 0;
    persist(); kind.render(); updateKey(); ctx.cue('tuck'); ctx.line(GENERIC.undone, { speak: false });
  }, { repeat: true });
  onPress(hint, () => {
    if (busy || solved) return;
    hintLevel = Math.min(3, hintLevel + 1); cur.hint = hintLevel; persist(); resetNudge();
    const step = nextStep(p, cur.placed);
    if (!step) { ctx.line(GENERIC.dayOpen); return; }
    clearHintsVisual();
    if (hintLevel < 3 && undoFirst(step)) { ctx.line(GENERIC.undoFirst); back.classList.add('hl'); later(() => back.classList.remove('hl'), 3200); return; }
    if (hintLevel === 1) { ctx.line(L.h1 || GENERIC.hint1); setSorrel('point', 0); later(() => setSorrel('idle'), 2400); kind.hint(1, step); }
    else if (hintLevel === 2) { ctx.line(GENERIC.hint2); kind.hint(2, step); }
    else { ctx.line(GENERIC.hint3); setSorrel('glad'); showAll(); }
  });
  const undoFirst = (step) => needsUndo(p, cur.placed, step);
  function clearHintsVisual() { kind.clearHints?.(); }
  async function showAll() {
    busy = true;
    // Sorrel first takes back what is in the way (pieces no stored answer uses, and any beyond the tray), one by one
    if (['bed', 'bloom', 'meadow', 'plan'].includes(p.kind)) {
      for (const id of inTheWay(p, cur.placed)) {
        const back2 = unsetFlat(p, cur.placed, id);
        cur.undo = [...cur.undo, structuredClone(cur.placed)].slice(-100); cur.placed = back2; persist(); kind.render(); ctx.cue('tuck');
        await new Promise((r) => later(r, 450));
        if (destroyed) return;
      }
    }
    for (let guard = 0; guard < 24; guard++) {
      const step = nextStep(p, cur.placed);
      if (!step) break;
      if (p.kind === 'tutorial' && step.value === 'day') break; // Sorrel never turns the day: the key pulses instead
      const next = kind.apply ? kind.apply(step) : setFlat(p, cur.placed, step.id, step.value);
      cur.undo = [...cur.undo, structuredClone(cur.placed)].slice(-100); cur.placed = next; persist(); kind.render(); ctx.cue('drop');
      await new Promise((r) => later(r, 700));
      if (destroyed) return;
    }
    busy = false; setSorrel('idle'); updateKey(); hintLevel = 0; cur.hint = 0;
    keyTried = true;
    if (judge(p, cur.placed).solved || p.kind === 'tutorial') { ctx.line(GENERIC.placed); key.classList.add('is-ready'); }
  }
  onPress(key, async () => {
    if (busy || solved) return;
    busy = true; keyTried = true; clearHints(); ctx.cue('dayKey');
    key.firstElementChild?.classList.add('turn');
    if (kind.prepareDay) cur.placed = kind.prepareDay(cur.placed);
    cur.day = 1; persist();
    const verdict = judge(p, cur.placed);
    await (kind.turnDay?.(verdict) ?? new Promise((r) => later(r, 1500)));
    if (destroyed) return;
    busy = false;
    if (verdict.solved) { finish(); } else { ctx.line(p.kind === 'tutorial' ? (TUTORIAL[['seed', 'soil', 'water'].find((x) => !cur.placed.steps.includes(x))] || GENERIC.notYet) : GENERIC.notYet); setAudrey('thinking'); later(() => setAudrey('idle'), 1800); updateKey(); }
  });

  /* ---------------------------------------------------------------- solved */
  function finish() {
    if (solved || destroyed) return;
    solved = true; busy = true;
    ctx.cue('bloom'); mood('glad', 2200); setSorrel('glad'); ctx.line(L.solved);
    if (!replay) {
      S.done[id] = { at: Object.keys(S.done).length + 1 };
      S.sols[id] = structuredClone(cur.placed);
      S.cur = null;
      const nid = nextId(id);
      S.puzzle = nid; S.chapter = p.ch;
      S.phase = !nid || chapterOf(nid) !== p.ch ? 'rest' : 'play';
      ctx.save();
    }
    later(() => mendPage(ctx, el, p, { replay, onDone: () => proceed() }), 2600);
  }
  function proceed() {
    if (replay) { ctx.go('diary', { page: id }); return; }
    const nid = S.puzzle;
    if (!nid || chapterOf(nid) !== p.ch) { ctx.go('rest', { chapter: p.ch }); return; }
    ctx.go('puzzle', { id: nid });
  }

  /* ---------------------------------------------------------------- start */
  kind.render(); updateKey();
  ctx.bed(p.ch);
  const lines = [L.prompt, L.h1, GENERIC.hint1, GENERIC.hint2, GENERIC.hint3, ...Object.values(L.place || {}), L.solved, L.diary];
  const nx = PUZZLE_IDS[PUZZLE_IDS.indexOf(id) + 1]; if (nx) lines.push(PUZZLE_LINES[nx].prompt);
  ctx.prepare(lines);
  ctx.line(p.kind === 'tutorial' ? TUTORIAL.seed : L.prompt);
  resetNudge();
  void [CHAPTERS, allSteps, count];

  return {
    el, ribbon: rib,
    onLine(text, { ribbon: onRibbon = true } = {}) {
      clearTimeout(promptTimer);
      if (p.kind === 'tutorial' || !onRibbon || solved || destroyed || text === promptText || el.querySelector('.mend')) return;
      promptTimer = setTimeout(() => { if (!destroyed && !solved) ctx.line(promptText, { speak: false }); }, 7000);
    },
    info: () => ({ puzzleId: id, kind: p.kind, placed: count(p, cur.placed), day: cur.day, hintLevel, busy: busy || solved }),
    next: () => {
      if (el.querySelector('.mend')) return el.querySelector('.mend [data-r=go]') ? { type: 'tap', label: 'go', from: centre(el.querySelector('.mend [data-r=go]')) } : null;
      if (busy) return null;
      if (judge(p, cur.placed).solved) return { type: 'tap', label: 'key', from: centre(key) };
      const step = nextStep(p, cur.placed);
      if (!step) return { type: 'tap', label: 'key', from: centre(key) };
      if (undoFirst(step) && cur.undo.length) return { type: 'tap', label: 'back', from: centre(back) };
      return kind.locate(step) || { type: 'tap', label: 'key', from: centre(key) };
    },
    unmount() { destroyed = true; clearTimeout(promptTimer); clearTimeout(nudgeTimer); clearTimeout(moodTimer); timers.forEach(clearTimeout); dnd.destroy(); kind.unmount?.(); },
  };
}
export const centre = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) }; };
