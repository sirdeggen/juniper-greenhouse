// The greenhouse sounds: a glass harmonica and a soft kalimba on a D pentatonic, nothing sharp.
// Every cue goes through the shared mixer (tone, whoosh, withMix). Quiet on purpose.
import { withMix } from '../../sound.js';

const GAP = 90;
// pentatonic on D: D4 F#4 A4 B4 D5 F#5 A5
export const SCALE = [293.7, 370, 440, 493.9, 587.3, 740, 880];
let lastKind = '';
let lastAt = -Infinity;

function tone(audio, freq, dur, gain, extra = {}) {
  if (typeof audio?.tone !== 'function') return;
  audio.tone({ freq, dur, type: 'sine', gain, ...extra });
}
function body(audio, { freq, slide, dur, gain, type = 'triangle' }) {
  withMix(audio, (ctx, dest, time) => {
    const osc = ctx.createOscillator(); const filter = ctx.createBiquadFilter(); const amp = ctx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, time);
    if (slide) osc.frequency.exponentialRampToValueAtTime(Math.max(40, slide), time + dur);
    filter.type = 'lowpass'; filter.frequency.setValueAtTime(freq * 3, time);
    amp.gain.setValueAtTime(gain, time); amp.gain.exponentialRampToValueAtTime(0.0001, time + dur);
    osc.connect(filter); filter.connect(amp); amp.connect(dest);
    osc.start(time); osc.stop(time + dur + 0.02);
  });
}
/** A band-passed noise breath (rain, pouring, paper). */
function breath(audio, { freq = 900, sweep = 0, dur = 0.5, gain = 0.02, q = 1.2, delay = 0 }) {
  withMix(audio, (ctx, dest, time) => {
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource(); src.buffer = buf;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = q;
    const t0 = time + delay;
    bp.frequency.setValueAtTime(freq, t0);
    if (sweep) bp.frequency.exponentialRampToValueAtTime(Math.max(120, sweep), t0 + dur);
    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.0001, t0); amp.gain.linearRampToValueAtTime(gain, t0 + Math.min(0.08, dur / 3)); amp.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(bp); bp.connect(amp); amp.connect(dest);
    src.start(t0); src.stop(t0 + dur + 0.02);
  });
}

const CUES = {
  lift: (a) => tone(a, 520, 0.06, 0.02, { type: 'triangle', slideTo: 600 }),
  drop: (a) => { body(a, { freq: 140, slide: 80, dur: 0.12, gain: 0.035 }); breath(a, { freq: 3200, dur: 0.07, gain: 0.012, q: 0.6 }); },
  tuck: (a) => tone(a, 300, 0.09, 0.02, { slideTo: 220 }),
  rotate: (a) => { tone(a, 1400, 0.025, 0.02, { type: 'triangle' }); tone(a, 1100, 0.025, 0.02, { type: 'triangle', delay: 0.04 }); },
  mirrorBeam: (a) => { tone(a, 392, 0.4, 0.02); tone(a, 588, 0.4, 0.016, { delay: 0.02 }); },
  blind: (a) => tone(a, 160, 0.15, 0.025),
  muslin: (a) => { breath(a, { freq: 2400, dur: 0.12, gain: 0.014 }); tone(a, 700, 0.1, 0.012); },
  pour: (a) => { breath(a, { freq: 900, sweep: 360, dur: 0.7, gain: 0.02 }); for (let i = 0; i < 5; i++) tone(a, 600 + Math.random() * 800, 0.05, 0.012, { delay: 0.06 + i * 0.1 }); },
  gutter: (a) => tone(a, 880, 0.06, 0.012),
  tee: (a) => { tone(a, 660, 0.08, 0.016); tone(a, 990, 0.08, 0.014); },
  soil: (a) => { tone(a, 180, 0.09, 0.04, { type: 'triangle', slideTo: 110 }); body(a, { freq: 140, slide: 80, dur: 0.12, gain: 0.03 }); },
  water: (a) => { tone(a, 620, 0.14, 0.024, { slideTo: 280 }); tone(a, 740, 0.1, 0.014, { delay: 0.06, slideTo: 360 }); },
  dayKey: (a) => { for (let i = 0; i < 6; i++) tone(a, 1200, 0.02, 0.016, { type: 'triangle', delay: i * 0.07 }); tone(a, 220, 0.9, 0.04, { delay: 0.45 }); },
  grow: (a) => tone(a, 293.7, 0.5, 0.02, { slideTo: 440 }),
  bloom: (a) => [293.7, 370, 440, 493.9, 587.3].forEach((fq, i) => tone(a, fq, 0.3, 0.035, { type: 'triangle', delay: i * 0.09 })),
  page: (a) => { breath(a, { freq: 2600, dur: 0.2, gain: 0.02 }); tone(a, 90, 0.15, 0.04, { delay: 0.25 }); tone(a, 440, 0.25, 0.03, { delay: 0.5 }); tone(a, 587.3, 0.3, 0.03, { delay: 0.6 }); },
  chapter: (a) => [440, 587.3, 740].forEach((fq, i) => tone(a, fq, 0.5, 0.05, { delay: i * 0.22 })),
  hum: (a) => tone(a, 130, 0.6, 0.02),
  bee: (a) => { breath(a, { freq: 190, dur: 0.5, gain: 0.014, q: 3 }); },
  moth: (a) => breath(a, { freq: 2000, dur: 0.3, gain: 0.008 }),
  wren: (a) => { const n = 3 + Math.floor(Math.random() * 4); for (let i = 0; i < n; i++) tone(a, 3200 + Math.random() * 600, 0.035, 0.012, { delay: i * 0.07 }); },
  seed: (a) => tone(a, 1200, 0.03, 0.02),
  pod: (a) => { breath(a, { freq: 1800, dur: 0.12, gain: 0.04 }); tone(a, 800, 0.08, 0.025); },
  stamp: (a) => { body(a, { freq: 110, slide: 70, dur: 0.1, gain: 0.04 }); breath(a, { freq: 3000, dur: 0.12, gain: 0.015 }); },
  bell: (a) => { tone(a, 784, 0.18, 0.035); tone(a, 1046, 0.22, 0.02, { delay: 0.07 }); },
  note: (a) => tone(a, SCALE[Math.floor(Math.random() * SCALE.length)], 0.25, 0.03, { type: 'triangle' }),
};
export const CUE_KINDS = Object.keys(CUES);

