// The whole game as a small state machine of screens. A screen is { mount(ctx, params) -> screen }
// where the screen has an unmount() and, if it can, info() for the test hook. Moving between screens
// goes behind a wipe of the leaf-print curtain. Saving is synchronous on every real action.
import { loadSession, saveSession, freshSession, clearSession } from './save.js';
import { createSpeech } from './speech.js';
import { cue as playCue, createBeds, BED_FOR_CHAPTER } from './sound.js';
import { bakeGrain } from './art/paint.js';
import { repeatDef, ironFrame } from './art/motifs.js';
import { hushPointers } from '../../press.js';
import { installTestHook } from './testhook.js';
import { UI } from './lines.js';
import { isCompact } from './layout.js';
import { chapterOf } from './judge.js';
import * as titleScreen from './screens/title.js';
import * as puzzleScreen from './screens/puzzle.js';
import * as confirmScreen from './screens/confirm.js';
import * as openingScreen from './screens/opening.js';
import * as chapterScreen from './screens/chapter.js';
import * as restScreen from './screens/rest.js';
import * as diaryScreen from './screens/diary.js';
import * as grownupsScreen from './screens/grownups.js';
import * as patternScreen from './screens/pattern.js';
import * as wallScreen from './screens/wall.js';
import * as choiceScreen from './screens/choice.js';
import * as endingScreen from './screens/ending.js';

const SCREENS = { title: titleScreen, puzzle: puzzleScreen, confirm: confirmScreen, opening: openingScreen, chapter: chapterScreen, rest: restScreen, diary: diaryScreen, grownups: grownupsScreen, pattern: patternScreen, wall: wallScreen, choice: choiceScreen, ending: endingScreen };
export function registerScreens(map) { Object.assign(SCREENS, map); }

const WIPE_MS = 450;
// the screens that are a picture rather than a board: each is bound in the same iron and gold edge
const FRAMED = new Set(['title', 'rest', 'ending', 'pattern', 'wall', 'grownups', 'confirm', 'choice', 'chapter', 'diary']);

