// The resting place at the end of a chapter, and the place she can visit at any time: the Conservatory with
// every bay she has woken, Audrey and Sorrel in front, and three equal picture buttons. It never moves on
// by itself. Tap a plant to hear its name and one true fact; tap Sorrel; tap the little ones.
import { CHAPTERS, CHOICES, FACTS, GENERIC, UI } from '../lines.js';
import { layout } from '../layout.js';
import { packHits } from '../screenlayout.js';
import { bayArt, bayState, BAY_NAMES } from '../scenes/conservatory.js';
import { P, OFF, f, skyBands, defs, rng } from '../art/paint.js';
import { acanthus, flower8, repeatDef } from '../art/motifs.js';
import { PEOPLE, sorrel } from '../art/characters.js';
import { plaque, onPress, ribbon, place, html } from '../ui.js';
import { icon } from '../art/pieces.js';
import { plant } from '../art/plants.js';
import { PUZZLE_IDS } from '../judge.js';
import { morrisGround } from '../art/ground.js';
import { hushPointers } from '../../../press.js';

const SKY = { 1: 'dawn', 2: 'noon', 3: 'storm', 4: 'dusk', 5: 'night' };

export function mount(ctx, { chapter = 1, visit = false }) {
  const S = ctx.session; const ch = Math.max(1, Math.min(5, chapter)); const C = CHAPTERS[ch - 1];
  const { w, h } = ctx.size(); const lay = layout(w, h, ctx.insets(), { slots: 0 });
  const el = document.createElement('div'); el.className = `screen rest ch${ch}`; ctx.stage.appendChild(el);
  if (!visit && !S.rested[ch]) { S.rested[ch] = true; ctx.sitting.chapters += 1; }
  S.phase = visit ? S.phase : 'rest'; if (!visit) S.chapter = ch; ctx.save();
  let focus = ch; let timers = []; const later = (fn, ms) => { const t = setTimeout(fn, ms); timers.push(t); return t; };
  const landscape = w > h; const focusMode = !landscape || lay.compact; // portrait and compact: one bay in focus, the others open it
  // the foot of the picture is a quiet tile strip that holds the three buttons; nothing is drawn behind them
  const btnH = lay.compact ? 64 : 96; const btnY = lay.safe.y1 - btnH; const bandTop = btnY - 16; const band = h - bandTop;
  const skyName = SKY[focus] || 'noon';
  const stage = html('<div class="rest-art"></div>'); el.appendChild(stage);
  const plantsLayer = html('<div class="rest-hits"></div>'); el.appendChild(plantsLayer);

  const bayRects = () => {
    if (lay.compact) {
      // a phone on its side: the bay in focus is wide enough for every plant to have a hit of its own, the others are narrow doors to it
      const top = lay.ribbon.y + lay.ribbon.h + 18; const bh = Math.min(Math.round(h * 0.47), bandTop - top - 4); const gap = 6; const x0 = lay.safe.x0; const total = lay.safe.x1 - x0 - gap * 4; const door = 76;
      let x = x0; return [1, 2, 3, 4, 5].map((n) => { const ww = n === focus ? total - 4 * door : door; const r = { x, y: top, w: ww, h: bh }; x += ww + gap; return r; });
    }
    if (landscape) {
      const top = lay.ribbon.y + lay.ribbon.h + 18; const bh = Math.round(h * 0.47); const gap = 6; const x0 = lay.safe.x0; const total = lay.safe.x1 - x0 - gap * 4;
      const wt = [1, 1, 1, 1, 1.15].map((v, i) => (i + 1 === focus ? v * 1.5 : v)); const sum = wt.reduce((a, b) => a + b, 0);
      let x = x0; return wt.map((v, i) => { const ww = Math.round((total * v) / sum); const r = { x, y: top, w: ww, h: bh }; x += ww + gap; return r; });
    }
    const top = lay.ribbon.y + lay.ribbon.h + 12; const gp = 10; const mini = Math.round((lay.safe.x1 - lay.safe.x0 - 3 * gp) / 4); const mh = Math.round(h * 0.1);
    const rects = []; let k = 0;
    for (let i = 0; i < 5; i++) { if (i + 1 === focus) { rects.push(null); continue; } rects.push({ x: lay.safe.x0 + k * (mini + gp), y: top, w: mini, h: mh }); k += 1; }
    rects[focus - 1] = { x: lay.safe.x0, y: top + mh + 14, w: lay.safe.x1 - lay.safe.x0, h: Math.round(h * 0.4) };
    return rects;
  };
  function draw() {
    const rects = bayRects(); const baseY = Math.max(...rects.map((r) => r.y + r.h));
    let svg = `<svg class="room" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true">${defs()}<defs>${repeatDef('restwall', 'glow', 200, 250)}</defs>`;
    svg += `${skyBands(skyName, 0, 0, w, baseY)}`;
    if (skyName === 'night' || skyName === 'dusk') svg += `<circle cx="${f(w * 0.12)}" cy="${f(h * 0.16)}" r="${f(Math.min(w, h) * 0.05)}" fill="${P.cream}"/>`;
    svg += `<path d="M 0 ${f(baseY - 30)} C ${f(w * 0.2)} ${f(baseY - 70)} ${f(w * 0.45)} ${f(baseY - 20)} ${f(w * 0.7)} ${f(baseY - 56)} S ${w} ${f(baseY - 30)} ${w} ${f(baseY - 40)} V ${f(baseY)} H 0 Z" fill="${P.ink}" opacity=".2"/>`;
    const hits = []; let bays = '';
    rects.forEach((r, i) => {
      const n = i + 1; const st = bayState(S.done, n);
      const art = bayArt(n, st, r, { sky: n === 4 && focus === 4 ? 'dusk' : null, id: `rb${n}`, marks: { lettuce: S.choices.lettuce, tonic: S.choices.tonic, staked: S.choices.staked } });
      bays += `<g filter="url(#wob2)">${art.svg}</g>`;
      hits.push({ n, r, plants: art.plants, st });
    });
    svg += `${bays}`;
    svg += morrisGround(w, h, baseY, { print: S.hung >= 0 ? S.prints[S.hung] : null, path: { cx: w / 2, topW: w * 0.1, botW: w * (landscape ? 0.34 : 0.5) }, seed: 11 + ch, band, chapter: ch });
    // the Great Bed on the lawn, once she has planted it: a raised terracotta bed with the plants she chose, in their cells
    if (S.done.p15 && S.sols.p15) {
      const cells = Object.entries(S.sols.p15).map(([k, name]) => { const [c, r] = k.split(',').map(Number); return { c, r, name }; }).sort((a2, b2) => a2.c - b2.c || a2.r - b2.r);
      const bw = Math.min(w * 0.66, 760); const bx = (w - bw) / 2; const bh2 = Math.min(104, Math.max(70, bandTop - baseY - 34)); const by2 = bandTop - bh2 - 10;
      svg += `<rect x="${f(bx - 8)}" y="${f(by2 - 6)}" width="${f(bw + 16)}" height="${f(bh2 + 14)}" fill="${P.rust}"/><rect x="${f(bx)}" y="${f(by2)}" width="${f(bw)}" height="${f(bh2)}" fill="${P.soil}"/><rect x="${f(bx - 8)}" y="${f(by2 - 6)}" width="${f(bw + 16)}" height="${f(bh2 + 14)}" transform="translate(1.4 .9)" fill="none" stroke="${P.ink}" stroke-width="2.6"/><path d="M ${f(bx - 4)} ${f(by2 - 1)} H ${f(bx + bw + 4)}" stroke="${P.gold}" stroke-width="2.4" stroke-dasharray="2 8" stroke-linecap="round"/>`;
      const sc = bh2 / 118; cells.forEach(({ name }, i) => { svg += `<g transform="translate(${f(bx + (bw / cells.length) * (i + 0.5))} ${f(by2 + bh2 - 8)}) scale(${f(sc * 0.95)})">${plant(name, { stage: 4 })}</g>`; });
    }
    svg += '</svg>';
    stage.innerHTML = svg;
    plantsLayer.replaceChildren();
    for (const { n, r: rr, plants, st } of hits) {
      const bay = document.createElement('div'); bay.className = 'bayhit'; bay.dataset.bay = n; place(bay, rr); const doorOnly = focusMode && n !== focus;
      let downHere = false; bay.addEventListener('pointerdown', () => { downHere = true; });
      bay.addEventListener('pointerup', () => { if (!downHere || overlay) { downHere = false; return; } downHere = false; if (!focusMode || n === focus) openDiary(n); else { focus = n; draw(); } });
      if (doorOnly) { bay.dataset.r = `bay-${n}`; bay.setAttribute('role', 'button'); bay.setAttribute('aria-label', `${BAY_NAMES[n - 1] || `Bay ${n}`}`); }
      plantsLayer.appendChild(bay);
      if (doorOnly) continue;
      // the plants of a bay have hits of their own that never cover each other
      const spots = packHits(plants.map((pl) => ({ x: pl.x, y: pl.y, w: pl.w, h: pl.h })), { x: Math.max(rr.x, lay.safe.x0), y: rr.y, w: Math.min(rr.w, lay.safe.x1 - Math.max(rr.x, lay.safe.x0)), h: rr.h }, lay.compact ? 56 : 60);
      plants.forEach((pl, pi) => {
        const t = document.createElement('div'); t.className = 'planthit'; t.dataset.r = `plant-${pl.species}`; t.setAttribute('role', 'button'); t.setAttribute('aria-label', `${pl.species}`);
        place(t, spots[pi]);
        let tDown = false; t.addEventListener('pointerdown', () => { tDown = true; });
        t.addEventListener('pointerup', (e) => { e.stopPropagation(); if (!tDown || overlay) { tDown = false; return; } tDown = false; tapPlant(pl.species); });
        plantsLayer.appendChild(t);
      });
      void st;
    }
  }
  function openDiary(n) { ctx.go('diary', { page: PUZZLE_IDS[Math.min(PUZZLE_IDS.length - 1, (n - 1) * 3 + 1)], back: { screen: 'rest', params: { chapter: ch, visit } } }); }
  function tapPlant(sp) {
    ctx.cue('note'); setSorrel('glad'); later(() => setSorrel('idle'), 1400);
    if (sp === 'lettuce') { openChoice('lettuce'); return; }
    if (sp === 'bean' && ch >= 3) { ctx.go('choice', { which: 'tonic', back: { screen: 'rest', params: { chapter: ch, visit } } }); return; }
    ctx.line(FACTS[sp] || '');
  }

  // Audrey and Sorrel
  const ah = Math.round(h * (landscape ? 0.3 : 0.26)); const s = ah / 320;
  const aud = html('<div class="actor audrey"></div>'); const ax = lay.safe.x0 + 6; const feet = bandTop - 26;
  place(aud, { x: ax - 30 * s, y: feet - ah - 10 * s, w: 260 * s, h: 330 * s });
  const setAud = (st) => { aud.innerHTML = `<svg viewBox="-30 -10 260 330" aria-hidden="true">${PEOPLE.audrey(st, 1)}</svg>`; };
  setAud('glad');
  const ss = ah * 0.5 / 190; const sor = html('<div class="actor sorrel"></div>');
  place(sor, { x: landscape ? lay.safe.x1 - ah * 0.95 - 110 * ss : ax + ah * 0.62, y: feet - 124 * ss, w: 260 * ss, h: 140 * ss });
  const setSorrel = (st) => { sor.innerHTML = `<svg viewBox="-110 -60 260 140" aria-hidden="true">${sorrel(st)}</svg>`; };
  setSorrel('idle');
  sor.style.pointerEvents = lay.compact ? 'none' : 'auto'; sor.addEventListener('pointerup', () => { ctx.cue('hum'); setSorrel('glad'); later(() => setSorrel('idle'), 1500); });
  el.append(aud, sor);
  later(() => setAud('idle'), 2400);

  const rib = ribbon(lay.ribbon); el.appendChild(rib.el); rib.el.classList.add('tappable'); rib.el.addEventListener('pointerdown', () => ctx.repeat());
  const home = plaque({ id: 'home', label: UI.home, ic: 'home', rect: lay.home }); home.dataset.r = 'home';
  const voice = plaque({ id: 'voice', label: 'Voice', aria: S.settings.voice ? UI.voiceOn : UI.voiceOff, ic: S.settings.voice ? 'voiceOn' : 'voiceOff', rect: lay.voice }); voice.dataset.r = 'voice';
  const sound = plaque({ id: 'sound', label: 'Sound', aria: S.settings.sound ? UI.soundOn : UI.soundOff, ic: S.settings.sound ? 'soundOn' : 'soundOff', rect: lay.sound }); sound.dataset.r = 'sound';
  const diary = plaque({ id: 'diary', label: UI.diary, ic: 'diary', rect: lay.diary }); diary.dataset.r = 'diary';
  el.append(home, voice, sound, diary);
  onPress(home, () => ctx.home());
  onPress(voice, () => { const on = ctx.toggleVoice(); voice.querySelector('.ic').outerHTML = icon(on ? 'voiceOn' : 'voiceOff'); if (on) ctx.repeat(); });
  onPress(sound, () => { const on = ctx.toggleSound(); sound.querySelector('.ic').outerHTML = icon(on ? 'soundOn' : 'soundOff'); });
  onPress(diary, () => ctx.go('diary', { page: null, back: { screen: 'rest', params: { chapter: ch, visit } } }));

  // three equal plaques
  const gap = w < 600 ? 10 : 24; const bw = Math.min(132, Math.floor((lay.safe.x1 - lay.safe.x0 - 2 * gap) / 3)); const bh = btnH; const btns = [];
  const defs3 = visit
    ? [['title', UI.toTitle, 'door', () => ctx.go('title', {})], ['play', UI.play, 'ink', () => ctx.go('pattern', { back: { screen: 'rest', params: { chapter: ch, visit } } })]]
    : [['stay', UI.stay, 'eye', () => stay()], ['next', UI.next, 'door', () => nextChapter()], ['play', UI.play, 'ink', () => ctx.go('pattern', { back: { screen: 'rest', params: { chapter: ch, visit } } })]];
  const total = defs3.length * bw + (defs3.length - 1) * gap; const by = btnY;
  const bx0 = Math.round((w - total) / 2);
  defs3.forEach(([id, label, ic, fn], i) => {
    const b = plaque({ id, label: label.replace(' chapter', '\nchapter').replace('Stay and look', 'Stay and\nlook'), aria: label, ic, rect: { x: bx0 + i * (bw + gap), y: by, w: bw, h: bh }, cls: 'big wide' }); b.dataset.r = id; el.appendChild(b); onPress(b, fn); btns.push(b);
  });
  function stay() { ctx.cue('wren'); setSorrel('glad'); ctx.line(UI.quiet); later(() => setSorrel('idle'), 1600); }
  function nextChapter() {
    ctx.hush();
    if (ch >= 5) { S.phase = 'ending'; ctx.save(); ctx.go('ending', {}); return; }
    S.phase = 'play'; S.chapter = ch + 1; ctx.save(); ctx.go('chapter', { chapter: ch + 1 });
  }

  // the choices
  let overlay = null;
  const shelf = (hide) => { if (lay.compact) btns.forEach((b) => { b.style.visibility = hide ? 'hidden' : ''; }); }; // a phone on its side: the question takes the foot of the screen
  function closeOverlay() { overlay?.remove(); overlay = null; shelf(false); hushPointers(450); }
  function openChoice(which) {
    closeOverlay(); shelf(true); const Cc = CHOICES[which]; const cur = S.choices[which];
    overlay = html('<div class="choice"></div>'); el.appendChild(overlay);
    if (which === 'lettuce') {
      // the question has a picture: one big lettuce, and Sorrel with his head turned to it
      const k = Math.min(w, h) / 768; const lx = w / 2 + 40 * k; const ly = Math.round(h * (landscape ? 0.46 : 0.5));
      const card = html(`<div class="choice-pic"></div>`); place(card, { x: 0, y: 0, w, h });
      card.innerHTML = `<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" aria-hidden="true"><ellipse cx="${f(lx)}" cy="${f(ly + 8)}" rx="${f(170 * k)}" ry="${f(26 * k)}" fill="${P.ink}" opacity=".35"/><g transform="translate(${f(lx)} ${f(ly)}) scale(${f(2.5 * k)})">${plant('lettuce', { stage: 4 })}</g><g transform="translate(${f(lx - 235 * k)} ${f(ly - 40 * k)}) scale(${f(0.9 * k)})">${sorrel('point', 0)}</g></svg>`;
      overlay.appendChild(card);
    }
    const nb = cur ? 3 : 2; const gp = 14; const ph = lay.compact ? 72 : 126; const pw = Math.min(180, Math.floor((w - 24 - (nb - 1) * gp) / nb));
    ctx.line(Cc.ask[0]); later(() => ctx.line(Cc.ask[1]), 2400);
    const mk = (id, label, ic, fn, x) => { const b = plaque({ id, label, ic, rect: { x, y: lay.compact ? lay.safe.y1 - ph : Math.round(h * (landscape ? 0.6 : 0.62)), w: pw, h: ph }, cls: 'big wide' }); b.dataset.r = id; b.style.zIndex = '60'; overlay.appendChild(b); onPress(b, fn); };
    const x0 = Math.round((w - nb * pw - (nb - 1) * gp) / 2); const at = (k) => x0 + k * (pw + gp);
    if (cur) mk('chooseKeep', 'Leave it', 'gate', () => closeOverlay(), at(0));
    mk('chooseA', Cc.optA, which === 'lettuce' ? 'nibble' : 'leaf', () => pick(which, 'share'), at(cur ? 1 : 0));
    if (!cur) mk('chooseB', Cc.optB, 'packet', () => pick(which, 'seed'), at(1));
    else mk('chooseB', Cc.mend, 'packet', () => pick(which, cur === 'share' ? 'seed' : 'share'), at(2));
  }
  function pick(which, v) {
    S.choices[which] = v; ctx.save(); closeOverlay();
    const Cc = CHOICES[which]; const lines = v === 'share' ? Cc.a : Cc.b;
    ctx.line(lines[0]); later(() => ctx.line(lines[1]), 2600); setSorrel('glad'); ctx.cue('bell'); later(() => setSorrel('idle'), 3000);
    draw();
  }
  // the pause, once, after about three chapters in one sitting
  function pause() {
    ctx.sitting.pauseShown = true; setSorrel('asleep'); shelf(true);
    overlay = html('<div class="choice pause"></div>'); el.appendChild(overlay);
    ctx.line(GENERIC.pause);
    const mk = (id, label, ic, fn, x) => { const b = plaque({ id, label, ic, rect: { x, y: lay.compact ? lay.safe.y1 - 72 : Math.round(h * 0.5), w: 170, h: lay.compact ? 72 : 120 }, cls: 'big wide' }); b.dataset.r = id; b.style.zIndex = '60'; overlay.appendChild(b); onPress(b, fn); };
    mk('pauseRest', GENERIC.pauseBtnRest, 'door', () => { ctx.line(GENERIC.bye); S.phase = 'rest'; ctx.save(); ctx.go('title', {}); }, Math.round(w / 2 - 182));
    mk('pauseOn', GENERIC.pauseBtnOn, 'play', () => { closeOverlay(); setSorrel('idle'); ctx.line(C.rest[1]); }, Math.round(w / 2 + 12));
  }
  draw();
  if (!visit) hushPointers(900); // a second tap on the mended page's button must not skip the quiet scene
  ctx.bed(visit ? ch : ch);
  ctx.prepare([...C.rest, FACTS[Object.keys(FACTS)[ch]], CHOICES.lettuce.ask[0], CHOICES.lettuce.ask[1], GENERIC.pause]);
  if (visit) ctx.line(UI.quiet, { speak: false });
  else {
    ctx.cue('bloom'); ctx.line(C.rest[0]); later(() => ctx.line(C.rest[1]), 2600);
    if (ch === 1 && !S.choices.lettuce) later(() => openChoice('lettuce'), 5200);
    else if (ctx.sitting.chapters >= 3 && !ctx.sitting.pauseShown) later(pause, 5400);
  }
  return {
    el, ribbon: rib, info: () => ({ puzzleId: null }),
    next: () => { if (overlay) { const b = overlay.querySelector('[data-r=chooseA],[data-r=pauseOn]'); if (b) { const r = b.getBoundingClientRect(); return { type: 'tap', label: 'choice', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }; } } const b = el.querySelector('[data-r=next]'); if (!b) return null; const r = b.getBoundingClientRect(); return { type: 'tap', label: 'next', from: { x: Math.round(r.left + r.width / 2), y: Math.round(r.top + r.height / 2) } }; },
    unmount() { timers.forEach(clearTimeout); },
  };
  void [acanthus, flower8, OFF, BAY_NAMES];
}