/** Play one cue. False when there is no mixer, the kind is unknown, or it repeated inside a breath. */
export function cue(audio, kind, { now = Date.now(), enabled = true } = {}) {
  if (!enabled || !audio || (!audio.tone && !audio.play && !audio.context)) return false;
  const fn = CUES[kind];
  if (!fn) return false;
  if (kind === lastKind && now - lastAt < GAP) return false;
  lastAt = now; lastKind = kind;
  try { fn(audio); } catch { return false; }
  return true;
}

/* ------------------------------------------------------------------ ambient beds */
const BEDS = {
  dawn: { every: [6000, 12000], play: (a) => { CUES.wren(a); breath(a, { freq: 700, dur: 2.5, gain: 0.004 }); } },
  noon: { every: [5000, 8000], play: (a) => { tone(a, 98, 4, 0.006); } },
  rain: { every: [900, 1500], play: (a) => { breath(a, { freq: 1200, dur: 1.4, gain: 0.01, q: 0.5 }); if (Math.random() < 0.25) tone(a, 500 + Math.random() * 600, 0.05, 0.01); if (Math.random() < 0.04) tone(a, 55, 1.5, 0.02); } },
  afternoon: { every: [3000, 6000], play: (a) => { tone(a, 190, 1.2, 0.004, { type: 'sawtooth' }); if (Math.random() < 0.4) { tone(a, 1568, 0.5, 0.008); tone(a, 1318, 0.5, 0.006, { delay: 0.2 }); } } },
  night: { every: [1500, 3500], play: (a) => { for (let i = 0; i < 4; i++) tone(a, 4300, 0.03, 0.004, { delay: i * 0.16 }); if (Math.random() < 0.08) { tone(a, 380, 0.4, 0.012); tone(a, 340, 0.6, 0.012, { delay: 0.5 }); } } },
};
export const BED_FOR_CHAPTER = { 1: 'dawn', 2: 'noon', 3: 'rain', 4: 'afternoon', 5: 'night' };

/** One ambient bed at a time, scheduled by timers (so it stops with the page). */
export function createBeds(audio, { isHidden = () => globalThis.document?.hidden } = {}) {
  let name = null; let timer = null; let on = true; let quiet = false;
  const next = () => {
    clearTimeout(timer); timer = null;
    const bed = BEDS[name];
    if (!bed || !on) return;
    const [lo, hi] = bed.every;
    timer = setTimeout(() => {
      if (!isHidden() && !quiet && on && audio?.isRunning?.()) { try { bed.play(audio); } catch { /* quiet */ } }
      next();
    }, lo + Math.random() * (hi - lo));
  };
  return {
    set(n) { if (n === name) return; name = n; next(); },
    enable(v) { on = v; if (v) next(); else { clearTimeout(timer); timer = null; } },
    duck(v) { quiet = v; },
    stop() { name = null; clearTimeout(timer); timer = null; },
    get name() { return name; },
  };
}