export function createApp(root, api) {
  bakeGrain();
  const gh = document.createElement('div');
  gh.className = 'gh';
  gh.innerHTML = '<div class="stage"></div><div class="grain"></div><div class="dropout"></div>'
    + `<div class="curtain" aria-hidden="true"><svg width="100%" height="100%"><defs>${repeatDef('curt', 'glow', 200, 250)}</defs><rect width="100%" height="100%" fill="url(#curt)"/></svg></div>`;
  root.appendChild(gh);
  const stage = gh.querySelector('.stage');
  const curtain = gh.querySelector('.curtain');
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;visibility:hidden;pointer-events:none;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)';
  gh.appendChild(probe);

  const session = loadSession();
  const speech = createSpeech(api.audio);
  const beds = createBeds(api.audio);
  let saveTimer = null; let sayToken = 0;
  const reduce = () => globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  let lastSize = null; let resizeTimer = null;
  const ctx = {
    root, gh, stage, audio: api.audio, onHome: api.onHome, session, speech, beds, screen: null, params: null, lastLine: null,
    size() { const r = gh.getBoundingClientRect(); return { w: Math.round(r.width) || innerWidth, h: Math.round(r.height) || innerHeight }; },
    insets() { const s = getComputedStyle(probe); return { top: parseFloat(s.paddingTop) || 0, right: parseFloat(s.paddingRight) || 0, bottom: parseFloat(s.paddingBottom) || 0, left: parseFloat(s.paddingLeft) || 0 }; },
    save() { clearTimeout(saveTimer); saveSession(ctx.session); },
    saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(() => saveSession(ctx.session), 150); },
    cue(kind) { return playCue(api.audio, kind, { enabled: ctx.session.settings.sound }); },
    /** Show a line on the screen's ribbon and (unless voice is off) read it. Nothing waits for the voice. */
    line(text, { who = 'narrator', speak = true, ribbon = true } = {}) {
      ctx.lastLine = { text, who };
      if (ribbon) ctx.screen?.ribbon?.set(text);
      ctx.screen?.onLine?.(text, { speak, ribbon });
      if (speak) ctx.say(text, who);
    },
    say(text, who = 'narrator') {
      if (!ctx.session.settings.voice || !text) return Promise.resolve();
      const token = ++sayToken;
      beds.duck(true);
      const done = () => { if (token === sayToken) beds.duck(false); };
      const fallback = setTimeout(done, 12000);
      return speech.speak(text, who).then(() => { clearTimeout(fallback); done(); }, () => { clearTimeout(fallback); done(); });
    },
    repeat() { if (ctx.lastLine) ctx.say(ctx.lastLine.text, ctx.lastLine.who); },
    hush() { speech.cancel(); sayToken += 1; beds.duck(false); },
    prepare(items) { try { speech.prepare((items || []).filter(Boolean).slice(0, 14)); } catch { /* the voice is optional */ } },
    bed(chapter) { beds.set(BED_FOR_CHAPTER[chapter] || null); },
    sitting: { chapters: 0, pauseShown: false },
    toggleVoice() { ctx.session.settings.voice = !ctx.session.settings.voice; if (!ctx.session.settings.voice) ctx.hush(); ctx.save(); return ctx.session.settings.voice; },
    toggleSound() { ctx.session.settings.sound = !ctx.session.settings.sound; beds.enable(ctx.session.settings.sound); ctx.save(); return ctx.session.settings.sound; },
    newGame() {
      const keep = { settings: ctx.session.settings, legacy: ctx.session.legacy, prints: ctx.session.prints, hung: ctx.session.hung, draft: ctx.session.draft };
      clearSession();
      Object.keys(ctx.session).forEach((k) => delete ctx.session[k]);
      Object.assign(ctx.session, freshSession(), keep);
      ctx.save();
    },
    wiping: false, swapped: false, queued: null, mountSize: null,
    async go(name, params = {}, { instant = false } = {}) {
      // During the second half of a wipe the new screen is already mounted and taking taps: its request
      // waits for the wipe to finish (the latest one wins). A tap on the old screen in the first half is dropped.
      if (ctx.wiping) { if (ctx.swapped) ctx.queued = [name, params, { instant }]; return; }
      const mod = SCREENS[name];
      if (!mod) return;
      const run = () => {
        ctx.hush();
        try { ctx.screen?.unmount?.(); } catch { /* an old screen must not block a new one */ }
        stage.replaceChildren();
        ctx.params = params;
        ctx.lastLine = null;
        ctx.mountSize = ctx.size();
        gh.classList.toggle('compact', isCompact(ctx.mountSize.w, ctx.mountSize.h)); // a phone on its side gets smaller plaques
        gh.classList.toggle('slim', ctx.mountSize.w < 600 && ctx.mountSize.w <= ctx.mountSize.h); // a phone upright: the ribbon's words get the width
        ctx.screen = mod.mount(ctx, params);
        ctx.screen.name = name;
        if (FRAMED.has(name) && ctx.screen.el) { const { w: fw, h: fh } = ctx.size(); ctx.screen.el.insertAdjacentHTML('beforeend', `<svg class="sframe" viewBox="0 0 ${fw} ${fh}" width="${fw}" height="${fh}" aria-hidden="true">${ironFrame(0, 0, fw, fh, 14)}</svg>`); }
        if (ctx.lastLine && ctx.screen.ribbon) ctx.screen.ribbon.set(ctx.lastLine.text);
        hushPointers(220);
      };
      if (instant || !ctx.screen) { run(); return; }
      ctx.wiping = true; ctx.swapped = false;
      const fade = reduce();
      curtain.className = `curtain ${fade ? 'fade' : 'wipe'} in`;
      await new Promise((r) => setTimeout(r, fade ? 300 : WIPE_MS));
      run(); ctx.swapped = true;
      curtain.className = `curtain ${fade ? 'fade' : 'wipe'} out`;
      await new Promise((r) => setTimeout(r, fade ? 300 : WIPE_MS));
      curtain.className = 'curtain';
      ctx.wiping = false; ctx.swapped = false;
      const q = ctx.queued; ctx.queued = null;
      if (q) { ctx.go(q[0], q[1], q[2]); return; }
      // the screen turned while the curtain moved: lay the new screen out again for the size it now has
      const now = ctx.size();
      if (ctx.screen && ctx.mountSize && (now.w !== ctx.mountSize.w || now.h !== ctx.mountSize.h)) { lastSize = now; ctx.go(ctx.screen.name, ctx.params, { instant: true }); }
    },
    home() { ctx.save(); ctx.hush(); ctx.onHome?.(); },
    chapter: () => (ctx.session.puzzle ? chapterOf(ctx.session.puzzle) : ctx.session.chapter),
  };

  
  lastSize = ctx.size();
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      const s = ctx.size();
      if (s.w === lastSize.w && s.h === lastSize.h) return;
      lastSize = s;
      if (ctx.screen && !ctx.wiping) ctx.go(ctx.screen.name, ctx.params, { instant: true });
    }, 120);
  };
  const onHidden = () => { gh.classList.toggle('is-hidden', document.hidden); if (document.hidden) ctx.save(); };
  addEventListener('resize', onResize);
  document.addEventListener('visibilitychange', onHidden);
  addEventListener('pagehide', () => ctx.save());
  installTestHook(ctx);
  ctx.go('title', {}, { instant: true });
  return { ctx, unmount() { removeEventListener('resize', onResize); document.removeEventListener('visibilitychange', onHidden); ctx.hush(); ctx.screen?.unmount?.(); gh.remove(); } };
}
export { UI };
